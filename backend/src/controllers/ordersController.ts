import { Request, Response } from "express";
import { z } from "zod";
import {
  createOrder,
  adminApproveOrderOnly,
  customerApproveOrderAndConsumeInventory,
  adminRejectOrderWithReason,
  customerRejectOrderWithReason,
  updateShipment,
  deliverAndInvoice,
  setOrderPaid,
} from "../services/ordersService";
import {
  getOrderById,
  listOrdersByApproval,
  listAllOrders,
  listOrderItems,
  listOrdersForUser,
} from "../repositories/ordersRepo";
import { getUserById } from "../repositories/usersRepo";
import { createNotification } from "../repositories/notificationsRepo";
import { sendEmail } from "../utils/emailService";
import path from "path";
import fs from "fs";
import PDFDocument from "pdfkit";
import { getDbConnection } from "../db";

const createSchema = z.object({
  items: z
    .array(
      z.object({
        product_id: z.number().int().positive(),
        quantity: z.number().int().positive(),
        selling_price: z.string(),
      })
    )
    .min(1),
  payment_mode: z.enum(["online", "cod"]),
  delivery_address: z.string().min(5),
  total_amount: z.string(),
});

export async function create(req: Request, res: Response) {
  const user = (req as any).user as { userId: number };
  const parsed = createSchema.safeParse(req.body);
  if (!user) return res.status(401).json({ error: "Unauthenticated" });
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
      .join("; ");
    return res
      .status(400)
      .json({ error: errorMessages || "Invalid order data" });
  }
  const input = parsed.data;
  const { order_id } = await createOrder({ ...input, user_id: user.userId });
  // TODO: enqueue notification to admin for approval
  return res
    .status(201)
    .json({ order_id, message: "Order submitted for approval" });
}

export async function listPending(req: Request, res: Response) {
  const rows = await listOrdersByApproval("pending");
  return res.json(rows);
}

export async function listAll(req: Request, res: Response) {
  const rows = await listAllOrders();
  return res.json(rows);
}

export async function listMine(req: Request, res: Response) {
  const user = (req as any).user as { userId: number } | undefined;
  if (!user) return res.status(401).json({ error: "Unauthenticated" });
  const rows = await listOrdersForUser(user.userId);
  return res.json(rows);
}

export async function getFinancialSummary(req: Request, res: Response) {
  const user = (req as any).user as { userId: number } | undefined;
  if (!user) return res.status(401).json({ error: "Unauthenticated" });

  const { start, end } = req.query as { start?: string; end?: string };
  const db = getDbConnection();

  let query = db("orders").where("user_id", user.userId);

  if (start && end) {
    query = query.whereBetween("order_date", [start, end]);
  }

  const orders = await query.select(
    "total_amount",
    "payment_status",
    "payment_mode"
  );

  let totalPaid = 0;
  let totalUnpaid = 0;

  orders.forEach((order) => {
    const amount = Number(order.total_amount || 0);
    if (order.payment_status === "paid") {
      totalPaid += amount;
    } else {
      totalUnpaid += amount;
    }
  });

  return res.json({ totalPaid, totalUnpaid });
}

export async function customerConfirm(req: Request, res: Response) {
  const user = (req as any).user as { userId: number } | undefined;
  const id = Number(req.params.id);
  if (!user || !Number.isFinite(id))
    return res.status(400).json({ error: "Invalid request" });
  const order = await getOrderById(id);
  if (!order || order.user_id !== user.userId)
    return res.status(404).json({ error: "Order not found" });
  if (order.approval_status !== "admin_approved")
    return res
      .status(400)
      .json({ error: "Order must be approved by admin first" });
  // For online payment, require payment first
  if (order.payment_mode === "online" && order.payment_status !== "paid")
    return res
      .status(400)
      .json({ error: "Payment required before confirmation" });
  const items = await listOrderItems(order.order_id);
  try {
    await customerApproveOrderAndConsumeInventory(
      order,
      items.map((i) => ({
        product_id: i.product_id,
        quantity: i.quantity,
        selling_price: i.selling_price,
      }))
    );
  } catch (e: any) {
    const msg = typeof e?.message === "string" ? e.message : "Approval failed";
    const code = /insufficient stock/i.test(msg) ? 409 : 500;
    return res.status(code).json({ error: msg });
  }
  const customer = await getUserById(order.user_id);
  const message = `Your order #${order.order_id} has been confirmed.`;
  await createNotification(order.user_id, message, "app");
  try {
    if (customer?.email)
      await sendEmail({
        to: customer.email,
        subject: "Order Confirmed",
        text: message,
      });
  } catch (e) {
    console.error("Email send failed:", e);
  }
  const updated = await getOrderById(id);
  return res.json({ message: "Order approved", order: updated });
}

export async function customerReject(req: Request, res: Response) {
  const user = (req as any).user as { userId: number } | undefined;
  const id = Number(req.params.id);
  const reason = req.body?.reason as string | undefined;
  if (!user || !Number.isFinite(id))
    return res.status(400).json({ error: "Invalid request" });
  const order = await getOrderById(id);
  if (!order || order.user_id !== user.userId)
    return res.status(404).json({ error: "Order not found" });
  if (order.approval_status !== "admin_approved")
    return res
      .status(400)
      .json({ error: "Order must be approved by admin first" });
  await customerRejectOrderWithReason(id, reason);
  const customer = await getUserById(order.user_id);
  const message = `You have rejected order #${order.order_id}${
    reason ? `. Reason: ${reason}` : ""
  }.`;
  await createNotification(order.user_id, message, "app");
  try {
    if (customer?.email)
      await sendEmail({
        to: customer.email,
        subject: "Order Rejected",
        text: message,
      });
  } catch (e) {
    console.error("Email send failed:", e);
  }
  const updated = await getOrderById(id);
  return res.json({ message: "Order rejected", order: updated });
}

export async function markPaidCustomer(req: Request, res: Response) {
  const user = (req as any).user as { userId: number } | undefined;
  const id = Number(req.params.id);
  if (!user || !Number.isFinite(id))
    return res.status(400).json({ error: "Invalid request" });
  const order = await getOrderById(id);
  if (!order || order.user_id !== user.userId)
    return res.status(404).json({ error: "Order not found" });
  await setOrderPaid(id);
  return res.json({ message: "Payment marked as paid" });
}

export async function getItems(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isFinite(id))
    return res.status(400).json({ error: "Invalid order id" });
  const items = await listOrderItems(id);
  return res.json(items);
}

export async function getItemsCustomer(req: Request, res: Response) {
  const user = (req as any).user as { userId: number } | undefined;
  const id = Number(req.params.id);
  if (!user || !Number.isFinite(id))
    return res.status(400).json({ error: "Invalid request" });
  const order = await getOrderById(id);
  if (!order || order.user_id !== user.userId)
    return res.status(404).json({ error: "Order not found" });

  // Fetch items with product details
  const items = await getDbConnection()("order_items")
    .join("products", "order_items.product_id", "products.product_id")
    .where("order_items.order_id", id)
    .select(
      "order_items.quantity",
      "order_items.selling_price",
      "order_items.cost_price_at_sale",
      "products.productName",
      "products.product_id",
      "products.image_url"
    );
  return res.json(items);
}

const approveSchema = z.object({ order_id: z.number().int().positive() });
export async function approve(req: Request, res: Response) {
  const parsed = approveSchema.safeParse({ order_id: Number(req.params.id) });
  if (!parsed.success)
    return res.status(400).json({ error: "Invalid order id" });
  const order = await getOrderById(parsed.data.order_id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  try {
    await adminApproveOrderOnly(order);
  } catch (e: any) {
    const msg = typeof e?.message === "string" ? e.message : "Approval failed";
    return res.status(500).json({ error: msg });
  }
  // Notify customer (email + in-app) that admin approved - customer now needs to confirm
  const user = await getUserById(order.user_id);
  const message = `Your order #${order.order_id} has been approved by admin. Please confirm or reject the order.`;
  await createNotification(order.user_id, message, "app");
  try {
    if (user?.email)
      await sendEmail({
        to: user.email,
        subject: "Order Approved by Admin",
        text: message,
      });
  } catch (e) {
    console.error("Email send failed:", e);
  }
  const paymentRequired = order.payment_mode === "online";
  return res.json({
    message: "Order approved by admin - waiting for customer confirmation",
    payment_required: paymentRequired,
  });
}

const rejectSchema = z.object({ reason: z.string().min(1) });
export async function reject(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isFinite(id))
    return res.status(400).json({ error: "Invalid order id" });
  const body = rejectSchema.safeParse(req.body);
  if (!body.success) {
    const errors = body.error.flatten().fieldErrors;
    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
      .join("; ");
    return res
      .status(400)
      .json({ error: errorMessages || "Rejection reason is required" });
  }
  await adminRejectOrderWithReason(id, body.data.reason);
  const order = await getOrderById(id);
  if (order) {
    const user = await getUserById(order.user_id);
    const message = `Your order #${order.order_id} was rejected by admin. Reason: ${body.data.reason}`;
    await createNotification(order.user_id, message, "app");
    try {
      if (user?.email)
        await sendEmail({
          to: user.email,
          subject: "Order Rejected",
          text: message,
        });
    } catch (e) {
      console.error("Email send failed:", e);
    }
  }
  return res.json({ message: "Order rejected" });
}

const shipSchema = z.object({
  delivery_guy_name: z.string().min(1, "Delivery person name is required"),
  expected_delivery_date: z
    .string()
    .min(1, "Expected delivery date is required"),
});
export async function ship(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isFinite(id))
    return res.status(400).json({ error: "Invalid order id" });
  const body = shipSchema.safeParse(req.body);
  if (!body.success) {
    const errors = body.error.flatten().fieldErrors;
    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
      .join("; ");
    return res
      .status(400)
      .json({ error: errorMessages || "Invalid shipping data" });
  }
  const order = await getOrderById(id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  if (order.approval_status !== "approved")
    return res.status(400).json({
      error: "Order must be approved by customer before it can be shipped",
    });
  await updateShipment(
    id,
    body.data.delivery_guy_name,
    body.data.expected_delivery_date
  );
  return res.json({ message: "Order marked as shipped" });
}

export async function deliver(req: Request, res: Response) {
  const id = Number(req.params.id);
  const order = await getOrderById(id);
  if (!Number.isFinite(id) || !order)
    return res.status(400).json({ error: "Invalid order id" });
  if (order.approval_status !== "approved")
    return res.status(400).json({
      error: "Order must be approved by customer before it can be delivered",
    });

  const user = await getUserById(order.user_id);
  const date = new Date();
  const yyyyMMdd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}${String(date.getDate()).padStart(2, "0")}`;
  const hhmmss = `${String(date.getHours()).padStart(2, "0")}${String(
    date.getMinutes()
  ).padStart(2, "0")}${String(date.getSeconds()).padStart(2, "0")}`;
  const safeName = (user?.name || "customer").replace(/[^a-zA-Z0-9_-]/g, "_");
  const invoice_number = `INV-${yyyyMMdd}-${safeName}-${hhmmss}`;

  await deliverAndInvoice(id, invoice_number);

  // Load detailed items (with product names) for invoice lines
  const db = getDbConnection();
  const detailedItems: Array<{
    productName: string;
    quantity: number;
    selling_price: string;
  }> = await db("order_items")
    .join("products", "order_items.product_id", "products.product_id")
    .where("order_items.order_id", id)
    .select(
      "products.productName as productName",
      "order_items.quantity as quantity",
      "order_items.selling_price as selling_price"
    );

  const lineTotals = detailedItems.map(
    (it) => Number(it.selling_price) * it.quantity
  );
  const subTotal = lineTotals.reduce((a, b) => a + b, 0);

  // Generate PDF invoice into /public/invoices
  const invoicesDir = path.resolve(process.cwd(), "public", "invoices");
  if (!fs.existsSync(invoicesDir))
    fs.mkdirSync(invoicesDir, { recursive: true });
  const filePath = path.join(invoicesDir, `${invoice_number}.pdf`);
  await new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);
    doc.fontSize(18).text("Invoice", { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`Invoice Number: ${invoice_number}`);
    doc.text(`Order ID: ${order.order_id}`);
    doc.text(`Customer: ${user?.name || ""}`);
    doc.text(`Email: ${user?.email || ""}`);
    if (order.delivery_address)
      doc.text(`Delivery Address: ${order.delivery_address}`);
    doc.text(
      `Payment Mode: ${order.payment_mode.toUpperCase()} (${order.payment_status.toUpperCase()})`
    );
    doc.text(`Date: ${date.toLocaleString()}`);

    // Items table header
    doc.moveDown();
    doc.fontSize(12).text("Items", { underline: true });
    doc.moveDown(0.5);
    const startY = doc.y;
    const colX = { name: 50, qty: 330, price: 400, total: 480 } as const;
    doc.font("Helvetica-Bold");
    doc.text("Product", colX.name, startY);
    doc.text("Qty", colX.qty, startY);
    doc.text("Price", colX.price, startY);
    doc.text("Total", colX.total, startY);
    doc.moveDown(0.5);
    doc.font("Helvetica");

    detailedItems.forEach((it, idx) => {
      const y = doc.y;
      const lineTotal = (Number(it.selling_price) * it.quantity).toFixed(2);
      doc.text(it.productName, colX.name, y, { width: 260 });
      doc.text(String(it.quantity), colX.qty, y);
      doc.text(`₹${Number(it.selling_price).toFixed(2)}`, colX.price, y);
      doc.text(`₹${lineTotal}`, colX.total, y);
      doc.moveDown(0.5);
    });

    // Totals
    doc.moveDown();
    doc.font("Helvetica-Bold");
    doc.text(`Subtotal: ₹${subTotal.toFixed(2)}`, { align: "right" });
    doc.text(`Grand Total: ₹${Number(order.total_amount).toFixed(2)}`, {
      align: "right",
    });
    doc.font("Helvetica");
    doc.end();
    stream.on("finish", () => resolve());
    stream.on("error", (err) => reject(err));
  });

  const message = `Your order #${order.order_id} has been delivered. Invoice: ${invoice_number}`;
  await createNotification(order.user_id, message, "app");
  try {
    if (user?.email)
      await sendEmail({
        to: user.email,
        subject: "Order Delivered",
        text: `${message}. You can download it from your dashboard.`,
      });
  } catch (e) {
    console.error("Email send failed:", e);
  }

  return res.json({
    message: "Order delivered",
    invoice_number,
    invoice_url: `/public/invoices/${invoice_number}.pdf`,
  });
}

export async function markPaidController(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isFinite(id))
    return res.status(400).json({ error: "Invalid order id" });
  await setOrderPaid(id);
  return res.json({ message: "Payment marked as paid" });
}

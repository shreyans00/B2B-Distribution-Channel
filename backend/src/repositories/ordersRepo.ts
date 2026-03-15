import { getDbConnection } from "../db";

export type OrderRow = {
  order_id: number;
  user_id: number;
  order_date: string;
  status:
    | "pending_approval"
    | "approved"
    | "shipped"
    | "delivered"
    | "rejected";
  payment_mode: "online" | "cod";
  payment_status: "paid" | "unpaid";
  total_amount: string;
  delivery_guy_name?: string;
  expected_delivery_date?: string;
  approval_status: "pending" | "admin_approved" | "approved" | "rejected";
  rejection_reason?: string;
  delivery_address?: string;
  invoice_number?: string;
};

export type OrderItemRow = {
  order_item_id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  selling_price: string;
  cost_price_at_sale: string;
};

export async function insertOrder(
  order: Omit<OrderRow, "order_id" | "order_date" | "status" | "payment_status">
): Promise<number> {
  const db = getDbConnection();
  const [id] = await db("orders").insert({
    ...order,
    status: "pending_approval",
    payment_status: order.payment_mode === "cod" ? "unpaid" : "unpaid",
  });
  return id as number;
}

export async function insertOrderItems(
  items: Array<Omit<OrderItemRow, "order_item_id">>
): Promise<void> {
  const db = getDbConnection();
  if (items.length === 0) return;
  await db("order_items").insert(items);
}

export async function getOrderById(
  order_id: number
): Promise<OrderRow | undefined> {
  const db = getDbConnection();
  return db<OrderRow>("orders").where({ order_id }).first();
}

export async function listOrdersForUser(user_id: number): Promise<OrderRow[]> {
  const db = getDbConnection();
  return db<OrderRow>("orders").where({ user_id }).orderBy("order_id", "desc");
}

export async function listAllOrders(): Promise<any[]> {
  const db = getDbConnection();
  return db("orders")
    .join("users", "orders.user_id", "users.user_id")
    .select("orders.*", "users.name as user_name", "users.email as user_email")
    .orderBy("orders.order_id", "desc");
}

export async function listOrdersByApproval(
  status: "pending" | "admin_approved" | "approved" | "rejected"
): Promise<any[]> {
  const db = getDbConnection();
  const orders = await db("orders")
    .join("users", "orders.user_id", "users.user_id")
    .where({ approval_status: status })
    .orderBy("orders.order_id", "desc")
    .select("orders.*", "users.name as user_name", "users.email as user_email");

  // Fetch order items with product details for each order
  for (const order of orders) {
    const items = await db("order_items")
      .join("products", "order_items.product_id", "products.product_id")
      .where("order_items.order_id", order.order_id)
      .select(
        "order_items.quantity",
        "order_items.selling_price",
        "order_items.cost_price_at_sale",
        "products.productName",
        "products.product_id"
      );
    order.items = items;
  }

  return orders;
}

export async function listOrderItems(
  order_id: number
): Promise<OrderItemRow[]> {
  const db = getDbConnection();
  return db<OrderItemRow>("order_items")
    .where({ order_id })
    .orderBy("order_item_id", "asc");
}

export async function adminApproveOrder(order_id: number): Promise<number> {
  const db = getDbConnection();
  const updated = await db("orders")
    .where({ order_id })
    .update({ approval_status: "admin_approved" });
  // Set approval_status='admin_approved' to indicate admin approved, waiting for customer
  return updated as number;
}

export async function customerApproveOrder(order_id: number): Promise<number> {
  const db = getDbConnection();
  const updated = await db("orders")
    .where({ order_id })
    .update({ approval_status: "approved", status: "approved" });
  return updated as number;
}

export async function adminRejectOrder(
  order_id: number,
  reason: string
): Promise<number> {
  const db = getDbConnection();
  const updated = await db("orders").where({ order_id }).update({
    approval_status: "rejected",
    rejection_reason: reason,
    status: "rejected",
  });
  return updated as number;
}

export async function customerRejectOrder(
  order_id: number,
  reason?: string
): Promise<number> {
  const db = getDbConnection();
  const updated = await db("orders")
    .where({ order_id })
    .update({
      approval_status: "rejected",
      rejection_reason: reason || "Customer rejected",
      status: "rejected",
    });
  return updated as number;
}

export async function updateShipping(
  order_id: number,
  delivery_guy_name?: string,
  expected_delivery_date?: string
): Promise<void> {
  const db = getDbConnection();
  await db("orders")
    .where({ order_id })
    .update({ delivery_guy_name, expected_delivery_date, status: "shipped" });
}

export async function markDelivered(
  order_id: number,
  invoice_number: string
): Promise<void> {
  const db = getDbConnection();
  await db("orders")
    .where({ order_id })
    .update({ status: "delivered", invoice_number });
}

export async function markPaid(order_id: number): Promise<void> {
  const db = getDbConnection();
  await db("orders").where({ order_id }).update({ payment_status: "paid" });
}

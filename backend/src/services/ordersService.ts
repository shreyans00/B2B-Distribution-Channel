import {
  insertOrder,
  insertOrderItems,
  adminApproveOrder,
  customerApproveOrder,
  adminRejectOrder,
  customerRejectOrder,
  updateShipping,
  markDelivered,
  markPaid,
  OrderRow,
} from "../repositories/ordersRepo";
import { computeFifoCost, recordStockOut } from "./inventoryService";

export type CreateOrderInput = {
  user_id: number;
  items: Array<{ product_id: number; quantity: number; selling_price: string }>;
  payment_mode: "online" | "cod";
  delivery_address: string;
  total_amount: string;
};

export async function createOrder(
  input: CreateOrderInput
): Promise<{ order_id: number }> {
  const order_id = await insertOrder({
    user_id: input.user_id,
    payment_mode: input.payment_mode,
    total_amount: input.total_amount,
    delivery_address: input.delivery_address,
    approval_status: "pending",
  } as any);

  // Insert items with placeholder cost (computed on approval)
  await insertOrderItems(
    input.items.map((it) => ({
      order_id,
      product_id: it.product_id,
      quantity: it.quantity,
      selling_price: it.selling_price,
      cost_price_at_sale: "0",
    }))
  );

  return { order_id };
}

export async function adminApproveOrderOnly(order: OrderRow) {
  // Admin approval doesn't consume inventory - that happens when customer confirms
  const updated = await adminApproveOrder(order.order_id);
  if (!updated) {
    throw new Error(
      `Failed to update admin approval for order_id=${order.order_id}`
    );
  }
}

export async function customerApproveOrderAndConsumeInventory(
  order: OrderRow,
  items: Array<{ product_id: number; quantity: number; selling_price: string }>
) {
  // Compute COGS per item (FIFO) and record stock out
  for (const it of items) {
    const { cogs } = await computeFifoCost(it.product_id, it.quantity);
    await recordStockOut(it.product_id, it.quantity);
    // In a complete impl: update order_items.cost_price_at_sale with per-unit cost
  }
  const updated = await customerApproveOrder(order.order_id);
  if (!updated) {
    throw new Error(
      `Failed to update order status to approved for order_id=${order.order_id}`
    );
  }
}

export async function adminRejectOrderWithReason(
  order_id: number,
  reason: string
) {
  await adminRejectOrder(order_id, reason);
}

export async function customerRejectOrderWithReason(
  order_id: number,
  reason?: string
) {
  await customerRejectOrder(order_id, reason);
}

export async function updateShipment(
  order_id: number,
  delivery_guy_name?: string,
  expected_delivery_date?: string
) {
  await updateShipping(order_id, delivery_guy_name, expected_delivery_date);
}

export async function deliverAndInvoice(
  order_id: number,
  invoice_number: string
) {
  await markDelivered(order_id, invoice_number);
}

export async function setOrderPaid(order_id: number) {
  await markPaid(order_id);
}

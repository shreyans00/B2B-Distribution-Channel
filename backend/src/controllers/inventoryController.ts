import { Request, Response } from "express";
import { z } from "zod";
import { addStock, getAvailable } from "../services/inventoryService";
import { invalidateProductsCache } from "../services/productsService";
import { recordStockOut } from "../services/inventoryService";

const stockInSchema = z.object({
  product_id: z.number().int().positive(),
  quantity: z.number().int().positive(),
  cost_price: z.string(),
});

export async function stockIn(req: Request, res: Response) {
  const parsed = stockInSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
      .join("; ");
    return res
      .status(400)
      .json({ error: errorMessages || "Invalid stock-in data" });
  }
  const id = await addStock(
    parsed.data.product_id,
    parsed.data.quantity,
    parsed.data.cost_price
  );
  await invalidateProductsCache();
  return res.status(201).json({ transaction_id: id });
}

export async function available(req: Request, res: Response) {
  const productId = Number(req.params.productId);
  const qty = await getAvailable(productId);
  return res.json({ product_id: productId, available: qty });
}

const stockOutSchema = z.object({
  product_id: z.number().int().positive(),
  quantity: z.number().int().positive(),
});
export async function stockOut(req: Request, res: Response) {
  const parsed = stockOutSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
      .join("; ");
    return res
      .status(400)
      .json({ error: errorMessages || "Invalid stock-out data" });
  }
  const id = await recordStockOut(parsed.data.product_id, parsed.data.quantity);
  await invalidateProductsCache();
  return res.status(201).json({ transaction_id: id });
}

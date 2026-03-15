import { Request, Response } from "express";
import { z } from "zod";
import {
  addProductInvalidateCache,
  getCachedProducts,
  updateProductInvalidateCache,
  removeProductInvalidateCache,
} from "../services/productsService";
import { getProductById } from "../repositories/productsRepo";

export async function list(req: Request, res: Response) {
  const rows = await getCachedProducts();
  return res.json(rows);
}

const createSchema = z.object({
  productName: z.string().min(1),
  selling_price: z.string().or(z.number()).transform(String),
  description: z.string().default(""),
  category: z.string().optional(),
  company: z.string().optional(),
  current_count: z.number().int().min(0).optional(),
});

export async function create(req: Request, res: Response) {
  try {
    console.log("[create] Request body type:", typeof req.body);
    console.log("[create] Request body:", req.body);
    console.log("[create] File path:", (req as any).filePath);

    // Parse FormData fields manually since req.body is multipart/form-data
    const bodyData: any = {};
    if (req.body.productName) bodyData.productName = req.body.productName;
    if (req.body.selling_price) bodyData.selling_price = req.body.selling_price;
    if (req.body.description) bodyData.description = req.body.description;
    if (req.body.category) bodyData.category = req.body.category;
    if (req.body.company) bodyData.company = req.body.company;
    if (req.body.current_count)
      bodyData.current_count = Number(req.body.current_count);

    console.log("[create] Parsed body data:", bodyData);

    const parsed = createSchema.safeParse(bodyData);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      const errorMessages = Object.entries(errors)
        .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
        .join("; ");
      console.error("[create] Validation error:", errorMessages);
      return res
        .status(400)
        .json({ error: errorMessages || "Invalid product data" });
    }

    const image_url = ((req as any).filePath as string) || "";
    console.log("[create] Creating product with data:", {
      ...parsed.data,
      image_url,
    });

    const id = await addProductInvalidateCache({ ...parsed.data, image_url });
    console.log("[create] Product created with id:", id);

    return res.status(201).json({ product_id: id });
  } catch (error) {
    console.error("[create] Error:", error);
    return res
      .status(500)
      .json({
        error: "Failed to create product",
        details: error instanceof Error ? error.message : "Unknown error",
      });
  }
}

const updateSchema = z.object({
  productName: z.string().min(1).optional(),
  selling_price: z.string().or(z.number()).transform(String).optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  company: z.string().optional(),
  current_count: z.number().int().min(0).optional(),
});

export async function update(req: Request, res: Response) {
  try {
    console.log("[update] Request params:", req.params);
    console.log("[update] Request body type:", typeof req.body);
    console.log("[update] Request body:", req.body);
    console.log("[update] File path:", (req as any).filePath);

    const idParam = req.params.id;
    const productId = Number(idParam);
    if (!Number.isFinite(productId))
      return res.status(400).json({ error: "Invalid product id" });

    // Parse FormData fields manually since req.body is multipart/form-data
    const bodyData: any = {};
    if (req.body.productName) bodyData.productName = req.body.productName;
    if (req.body.selling_price) bodyData.selling_price = req.body.selling_price;
    if (req.body.description) bodyData.description = req.body.description;
    if (req.body.category) bodyData.category = req.body.category;
    if (req.body.company) bodyData.company = req.body.company;
    if (req.body.current_count)
      bodyData.current_count = Number(req.body.current_count);

    console.log("[update] Parsed body data:", bodyData);

    const parsed = updateSchema.safeParse(bodyData);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      const errorMessages = Object.entries(errors)
        .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
        .join("; ");
      console.error("[update] Validation error:", errorMessages);
      return res
        .status(400)
        .json({ error: errorMessages || "Invalid product update data" });
    }

    const updateData: any = { ...parsed.data };

    console.log("[update] Update data:", updateData);

    // If image is being updated, use the new file path
    if ((req as any).filePath) {
      updateData.image_url = (req as any).filePath;
    }

    await updateProductInvalidateCache(productId, updateData);
    console.log("[update] Product updated successfully");
    return res.json({ message: "Product updated" });
  } catch (error) {
    console.error("[update] Error:", error);
    return res
      .status(500)
      .json({
        error: "Failed to update product",
        details: error instanceof Error ? error.message : "Unknown error",
      });
  }
}

export async function remove(req: Request, res: Response) {
  const idParam = req.params.id;
  const productId = Number(idParam);
  if (!Number.isFinite(productId))
    return res.status(400).json({ error: "Invalid product id" });

  await removeProductInvalidateCache(productId);
  return res.json({ message: "Product deleted" });
}

export async function getById(req: Request, res: Response) {
  const idParam = req.params.id;
  const productId = Number(idParam);
  if (!Number.isFinite(productId))
    return res.status(400).json({ error: "Invalid product id" });

  const product = await getProductById(productId);
  if (!product) return res.status(404).json({ error: "Product not found" });

  return res.json(product);
}

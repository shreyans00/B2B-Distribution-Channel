import { getRedis } from '../utils/redis';
import { createProduct, listProducts, ProductRow, updateProduct, deleteProduct } from '../repositories/productsRepo';

export const PRODUCTS_CACHE_KEY = 'products:list';
const PRODUCTS_TTL_SECONDS = 60;

export async function getCachedProducts(): Promise<ProductRow[]> {
  const redis = getRedis();
  const cached = await redis.get(PRODUCTS_CACHE_KEY);
  if (cached) return JSON.parse(cached);
  const rows = await listProducts();
  await redis.set(PRODUCTS_CACHE_KEY, JSON.stringify(rows), 'EX', PRODUCTS_TTL_SECONDS);
  return rows;
}

export function invalidateProductsCache() {
  const redis = getRedis();
  return redis.del(PRODUCTS_CACHE_KEY);
}

export async function addProductInvalidateCache(input: Omit<ProductRow, 'product_id'>): Promise<number> {
  try {
    console.log('[addProductInvalidateCache] Input:', input);
    const id = await createProduct(input);
    console.log('[addProductInvalidateCache] Created product with id:', id);
    await invalidateProductsCache();
    console.log('[addProductInvalidateCache] Cache invalidated');
    return id;
  } catch (error) {
    console.error('[addProductInvalidateCache] Error:', error);
    throw error;
  }
}

export async function updateProductInvalidateCache(productId: number, input: Partial<ProductRow>): Promise<void> {
  await updateProduct(productId, input);
  await invalidateProductsCache();
}

export async function removeProductInvalidateCache(productId: number): Promise<void> {
  await deleteProduct(productId);
  await invalidateProductsCache();
}



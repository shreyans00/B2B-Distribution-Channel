import { getDbConnection } from '../db';

export type ProductRow = {
  product_id: number;
  productName: string;
  image_url: string;
  selling_price: string;
  description: string;
  category?: string;
  company?: string;
  current_count?: number;
};

export async function listProducts(): Promise<ProductRow[]> {
  const db = getDbConnection();
  return db('products as p')
    .leftJoin('inventory_transaction as it', 'p.product_id', 'it.product_id')
    .groupBy('p.product_id')
    .select(
      'p.product_id',
      'p.productName',
      'p.image_url',
      'p.selling_price',
      'p.description',
      'p.category',
      'p.company',
      db.raw('COALESCE(SUM(it.quantity_added), 0) as current_count')
    )
    .orderBy('p.product_id', 'asc');
}

export async function createProduct(input: Omit<ProductRow, 'product_id'>): Promise<number> {
  try {
    console.log('[createProduct] Input:', input);
    const db = getDbConnection();
    const [id] = await db('products').insert(input);
    console.log('[createProduct] Inserted with id:', id);
    return id as number;
  } catch (error) {
    console.error('[createProduct] Database error:', error);
    throw error;
  }
}

export async function updateProduct(productId: number, input: Partial<ProductRow>): Promise<void> {
  const db = getDbConnection();
  await db('products').where({ product_id: productId }).update(input);
}

export async function deleteProduct(productId: number): Promise<void> {
  const db = getDbConnection();
  await db('products').where({ product_id: productId }).delete();
}

export async function getProductById(productId: number): Promise<ProductRow | undefined> {
  const db = getDbConnection();
  const row = await db('products as p')
    .leftJoin('inventory_transaction as it', 'p.product_id', 'it.product_id')
    .where('p.product_id', productId)
    .groupBy('p.product_id')
    .select(
      'p.product_id',
      'p.productName',
      'p.image_url',
      'p.selling_price',
      'p.description',
      'p.category',
      'p.company',
      db.raw('COALESCE(SUM(it.quantity_added), 0) as current_count')
    )
    .first();
  return row as ProductRow | undefined;
}

// current_count is derived from inventory_transaction; direct updates are intentionally omitted.



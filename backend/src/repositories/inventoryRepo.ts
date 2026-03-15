import { getDbConnection } from '../db';

export type InventoryTxRow = {
  transaction_id: number;
  product_id: number;
  type: 'stock_in' | 'stock_out';
  quantity_added: number; // positive for in, negative for out
  cost_price: string; // decimal
  transaction_date: string;
};

export async function insertStockIn(product_id: number, quantity: number, cost_price: string): Promise<number> {
  const db = getDbConnection();
  const [id] = await db('inventory_transaction').insert({
    product_id,
    type: 'stock_in',
    quantity_added: quantity,
    cost_price,
  });
  
  // Update products.current_count
  const currentCount = await availableQuantity(product_id);
  await db('products').where({ product_id }).update({ current_count: currentCount });
  
  return id as number;
}

export async function insertStockOut(product_id: number, quantity: number): Promise<number> {
  const db = getDbConnection();
  const [id] = await db('inventory_transaction').insert({
    product_id,
    type: 'stock_out',
    quantity_added: -Math.abs(quantity),
    cost_price: 0,
  });
  
  // Update products.current_count
  const currentCount = await availableQuantity(product_id);
  await db('products').where({ product_id }).update({ current_count: currentCount });
  
  return id as number;
}

export async function listStockInBatches(product_id: number): Promise<InventoryTxRow[]> {
  const db = getDbConnection();
  return db<InventoryTxRow>('inventory_transaction')
    .where({ product_id, type: 'stock_in' })
    .orderBy('transaction_id', 'asc');
}

export async function totalStockOut(product_id: number): Promise<number> {
  const db = getDbConnection();
  const row = await db('inventory_transaction')
    .where({ product_id, type: 'stock_out' })
    .sum({ total: 'quantity_added' })
    .first();
  const total = Number(row?.total || 0); // negative or 0
  return Math.abs(total);
}

export async function availableQuantity(product_id: number): Promise<number> {
  const db = getDbConnection();
  const row = await db('inventory_transaction')
    .where({ product_id })
    .sum({ total: 'quantity_added' })
    .first();
  return Number(row?.total || 0);
}



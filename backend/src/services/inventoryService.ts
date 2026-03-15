import { availableQuantity, insertStockIn, insertStockOut, listStockInBatches, totalStockOut } from '../repositories/inventoryRepo';

export async function addStock(product_id: number, quantity: number, cost_price: string) {
  return insertStockIn(product_id, quantity, cost_price);
}

export async function computeFifoCost(product_id: number, sellQuantity: number): Promise<{ cogs: number }> {
  // FIFO over stock_in minus prior stock_out
  const batches = await listStockInBatches(product_id);
  let remainingToSell = sellQuantity;
  let consumed = 0;
  let cogs = 0;
  let index = 0;

  // Build virtual availability by subtracting total stock_out from earliest batches
  let outstandingOut = await totalStockOut(product_id);
  while (outstandingOut > 0 && index < batches.length) {
    const batch = batches[index];
    const batchQty = batch.quantity_added;
    const consume = Math.min(batchQty, outstandingOut);
    outstandingOut -= consume;
    batches[index].quantity_added = batchQty - consume; // reduce available batch qty
    index++;
  }

  for (const batch of batches) {
    if (remainingToSell <= 0) break;
    const take = Math.min(batch.quantity_added, remainingToSell);
    if (take > 0) {
      cogs += take * Number(batch.cost_price);
      remainingToSell -= take;
      consumed += take;
    }
  }

  if (consumed < sellQuantity) throw new Error('Insufficient stock');
  return { cogs };
}

export async function recordStockOut(product_id: number, quantity: number) {
  return insertStockOut(product_id, quantity);
}

export async function getAvailable(product_id: number) {
  return availableQuantity(product_id);
}



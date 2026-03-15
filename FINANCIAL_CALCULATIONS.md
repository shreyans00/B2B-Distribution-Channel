# Financial Calculations Logic

This document explains how the system calculates financial metrics: **Total Revenue**, **Gross Profit**, **Operating Expenses**, and **Net Profit**.

---

## Overview

The financial calculations are performed in `backend/src/controllers/reportsController.ts` in the `profitSummary()` function. All calculations are done for a specific date range (start and end dates).

---

## 1. Total Revenue

### Formula
```
Total Revenue = Σ (quantity × selling_price) for all order_items
```

### Implementation
```typescript
// Lines 15-24 in reportsController.ts
const revenueRow = await db("order_items")
  .whereIn("order_id", function () {
    this.select("order_id")
      .from("orders")
      .whereBetween("order_date", [start, end])
      .where("approval_status", "approved")
      .whereIn("status", ["approved", "shipped", "delivered"]);
  })
  .sum({ total: db.raw("quantity * selling_price") })
  .first();

const totalRevenue = Number(revenueRow?.total || 0);
```

### Key Points:
- **Source**: `order_items` table
- **Calculation**: Sum of `quantity × selling_price` for each order item
- **Filter Criteria**:
  - Orders must be within the date range (`order_date` between start and end)
  - Orders must have `approval_status = 'approved'` (customer has confirmed)
  - Orders must have `status` in `['approved', 'shipped', 'delivered']`
- **What it represents**: Total sales value (what customers paid)

### Example:
If you have:
- Order 1: 10 units × ₹100 = ₹1,000
- Order 2: 5 units × ₹200 = ₹1,000
- **Total Revenue = ₹2,000**

---

## 2. COGS (Cost of Goods Sold)

### Formula
```
COGS = Σ (quantity × cost_price_at_sale) for all order_items
```

### Implementation
```typescript
// Lines 26-35 in reportsController.ts
const cogsRow = await db("order_items")
  .whereIn("order_id", function () {
    this.select("order_id")
      .from("orders")
      .whereBetween("order_date", [start, end])
      .where("approval_status", "approved")
      .whereIn("status", ["approved", "shipped", "delivered"]);
  })
  .sum({ total: db.raw("quantity * cost_price_at_sale") })
  .first();

const cogs = Number(cogsRow?.total || 0);
```

### Key Points:
- **Source**: `order_items` table
- **Calculation**: Sum of `quantity × cost_price_at_sale` for each order item
- **Filter Criteria**: Same as Total Revenue (same orders)
- **What it represents**: The cost you paid to acquire the inventory that was sold

### How `cost_price_at_sale` is Calculated:

When a customer confirms an order, the system uses **FIFO (First In, First Out)** method to calculate the cost:

```typescript
// From inventoryService.ts - computeFifoCost()
export async function computeFifoCost(product_id: number, sellQuantity: number): Promise<{ cogs: number }> {
  // 1. Get all stock-in batches (oldest first)
  const batches = await listStockInBatches(product_id);
  
  // 2. Subtract any prior stock-outs from earliest batches
  let outstandingOut = await totalStockOut(product_id);
  // ... adjust batches for prior stock-outs ...
  
  // 3. Consume from oldest batches first
  let cogs = 0;
  for (const batch of batches) {
    const take = Math.min(batch.quantity_added, remainingToSell);
    cogs += take * Number(batch.cost_price); // Cost from that batch
    remainingToSell -= take;
  }
  
  return { cogs };
}
```

**FIFO Logic:**
1. Gets all stock-in transactions (batches) ordered by date (oldest first)
2. Subtracts any prior stock-outs from the earliest batches
3. Consumes inventory from the oldest available batches first
4. Calculates COGS as: `quantity_taken × cost_price_of_that_batch`

**Example:**
- Batch 1: 100 units @ ₹50 each (oldest)
- Batch 2: 50 units @ ₹60 each (newer)
- You sell 120 units
- COGS = (100 × ₹50) + (20 × ₹60) = ₹5,000 + ₹1,200 = ₹6,200

### ⚠️ Current Issue:
The `cost_price_at_sale` in `order_items` table is **not currently being updated** when the customer confirms. There's a TODO comment in the code:
```typescript
// In a complete impl: update order_items.cost_price_at_sale with per-unit cost
```
This means COGS calculation might show 0 if `cost_price_at_sale` is not set.

---

## 3. Gross Profit

### Formula
```
Gross Profit = Total Revenue - COGS
```

### Implementation
```typescript
// Line 39 in reportsController.ts
const grossProfit = totalRevenue - cogs;
```

### Key Points:
- **What it represents**: Profit from sales before deducting operating expenses
- **Positive value**: You're making money on sales
- **Negative value**: You're selling at a loss (selling price < cost price)

### Example:
- Total Revenue: ₹10,000
- COGS: ₹6,000
- **Gross Profit = ₹4,000** (40% gross margin)

---

## 4. Operating Expenses

### Formula
```
Operating Expenses = Σ (amount) from operating_expense table
```

### Implementation
```typescript
// Line 40 in reportsController.ts
const operatingExpense = await sumExpenses(start, end);

// From expensesRepo.ts
export async function sumExpenses(start: string, end: string): Promise<number> {
  const db = getDbConnection();
  const row = await db('operating_expense')
    .whereBetween('expense_date', [start, end])
    .sum({ total: 'amount' })
    .first();
  return Number(row?.total || 0);
}
```

### Key Points:
- **Source**: `operating_expense` table
- **Calculation**: Sum of all `amount` values
- **Filter Criteria**: Expenses with `expense_date` between start and end dates
- **What it represents**: Business overhead costs (rent, salaries, utilities, marketing, etc.)

### Example:
- Rent: ₹5,000
- Salaries: ₹20,000
- Utilities: ₹2,000
- Marketing: ₹3,000
- **Total Operating Expenses = ₹30,000**

---

## 5. Net Profit

### Formula
```
Net Profit = Gross Profit - Operating Expenses
```

### Implementation
```typescript
// Line 41 in reportsController.ts
const netProfit = grossProfit - operatingExpense;
```

### Key Points:
- **What it represents**: Final profit after all costs
- **Positive value**: Business is profitable
- **Negative value**: Business is operating at a loss

### Example:
- Gross Profit: ₹50,000
- Operating Expenses: ₹30,000
- **Net Profit = ₹20,000**

---

## Complete Flow Example

Let's say you have the following data for January 2025:

### Orders (approved, shipped, or delivered):
- Order 1: 10 units × ₹100 = ₹1,000 revenue
- Order 2: 5 units × ₹200 = ₹1,000 revenue
- **Total Revenue = ₹2,000**

### COGS Calculation:
- Order 1 items: 10 units × ₹60 cost = ₹600
- Order 2 items: 5 units × ₹80 cost = ₹400
- **COGS = ₹1,000**

### Operating Expenses:
- Rent: ₹5,000
- Salaries: ₹10,000
- **Total Operating Expenses = ₹15,000**

### Final Calculations:
```
Total Revenue    = ₹2,000
COGS             = ₹1,000
─────────────────────────
Gross Profit     = ₹1,000

Operating Expenses = ₹15,000
─────────────────────────────
Net Profit       = -₹14,000 (Loss!)
```

---

## Order Status Flow

Only certain orders are included in financial calculations:

1. **Order Created** → `status: 'pending_approval'`, `approval_status: 'pending'`
   - ❌ Not included in revenue/COGS

2. **Admin Approves** → `approval_status: 'admin_approved'`
   - ❌ Not included in revenue/COGS

3. **Customer Confirms** → `approval_status: 'approved'`, `status: 'approved'`
   - ✅ **Included in revenue/COGS** (if within date range)

4. **Order Shipped** → `status: 'shipped'`
   - ✅ **Included in revenue/COGS** (if within date range)

5. **Order Delivered** → `status: 'delivered'`
   - ✅ **Included in revenue/COGS** (if within date range)

**Key Rule**: Only orders with `approval_status = 'approved'` AND `status` in `['approved', 'shipped', 'delivered']` are counted.

---

## API Endpoint

**Endpoint**: `GET /api/reports/profit?start=YYYY-MM-DD&end=YYYY-MM-DD`

**Response**:
```json
{
  "totalRevenue": 2000.00,
  "cogs": 1000.00,
  "grossProfit": 1000.00,
  "operatingExpense": 15000.00,
  "netProfit": -14000.00
}
```

---

## Important Notes

1. **Date Range Required**: Both `start` and `end` parameters are required (format: YYYY-MM-DD)

2. **COGS Storage Issue**: Currently, `cost_price_at_sale` in `order_items` may not be updated when customer confirms. This needs to be fixed to get accurate COGS.

3. **FIFO Method**: The system uses FIFO (First In, First Out) for inventory costing, which is a standard accounting method.

4. **Order Status**: Only fully approved and processed orders are included in financial calculations.

5. **Operating Expenses**: Must be manually added to the `operating_expense` table by admins.

---

## Summary Formula

```
Total Revenue = Σ(quantity × selling_price)
COGS = Σ(quantity × cost_price_at_sale) [calculated via FIFO]
Gross Profit = Total Revenue - COGS
Operating Expenses = Σ(expense amounts)
Net Profit = Gross Profit - Operating Expenses
```

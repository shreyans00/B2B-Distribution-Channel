import { Request, Response } from "express";
import { getDbConnection } from "../db";
import { sumExpenses } from "../repositories/expensesRepo";

export async function profitSummary(req: Request, res: Response) {
  const { start, end } = req.query as { start: string; end: string };
  if (!start || !end)
    return res
      .status(400)
      .json({ error: "start and end required (YYYY-MM-DD)" });
  const db = getDbConnection();

  // Only include orders that have been confirmed by customer (approval_status = 'approved')
  // and have been shipped or delivered (status = 'shipped' or 'delivered')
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

  const totalRevenue = Number(revenueRow?.total || 0);
  const cogs = Number(cogsRow?.total || 0);
  const grossProfit = totalRevenue - cogs;
  const operatingExpense = await sumExpenses(start, end);
  const netProfit = grossProfit - operatingExpense;

  return res.json({
    totalRevenue,
    cogs,
    grossProfit,
    operatingExpense,
    netProfit,
  });
}

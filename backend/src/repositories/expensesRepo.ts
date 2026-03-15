import { getDbConnection } from '../db';

export async function addExpense(description: string, amount: string, expense_date: string) {
  const db = getDbConnection();
  const [id] = await db('operating_expense').insert({ description, amount, expense_date });
  return id as number;
}

export async function sumExpenses(start: string, end: string): Promise<number> {
  const db = getDbConnection();
  const row = await db('operating_expense').whereBetween('expense_date', [start, end]).sum({ total: 'amount' }).first();
  return Number(row?.total || 0);
}



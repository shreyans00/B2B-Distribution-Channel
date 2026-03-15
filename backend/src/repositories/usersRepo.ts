import { getDbConnection } from '../db';

export type UserRow = {
  user_id: number;
  email: string;
  name: string;
  phone_number: string;
  encrypted_password: string;
  location: string;
  business_name: string;
  role: 'admin' | 'customer';
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
};

export type UserPublic = Omit<UserRow, 'encrypted_password'>;

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  const db = getDbConnection();
  return db<UserRow>('users').where({ email }).first();
}

export async function createPendingUser(input: Omit<UserRow, 'user_id' | 'role' | 'status' | 'created_at'>): Promise<number> {
  const db = getDbConnection();
  const [id] = await db('users').insert({ ...input, role: 'customer', status: 'pending' });
  return id as number;
}

export async function getAllUsers(): Promise<UserPublic[]> {
  const db = getDbConnection();
  return db<UserRow>('users').select('user_id', 'email', 'name', 'phone_number', 'business_name', 'location', 'role', 'status', 'created_at').orderBy('created_at', 'desc');
}

export async function getUserById(userId: number): Promise<UserRow | undefined> {
  const db = getDbConnection();
  return db<UserRow>('users').where({ user_id: userId }).first();
}

export async function approveUser(userId: number): Promise<void> {
  const db = getDbConnection();
  await db('users').where({ user_id: userId }).update({ status: 'approved' });
}

export async function rejectUser(userId: number): Promise<void> {
  const db = getDbConnection();
  await db('users').where({ user_id: userId }).update({ status: 'rejected' });
}

export async function getAllAdminUsers(): Promise<UserRow[]> {
  const db = getDbConnection();
  return db<UserRow>('users').where({ role: 'admin', status: 'approved' });
}



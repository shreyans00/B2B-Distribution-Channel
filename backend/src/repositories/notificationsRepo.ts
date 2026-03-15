import { getDbConnection } from '../db';

export type NotificationRow = {
  id: number;
  user_id: number | null;
  message: string;
  type: 'email' | 'app';
  status: 'read' | 'unread';
  created_at: string;
};

export async function createNotification(user_id: number | null, message: string, type: 'email' | 'app'): Promise<number> {
  const db = getDbConnection();
  const [id] = await db('notifications').insert({ user_id, message, type, status: 'unread' });
  return id as number;
}

export async function listNotificationsForUser(user_id: number): Promise<NotificationRow[]> {
  const db = getDbConnection();
  return db<NotificationRow>('notifications').where({ user_id }).orderBy('created_at', 'desc');
}



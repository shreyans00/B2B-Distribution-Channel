import { Request, Response } from "express";
import { listNotificationsForUser } from "../repositories/notificationsRepo";

export async function listMyNotifications(req: Request, res: Response) {
  const user = (req as any).user as { userId: number } | undefined;
  if (!user) return res.status(401).json({ error: "Unauthenticated" });
  const rows = await listNotificationsForUser(user.userId);
  return res.json(rows);
}

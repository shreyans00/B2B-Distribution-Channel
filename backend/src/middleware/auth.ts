import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { config } from '../config';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  // Try to get token from cookie first (preferred)
  let token = req.cookies?.[config.cookie.name];
  
  // If no cookie, try Authorization header (for Postman/testing)
  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }
  
  if (!token) return res.status(401).json({ error: 'Unauthenticated' });
  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ error: 'Invalid token' });
  (req as any).user = payload;
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user;
  console.log('[requireAdmin] User:', user);
  if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  next();
}



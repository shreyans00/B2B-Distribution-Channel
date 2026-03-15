import jwt from 'jsonwebtoken';
import { config } from '../config';

export type JwtPayload = { email: string; role: 'admin' | 'customer'; userId: number };

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, config.jwtSecret, { expiresIn: '7d' });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, config.jwtSecret) as JwtPayload;
  } catch {
    return null;
  }
}



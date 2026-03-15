import { Router } from 'express';
import { login, logout, register, me, approve, reject, getAllUsersController, requestPasswordReset, verifyOTP, resetPassword } from '../controllers/authController';
import { requireAuth, requireAdmin } from '../middleware/auth';

export const authRoutes = Router();

authRoutes.post('/register', register);
authRoutes.post('/login', login);
authRoutes.post('/logout', requireAuth, logout);
authRoutes.get('/me', requireAuth, me);

// Password reset endpoints
authRoutes.post('/forgot-password', requestPasswordReset);
authRoutes.post('/verify-otp', verifyOTP);
authRoutes.post('/reset-password', resetPassword);

// Admin-only user management endpoints
authRoutes.get('/users', requireAuth, requireAdmin, getAllUsersController);
authRoutes.post('/approve/:id', requireAuth, requireAdmin, approve);
authRoutes.post('/reject/:id', requireAuth, requireAdmin, reject);



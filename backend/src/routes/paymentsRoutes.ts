import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { getRazorpayKey, createRazorpayOrder } from '../controllers/paymentsController';

export const paymentsRoutes = Router();

paymentsRoutes.get('/razorpay-key', requireAuth, getRazorpayKey);
paymentsRoutes.post('/razorpay-create-order', requireAuth, createRazorpayOrder);



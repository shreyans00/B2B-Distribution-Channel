import { Router } from 'express';
import { stockIn, available, stockOut } from '../controllers/inventoryController';
import { requireAdmin, requireAuth } from '../middleware/auth';

export const inventoryRoutes = Router();

inventoryRoutes.post('/stock-in', requireAuth, requireAdmin, stockIn);
inventoryRoutes.post('/stock-out', requireAuth, requireAdmin, stockOut);
inventoryRoutes.get('/:productId/available', available);



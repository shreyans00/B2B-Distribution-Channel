import { Router } from 'express';
import { list, create, update, remove, getById } from '../controllers/productsController';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { upload, attachPublicPath } from '../middleware/upload';

export const productRoutes = Router();

// Public routes
productRoutes.get('/', list);
productRoutes.get('/:id', getById);

// Admin-only routes
productRoutes.post('/', requireAuth, requireAdmin, upload.single('image'), attachPublicPath, create);
productRoutes.put('/:id', requireAuth, requireAdmin, upload.single('image'), attachPublicPath, update);
productRoutes.delete('/:id', requireAuth, requireAdmin, remove);



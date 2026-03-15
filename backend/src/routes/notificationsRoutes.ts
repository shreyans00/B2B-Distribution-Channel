import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { listMyNotifications } from '../controllers/notificationsController';

export const notificationsRoutes = Router();

notificationsRoutes.get('/', requireAuth, listMyNotifications);



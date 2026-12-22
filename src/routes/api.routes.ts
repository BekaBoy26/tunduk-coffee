import { Router } from 'express';
import publicRoutes from './public.routes';
import authRoutes from './auth.routes';
import bookingRoutes from './bookings.routes';
import adminRoutes from './admin.routes';

const router = Router();
router.use('/api', publicRoutes, authRoutes, bookingRoutes, adminRoutes);
export default router;

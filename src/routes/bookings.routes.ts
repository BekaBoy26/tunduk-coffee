import { Router } from 'express';
import { bookings_get_bookings_availability, bookings_post_bookings, bookings_get_bookings_my, bookings_patch_bookings_id_cancel } from '../controllers/bookings.controller';
import { requireAuth } from '../services/auth.service';
import { bookingLimit } from '../services/rate-limit.service';

const router = Router();

router.get('/bookings/availability', bookings_get_bookings_availability);
router.post('/bookings', bookingLimit, bookings_post_bookings);
router.get('/bookings/my', requireAuth, bookings_get_bookings_my);
router.patch('/bookings/:id/cancel', requireAuth, bookings_patch_bookings_id_cancel);

export default router;

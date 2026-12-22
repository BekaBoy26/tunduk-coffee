import { Router } from 'express';
import { public_get_health, public_get_menu, public_get_gallery } from '../controllers/public.controller';

const router = Router();

router.get('/health', public_get_health);
router.get('/menu', public_get_menu);
router.get('/gallery', public_get_gallery);

export default router;

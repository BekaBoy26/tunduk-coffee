import { Router } from 'express';
import { auth_post_auth_register, auth_post_auth_login, auth_post_auth_quick_access, auth_post_auth_logout, auth_get_auth_me, auth_get_auth_google } from '../controllers/auth.controller';
import { requireAuth } from '../services/auth.service';
import { authLimit } from '../services/rate-limit.service';

const router = Router();

router.post('/auth/register', authLimit, auth_post_auth_register);
router.post('/auth/login', authLimit, auth_post_auth_login);
router.post('/auth/quick-access', authLimit, auth_post_auth_quick_access);
router.post('/auth/logout', auth_post_auth_logout);
router.get('/auth/me', requireAuth, auth_get_auth_me);
router.get('/auth/google', auth_get_auth_google);

export default router;

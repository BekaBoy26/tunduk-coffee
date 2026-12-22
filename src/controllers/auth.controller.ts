import { sendError } from './controller.utils';
import type { RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../services/database.service';
import { clearSession, setSession } from '../services/auth.service';


const registerSchema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(254).transform(value => value.toLowerCase()), phone: z.string().regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/), password: z.string().min(8).max(128) })
const loginSchema = z.object({ email: z.string().email().transform(value => value.toLowerCase()), password: z.string().min(1).max(128) })
const quickAccessSchema = z.object({ email: z.string().trim().email().max(254).transform(value => value.toLowerCase()), password: z.string().min(1).max(128), name: z.string().trim().min(2).max(80).optional(), phone: z.string().regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/).optional() })

export const auth_post_auth_register: RequestHandler = async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Проверьте поля формы');
    const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (existing) return sendError(res, 409, 'EMAIL_EXISTS', 'Этот email уже зарегистрирован');
    const { password, ...profile } = parsed.data;
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { ...profile, passwordHash }, select: { id: true, name: true, email: true, phone: true, role: true } });
    setSession(res, user);
    res.status(201).json({ user });
  } catch (error) { next(error); }
};

export const auth_post_auth_login: RequestHandler = async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Введите корректный email и пароль');
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (!user || !await bcrypt.compare(parsed.data.password, user.passwordHash)) return sendError(res, 401, 'INVALID_CREDENTIALS', 'Неверный email или пароль');
    const sessionUser = { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
    setSession(res, sessionUser);
    res.json({ user: sessionUser });
  } catch (error) { next(error); }
};

export const auth_post_auth_quick_access: RequestHandler = async (req, res, next) => {
  try {
    const parsed = quickAccessSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Проверьте данные');
    const { email, password, name, phone } = parsed.data;

    let user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const match = await bcrypt.compare(password, user.passwordHash);
      if (!match) return sendError(res, 401, 'INVALID_CREDENTIALS', 'Неверный email или пароль');
      if ((name && name !== user.name) || (phone && phone !== user.phone)) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            ...(name ? { name } : {}),
            ...(phone ? { phone } : {})
          }
        });
      }
    } else {
      if (!name || !phone) return sendError(res, 400, 'VALIDATION_ERROR', 'Для нового аккаунта укажите имя и телефон');
      if (password.length < 6) return sendError(res, 400, 'VALIDATION_ERROR', 'Пароль должен содержать минимум 6 символов');
      const passwordHash = await bcrypt.hash(password, 12);
      user = await prisma.user.create({
        data: { name, email, phone, passwordHash, role: 'client' }
      });
    }

    const sessionUser = { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
    setSession(res, sessionUser);
    res.json({ user: sessionUser });
  } catch (error) { next(error); }
};

export const auth_post_auth_logout: RequestHandler = (_req, res) => { clearSession(res); res.status(204).end(); };

export const auth_get_auth_me: RequestHandler = (req, res) => res.json({ user: req.user });

export const auth_get_auth_google: RequestHandler = (_req, res) => sendError(res, 501, 'NOT_IMPLEMENTED', 'Вход через Google скоро будет доступен');

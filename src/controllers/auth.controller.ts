import { sendError } from './controller.utils';
import type { RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../services/database.service';
import { clearSession, setSession } from '../services/auth.service';

const registerSchema = z.object({ name: z.string().trim().min(2).max(80), phone: z.string().regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/), password: z.string().min(8).max(128) });
const credentialsSchema = z.object({ name: z.string().trim().min(2).max(80), password: z.string().min(1).max(128) });
const quickAccessSchema = z.object({ name: z.string().trim().min(2).max(80), password: z.string().min(8).max(128), phone: z.string().regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/).optional() });

export const auth_post_auth_register: RequestHandler = async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Проверьте поля формы');
    const existing = await prisma.user.findFirst({ where: { phone: parsed.data.phone } });
    if (existing) return sendError(res, 409, 'PHONE_EXISTS', 'Этот номер уже зарегистрирован');
    const { password, ...profile } = parsed.data;
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { ...profile, passwordHash }, select: { id: true, name: true, email: true, phone: true, role: true } });
    setSession(res, user); res.status(201).json({ user });
  } catch (error) { next(error); }
};

export const auth_post_auth_login: RequestHandler = async (req, res, next) => {
  try {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Введите имя и пароль');
    const user = await prisma.user.findFirst({ where: { name: parsed.data.name }, orderBy: { createdAt: 'asc' } });
    if (!user || !await bcrypt.compare(parsed.data.password, user.passwordHash)) return sendError(res, 401, 'INVALID_CREDENTIALS', 'Неверное имя или пароль');
    const sessionUser = { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
    setSession(res, sessionUser); res.json({ user: sessionUser });
  } catch (error) { next(error); }
};

export const auth_post_auth_quick_access: RequestHandler = async (req, res, next) => {
  try {
    const parsed = quickAccessSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Укажите имя, телефон и пароль');
    const { name, password, phone } = parsed.data;
    let user = await prisma.user.findFirst({ where: { role: 'owner', name } });
    if (!user && phone) user = await prisma.user.findFirst({ where: { name, phone }, orderBy: { createdAt: 'asc' } });
    if (!user) {
      if (!phone) return sendError(res, 400, 'VALIDATION_ERROR', 'Для регистрации укажите телефон');
      const passwordHash = await bcrypt.hash(password, 12);
      user = await prisma.user.create({ data: { name, phone, passwordHash } });
    } else if (!await bcrypt.compare(password, user.passwordHash)) return sendError(res, 401, 'INVALID_CREDENTIALS', 'Неверное имя или пароль');
    const sessionUser = { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
    setSession(res, sessionUser); res.json({ user: sessionUser });
  } catch (error) { next(error); }
};

export const auth_post_auth_logout: RequestHandler = (_req, res) => { clearSession(res); res.status(204).end(); };
export const auth_get_auth_me: RequestHandler = (req, res) => res.json({ user: req.user });
export const auth_get_auth_google: RequestHandler = (_req, res) => sendError(res, 501, 'NOT_IMPLEMENTED', 'Вход через Google скоро будет доступен');

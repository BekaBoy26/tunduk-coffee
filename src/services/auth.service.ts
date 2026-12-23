import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from './database.service';

export type SessionUser = { id: string; role: 'client' | 'owner'; name: string; email: string | null; phone: string };
declare module 'express-serve-static-core' { interface Request { user?: SessionUser } }

const cookieOptions = () => ({ httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
export function setSession(res: Response, user: SessionUser) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
  const token = jwt.sign({ sub: user.id }, secret, { expiresIn: '7d' });
  res.cookie('session', token, cookieOptions());
}
export function clearSession(res: Response) { res.clearCookie('session', { ...cookieOptions(), maxAge: undefined }); }

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.session;
    const secret = process.env.JWT_SECRET;
    if (!token || !secret || secret.length < 32) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Войдите, чтобы продолжить' } });
    const payload = jwt.verify(token, secret) as jwt.JwtPayload;
    if (typeof payload.sub !== 'string') return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Сессия недействительна' } });
    const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, role: true, name: true, email: true, phone: true } });
    if (!user) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Пользователь не найден' } });
    req.user = user as SessionUser;
    next();
  } catch { res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Сессия истекла. Войдите снова.' } }); }
}

export function requireOwner(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== 'owner') return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Доступно только владельцу кафе' } });
  next();
}

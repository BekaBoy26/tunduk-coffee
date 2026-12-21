import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from './db';
import { clearSession, requireAuth, requireOwner, setSession } from './auth';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.FRONT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '80kb' }));
app.use(cookieParser());

<<<<<<< HEAD
const authLimit = rateLimit({
  windowMs: process.env.NODE_ENV === 'production' ? 15 * 60 * 1000 : 60 * 1000,
  limit: process.env.NODE_ENV === 'production' ? 60 : 1000,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Слишком много попыток. Попробуйте позже.' } }
});
const registerSchema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(254).transform(value => value.toLowerCase()), phone: z.string().regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/), password: z.string().min(8).max(128) });
const loginSchema = z.object({ email: z.string().email().transform(value => value.toLowerCase()), password: z.string().min(1).max(128) });
const quickAccessSchema = z.object({ email: z.string().trim().email().max(254).transform(value => value.toLowerCase()), password: z.string().min(1).max(128), name: z.string().trim().min(2).max(80).optional(), phone: z.string().regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/).optional() });
=======
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: { code: 'RATE_LIMITED', message: 'Слишком много попыток. Попробуйте позже.' } } });
const registerSchema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(254).transform(value => value.toLowerCase()), phone: z.string().regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/), password: z.string().min(8).max(128) });
const loginSchema = z.object({ email: z.string().email().transform(value => value.toLowerCase()), password: z.string().min(1).max(128) });
>>>>>>> 68962a2e318dd2d50483616898f960a68bed6da1
const bookingSchema = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), time: z.string().regex(/^\d{2}:\d{2}$/), guests: z.number().int().min(1).max(10), name: z.string().trim().min(2).max(80), phone: z.string().regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/), comment: z.string().max(500).optional() });
const sendError = (res: express.Response, status: number, code: string, message: string) => res.status(status).json({ error: { code, message } });

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'tunduk-coffee-api' }));
app.get('/api/settings', async (_req, res, next) => { try { res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300'); res.json(await prisma.setting.findUnique({ where: { id: 1 } })); } catch (error) { next(error); } });
app.get('/api/menu', async (_req, res, next) => { try { const categories = await prisma.menuCategory.findMany({ orderBy: { sortOrder: 'asc' }, include: { items: { where: { isAvailable: true }, orderBy: { sortOrder: 'asc' } } } }); res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300'); res.json(categories); } catch (error) { next(error); } });
app.get('/api/gallery', async (_req, res, next) => { try { res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300'); res.json(await prisma.galleryPhoto.findMany({ orderBy: { sortOrder: 'asc' } })); } catch (error) { next(error); } });

app.post('/api/auth/register', authLimit, async (req, res, next) => {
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
});
app.post('/api/auth/login', authLimit, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Введите корректный email и пароль');
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (!user || !await bcrypt.compare(parsed.data.password, user.passwordHash)) return sendError(res, 401, 'INVALID_CREDENTIALS', 'Неверный email или пароль');
    const sessionUser = { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
    setSession(res, sessionUser);
    res.json({ user: sessionUser });
  } catch (error) { next(error); }
});
<<<<<<< HEAD
app.post('/api/auth/quick-access', authLimit, async (req, res, next) => {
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
});
=======
>>>>>>> 68962a2e318dd2d50483616898f960a68bed6da1
app.post('/api/auth/logout', (_req, res) => { clearSession(res); res.status(204).end(); });
app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: req.user }));
app.get('/api/auth/google', (_req, res) => sendError(res, 501, 'NOT_IMPLEMENTED', 'Вход через Google скоро будет доступен'));

function bishkekDate(date: string, time: string) { return new Date(`${date}T${time}:00+06:00`); }
<<<<<<< HEAD
function activeAt(start: Date, end: Date) { return { status: { in: ['pending', 'confirmed'] as ('pending' | 'confirmed')[] }, startsAt: { lt: end }, endsAt: { gt: start } }; }
=======
function activeAt(start: Date, end: Date) { return { status: { in: ['pending', 'confirmed'] as const }, startsAt: { lt: end }, endsAt: { gt: start } }; }
>>>>>>> 68962a2e318dd2d50483616898f960a68bed6da1
async function availableSlots(date: string, guests: number, duration: number) {
  const first = bishkekDate(date, '08:00');
  const slots: string[] = [];
  const tables = await prisma.cafeTable.findMany({ where: { isActive: true, seats: { gte: guests } }, orderBy: { seats: 'asc' } });
  for (let minutes = 8 * 60; minutes + duration <= 22 * 60; minutes += 30) {
    const label = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    const start = bishkekDate(date, label);
    if (start < new Date()) continue;
    const end = new Date(start.getTime() + duration * 60000);
    const conflicts = await prisma.booking.findMany({ where: { tableId: { in: tables.map(table => table.id) }, ...activeAt(start, end) }, select: { tableId: true } });
    if (tables.some(table => !conflicts.some(booking => booking.tableId === table.id))) slots.push(label);
  }
  return slots;
}
app.get('/api/bookings/availability', async (req, res, next) => {
  try {
    const query = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), guests: z.coerce.number().int().min(1).max(10) }).safeParse(req.query);
    if (!query.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Укажите дату и количество гостей от 1 до 10');
    const date = new Date(`${query.data.date}T00:00:00+06:00`);
    const earliest = new Date(); earliest.setHours(0, 0, 0, 0);
    const latest = new Date(earliest); latest.setDate(latest.getDate() + 30);
    if (date < earliest || date > latest) return sendError(res, 400, 'DATE_OUT_OF_RANGE', 'Бронь доступна на ближайшие 30 дней');
    const settings = await prisma.setting.findUnique({ where: { id: 1 } });
    res.json({ slots: await availableSlots(query.data.date, query.data.guests, settings?.bookingDurationMin ?? 90) });
  } catch (error) { next(error); }
});
<<<<<<< HEAD
app.post('/api/bookings', async (req, res, next) => {
=======
app.post('/api/bookings', requireAuth, async (req, res, next) => {
>>>>>>> 68962a2e318dd2d50483616898f960a68bed6da1
  try {
    const parsed = bookingSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Проверьте поля брони');
    const start = bishkekDate(parsed.data.date, parsed.data.time);
    const now = new Date();
    const maxDate = new Date(now); maxDate.setDate(maxDate.getDate() + 30);
    if (start < now || start > maxDate) return sendError(res, 400, 'DATE_OUT_OF_RANGE', 'Выберите дату в ближайшие 30 дней');
    const settings = await prisma.setting.findUnique({ where: { id: 1 } });
    const duration = settings?.bookingDurationMin ?? 90;
    const end = new Date(start.getTime() + duration * 60000);
<<<<<<< HEAD
    if (req.user) {
      const count = await prisma.booking.count({ where: { userId: req.user.id, status: { in: ['pending', 'confirmed'] }, startsAt: { gte: now } } });
      if (count >= 3) return sendError(res, 409, 'BOOKING_LIMIT', 'Можно иметь не больше трёх активных броней');
    }
=======
    const count = await prisma.booking.count({ where: { userId: req.user!.id, status: { in: ['pending', 'confirmed'] }, startsAt: { gte: now } } });
    if (count >= 3) return sendError(res, 409, 'BOOKING_LIMIT', 'Можно иметь не больше трёх активных броней');
>>>>>>> 68962a2e318dd2d50483616898f960a68bed6da1
    const result = await prisma.$transaction(async tx => {
      const candidates = await tx.cafeTable.findMany({ where: { isActive: true, seats: { gte: parsed.data.guests } }, orderBy: { seats: 'asc' } });
      for (const table of candidates) {
        await tx.$queryRaw`SELECT id FROM "tables" WHERE id = ${table.id} FOR UPDATE`;
        const conflict = await tx.booking.findFirst({ where: { tableId: table.id, ...activeAt(start, end) } });
<<<<<<< HEAD
        if (!conflict) return tx.booking.create({ data: { userId: req.user?.id ?? null, tableId: table.id, startsAt: start, endsAt: end, guests: parsed.data.guests, name: parsed.data.name, phone: parsed.data.phone, comment: parsed.data.comment, status: settings?.autoConfirm ? 'confirmed' : 'pending' }, include: { table: true } });
=======
        if (!conflict) return tx.booking.create({ data: { userId: req.user!.id, tableId: table.id, startsAt: start, endsAt: end, guests: parsed.data.guests, name: parsed.data.name, phone: parsed.data.phone, comment: parsed.data.comment, status: settings?.autoConfirm ? 'confirmed' : 'pending' }, include: { table: true } });
>>>>>>> 68962a2e318dd2d50483616898f960a68bed6da1
      }
      return null;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if (!result) return sendError(res, 409, 'NO_TABLE', 'Свободных столиков на это время нет. Выберите другой слот.');
    res.status(201).json({ booking: result });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2002' || error.code === 'P2034')) return sendError(res, 409, 'SLOT_TAKEN', 'Этот столик уже забронировали. Выберите другое время.');
    next(error);
  }
});
app.get('/api/bookings/my', requireAuth, async (req, res, next) => { try { res.json(await prisma.booking.findMany({ where: { userId: req.user!.id }, include: { table: true }, orderBy: { startsAt: 'desc' } })); } catch (error) { next(error); } });
app.patch('/api/bookings/:id/cancel', requireAuth, async (req, res, next) => {
<<<<<<< HEAD
  try { const booking = await prisma.booking.findFirst({ where: { id: String(req.params.id), userId: req.user!.id, status: { in: ['pending', 'confirmed'] }, startsAt: { gt: new Date() } } }); if (!booking) return sendError(res, 404, 'BOOKING_NOT_FOUND', 'Активная бронь не найдена'); const updated = await prisma.booking.update({ where: { id: booking.id }, data: { status: 'cancelled' } }); res.json({ booking: updated }); } catch (error) { next(error); }
=======
  try { const booking = await prisma.booking.findFirst({ where: { id: req.params.id, userId: req.user!.id, status: { in: ['pending', 'confirmed'] }, startsAt: { gt: new Date() } } }); if (!booking) return sendError(res, 404, 'BOOKING_NOT_FOUND', 'Активная бронь не найдена'); const updated = await prisma.booking.update({ where: { id: booking.id }, data: { status: 'cancelled' } }); res.json({ booking: updated }); } catch (error) { next(error); }
>>>>>>> 68962a2e318dd2d50483616898f960a68bed6da1
});

app.put('/api/settings', requireAuth, requireOwner, async (req, res, next) => {
  try { const schema = z.object({ cafeName: z.string().min(2).max(100).optional(), taglineRu: z.string().max(250).optional(), taglineKy: z.string().max(250).optional(), aboutRu: z.string().max(3000).optional(), aboutKy: z.string().max(3000).optional(), address: z.string().max(250).optional(), phone: z.string().max(40).optional(), whatsapp: z.string().max(60).optional(), telegram: z.string().url().optional(), instagram: z.string().url().optional(), tiktok: z.string().url().optional(), mapUrl: z.string().url().optional(), workingHours: z.record(z.array(z.string())).optional(), bookingDurationMin: z.number().int().min(30).max(360).optional(), autoConfirm: z.boolean().optional() }); const parsed = schema.safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте настройки кафе'); res.json(await prisma.setting.upsert({ where: { id: 1 }, create: { ...parsed.data, id: 1 }, update: parsed.data })); } catch (error) { next(error); }
});
app.get('/api/admin/bookings', requireAuth, requireOwner, async (req, res, next) => { try { const date = typeof req.query.date === 'string' ? req.query.date : undefined; const status = typeof req.query.status === 'string' ? req.query.status : undefined; res.json(await prisma.booking.findMany({ where: { ...(date ? { startsAt: { gte: bishkekDate(date, '00:00'), lt: bishkekDate(date, '23:59') } } : {}), ...(status && ['pending','confirmed','rejected','cancelled'].includes(status) ? { status: status as 'pending' | 'confirmed' | 'rejected' | 'cancelled' } : {}) }, include: { user: { select: { name: true, email: true } }, table: true }, orderBy: { startsAt: 'asc' } })); } catch (error) { next(error); } });
<<<<<<< HEAD
app.get('/api/admin/overview', requireAuth, requireOwner, async (_req, res, next) => { try { const now = new Date(); const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0); const tomorrow = new Date(todayStart); tomorrow.setDate(tomorrow.getDate() + 1); const [totalBookings, todayBookings, pendingBookings, activeTables] = await Promise.all([prisma.booking.count(), prisma.booking.count({ where: { startsAt: { gte: todayStart, lt: tomorrow } } }), prisma.booking.count({ where: { status: 'pending' } }), prisma.cafeTable.count({ where: { isActive: true } })]); res.json({ totalBookings, todayBookings, pendingBookings, activeTables }); } catch (error) { next(error); } });
app.get('/api/admin/tables', requireAuth, requireOwner, async (_req, res, next) => { try { res.json(await prisma.cafeTable.findMany({ orderBy: { name: 'asc' } })); } catch (error) { next(error); } });
app.get('/api/admin/gallery', requireAuth, requireOwner, async (_req, res, next) => { try { res.json(await prisma.galleryPhoto.findMany({ orderBy: { sortOrder: 'asc' } })); } catch (error) { next(error); } });
app.patch('/api/admin/bookings/:id/status', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = z.object({ status: z.enum(['confirmed','rejected','cancelled']) }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Некорректный статус'); const booking = await prisma.booking.update({ where: { id: String(req.params.id) }, data: { status: parsed.data.status } }); res.json({ booking }); } catch (error) { next(error); } });
=======
app.get('/api/admin/tables', requireAuth, requireOwner, async (_req, res, next) => { try { res.json(await prisma.cafeTable.findMany({ orderBy: { name: 'asc' } })); } catch (error) { next(error); } });
app.get('/api/admin/gallery', requireAuth, requireOwner, async (_req, res, next) => { try { res.json(await prisma.galleryPhoto.findMany({ orderBy: { sortOrder: 'asc' } })); } catch (error) { next(error); } });
app.patch('/api/admin/bookings/:id/status', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = z.object({ status: z.enum(['confirmed','rejected','cancelled']) }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Некорректный статус'); const booking = await prisma.booking.update({ where: { id: req.params.id }, data: { status: parsed.data.status } }); res.json({ booking }); } catch (error) { next(error); } });
>>>>>>> 68962a2e318dd2d50483616898f960a68bed6da1

const categoryInput = z.object({ nameRu: z.string().min(1).max(100), nameKy: z.string().min(1).max(100), sortOrder: z.number().int().optional() });
const menuInput = z.object({ categoryId: z.string().min(1), nameRu: z.string().min(1).max(120), nameKy: z.string().max(120).optional(), descriptionRu: z.string().max(500).optional(), descriptionKy: z.string().max(500).optional(), price: z.number().int().min(0), imageUrl: z.string().url().optional(), tags: z.array(z.string().max(40)).optional(), isAvailable: z.boolean().optional(), sortOrder: z.number().int().optional() });
app.post('/api/admin/menu/categories', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = categoryInput.safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте название категории'); res.status(201).json(await prisma.menuCategory.create({ data: parsed.data })); } catch (error) { next(error); } });
<<<<<<< HEAD
app.put('/api/admin/menu/categories/:id', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = categoryInput.partial().safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте название категории'); res.json(await prisma.menuCategory.update({ where: { id: String(req.params.id) }, data: parsed.data })); } catch (error) { next(error); } });
app.delete('/api/admin/menu/categories/:id', requireAuth, requireOwner, async (req, res, next) => { try { await prisma.menuCategory.delete({ where: { id: String(req.params.id) } }); res.status(204).end(); } catch (error) { next(error); } });
app.post('/api/admin/menu/items', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = menuInput.safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте данные позиции меню'); res.status(201).json(await prisma.menuItem.create({ data: parsed.data })); } catch (error) { next(error); } });
app.put('/api/admin/menu/items/:id', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = menuInput.partial().safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте данные позиции меню'); res.json(await prisma.menuItem.update({ where: { id: String(req.params.id) }, data: parsed.data })); } catch (error) { next(error); } });
app.delete('/api/admin/menu/items/:id', requireAuth, requireOwner, async (req, res, next) => { try { await prisma.menuItem.delete({ where: { id: String(req.params.id) } }); res.status(204).end(); } catch (error) { next(error); } });
app.post('/api/admin/gallery', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = z.object({ url: z.string().url(), altRu: z.string().max(200).optional(), altKy: z.string().max(200).optional(), sortOrder: z.number().int().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Укажите корректный URL фото'); res.status(201).json(await prisma.galleryPhoto.create({ data: parsed.data })); } catch (error) { next(error); } });
app.put('/api/admin/gallery/:id', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = z.object({ url: z.string().url().optional(), altRu: z.string().max(200).optional(), altKy: z.string().max(200).optional(), sortOrder: z.number().int().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте данные фото'); res.json(await prisma.galleryPhoto.update({ where: { id: String(req.params.id) }, data: parsed.data })); } catch (error) { next(error); } });
app.delete('/api/admin/gallery/:id', requireAuth, requireOwner, async (req, res, next) => { try { await prisma.galleryPhoto.delete({ where: { id: String(req.params.id) } }); res.status(204).end(); } catch (error) { next(error); } });
app.post('/api/admin/tables', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = z.object({ name: z.string().min(1).max(60), seats: z.number().int().min(1).max(20), isActive: z.boolean().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте стол и вместимость'); res.status(201).json(await prisma.cafeTable.create({ data: parsed.data })); } catch (error) { next(error); } });
app.put('/api/admin/tables/:id', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = z.object({ name: z.string().min(1).max(60).optional(), seats: z.number().int().min(1).max(20).optional(), isActive: z.boolean().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте стол и вместимость'); res.json(await prisma.cafeTable.update({ where: { id: String(req.params.id) }, data: parsed.data })); } catch (error) { next(error); } });
app.delete('/api/admin/tables/:id', requireAuth, requireOwner, async (req, res, next) => { try { res.json(await prisma.cafeTable.update({ where: { id: String(req.params.id) }, data: { isActive: false } })); } catch (error) { next(error); } });
=======
app.put('/api/admin/menu/categories/:id', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = categoryInput.partial().safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте название категории'); res.json(await prisma.menuCategory.update({ where: { id: req.params.id }, data: parsed.data })); } catch (error) { next(error); } });
app.delete('/api/admin/menu/categories/:id', requireAuth, requireOwner, async (req, res, next) => { try { await prisma.menuCategory.delete({ where: { id: req.params.id } }); res.status(204).end(); } catch (error) { next(error); } });
app.post('/api/admin/menu/items', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = menuInput.safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте данные позиции меню'); res.status(201).json(await prisma.menuItem.create({ data: parsed.data })); } catch (error) { next(error); } });
app.put('/api/admin/menu/items/:id', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = menuInput.partial().safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте данные позиции меню'); res.json(await prisma.menuItem.update({ where: { id: req.params.id }, data: parsed.data })); } catch (error) { next(error); } });
app.delete('/api/admin/menu/items/:id', requireAuth, requireOwner, async (req, res, next) => { try { await prisma.menuItem.delete({ where: { id: req.params.id } }); res.status(204).end(); } catch (error) { next(error); } });
app.post('/api/admin/gallery', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = z.object({ url: z.string().url(), altRu: z.string().max(200).optional(), altKy: z.string().max(200).optional(), sortOrder: z.number().int().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Укажите корректный URL фото'); res.status(201).json(await prisma.galleryPhoto.create({ data: parsed.data })); } catch (error) { next(error); } });
app.put('/api/admin/gallery/:id', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = z.object({ url: z.string().url().optional(), altRu: z.string().max(200).optional(), altKy: z.string().max(200).optional(), sortOrder: z.number().int().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте данные фото'); res.json(await prisma.galleryPhoto.update({ where: { id: req.params.id }, data: parsed.data })); } catch (error) { next(error); } });
app.delete('/api/admin/gallery/:id', requireAuth, requireOwner, async (req, res, next) => { try { await prisma.galleryPhoto.delete({ where: { id: req.params.id } }); res.status(204).end(); } catch (error) { next(error); } });
app.post('/api/admin/tables', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = z.object({ name: z.string().min(1).max(60), seats: z.number().int().min(1).max(20), isActive: z.boolean().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте стол и вместимость'); res.status(201).json(await prisma.cafeTable.create({ data: parsed.data })); } catch (error) { next(error); } });
app.put('/api/admin/tables/:id', requireAuth, requireOwner, async (req, res, next) => { try { const parsed = z.object({ name: z.string().min(1).max(60).optional(), seats: z.number().int().min(1).max(20).optional(), isActive: z.boolean().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте стол и вместимость'); res.json(await prisma.cafeTable.update({ where: { id: req.params.id }, data: parsed.data })); } catch (error) { next(error); } });
app.delete('/api/admin/tables/:id', requireAuth, requireOwner, async (req, res, next) => { try { res.json(await prisma.cafeTable.update({ where: { id: req.params.id }, data: { isActive: false } })); } catch (error) { next(error); } });
>>>>>>> 68962a2e318dd2d50483616898f960a68bed6da1

app.use((_req, res) => sendError(res, 404, 'NOT_FOUND', 'Маршрут не найден'));
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('API error', error instanceof Error ? error.message : 'unknown');
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Не удалось выполнить запрос. Попробуйте ещё раз.' } });
});

export default app;

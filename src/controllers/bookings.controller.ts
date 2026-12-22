import { sendError } from './controller.utils';
import type { RequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../services/database.service';
import { requireAuth } from '../services/auth.service';

const bookingSchema = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), time: z.string().regex(/^\d{2}:\d{2}$/), guests: z.number().int().min(1).max(10), name: z.string().trim().min(2).max(80), phone: z.string().regex(/^\+996\s?\d{3}\s?\d{3}\s?\d{3}$/), comment: z.string().max(500).optional() })
const isIsoDate = (value: string) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
function bishkekDate(date: string, time: string) { return new Date(`${date}T${time}:00+06:00`); }
function activeAt(start: Date, end: Date) { return { status: { in: ['pending', 'confirmed'] as ('pending' | 'confirmed')[] }, startsAt: { lt: end }, endsAt: { gt: start } }; }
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

export const bookings_get_bookings_availability: RequestHandler = async (req, res, next) => {
  try {
    const query = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(isIsoDate), guests: z.coerce.number().int().min(1).max(10) }).safeParse(req.query);
    if (!query.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Укажите дату и количество гостей от 1 до 10');
    const bishkekOffsetMs = 6 * 60 * 60 * 1000;
    const today = new Date(Date.now() + bishkekOffsetMs).toISOString().slice(0, 10);
    const lastDay = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000 + bishkekOffsetMs).toISOString().slice(0, 10);
    if (query.data.date < today || query.data.date > lastDay) return sendError(res, 400, 'DATE_OUT_OF_RANGE', 'Бронь доступна на ближайшие 30 дней');
    const settings = await prisma.setting.findUnique({ where: { id: 1 } });
    res.json({ slots: await availableSlots(query.data.date, query.data.guests, settings?.bookingDurationMin ?? 90) });
  } catch (error) { next(error); }
};

export const bookings_post_bookings: RequestHandler = async (req, res, next) => {
  try {
    const parsed = bookingSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Проверьте поля брони');
    const start = bishkekDate(parsed.data.date, parsed.data.time);
    const now = new Date();
    const maxDate = new Date(now); maxDate.setDate(maxDate.getDate() + 30);
    if (!isIsoDate(parsed.data.date) || start < now || start > maxDate) return sendError(res, 400, 'DATE_OUT_OF_RANGE', 'Выберите дату в ближайшие 30 дней');
    const settings = await prisma.setting.findUnique({ where: { id: 1 } });
    const duration = settings?.bookingDurationMin ?? 90;
    const end = new Date(start.getTime() + duration * 60000);
    if (req.user) {
      const count = await prisma.booking.count({ where: { userId: req.user.id, status: { in: ['pending', 'confirmed'] }, startsAt: { gte: now } } });
      if (count >= 3) return sendError(res, 409, 'BOOKING_LIMIT', 'Можно иметь не больше трёх активных броней');
    }
    const result = await prisma.$transaction(async tx => {
      const candidates = await tx.cafeTable.findMany({ where: { isActive: true, seats: { gte: parsed.data.guests } }, orderBy: { seats: 'asc' } });
      for (const table of candidates) {
        await tx.$queryRaw`SELECT id FROM "tables" WHERE id = ${table.id} FOR UPDATE`;
        const conflict = await tx.booking.findFirst({ where: { tableId: table.id, ...activeAt(start, end) } });
        if (!conflict) return tx.booking.create({ data: { userId: req.user?.id ?? null, tableId: table.id, startsAt: start, endsAt: end, guests: parsed.data.guests, name: parsed.data.name, phone: parsed.data.phone, comment: parsed.data.comment, status: settings?.autoConfirm ? 'confirmed' : 'pending' }, include: { table: true } });
      }
      return null;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if (!result) return sendError(res, 409, 'NO_TABLE', 'Свободных столиков на это время нет. Выберите другой слот.');
    res.status(201).json({ booking: result });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2002' || error.code === 'P2034')) return sendError(res, 409, 'SLOT_TAKEN', 'Этот столик уже забронировали. Выберите другое время.');
    next(error);
  }
};

export const bookings_get_bookings_my: RequestHandler = async (req, res, next) => { try { res.json(await prisma.booking.findMany({ where: { userId: req.user!.id }, include: { table: true }, orderBy: { startsAt: 'desc' } })); } catch (error) { next(error); } };

export const bookings_patch_bookings_id_cancel: RequestHandler = async (req, res, next) => {
  try { const booking = await prisma.booking.findFirst({ where: { id: String(req.params.id), userId: req.user!.id, status: { in: ['pending', 'confirmed'] }, startsAt: { gt: new Date() } } }); if (!booking) return sendError(res, 404, 'BOOKING_NOT_FOUND', 'Активная бронь не найдена'); const updated = await prisma.booking.update({ where: { id: booking.id }, data: { status: 'cancelled' } }); res.json({ booking: updated }); } catch (error) { next(error); }
};

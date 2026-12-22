import { sendError } from './controller.utils';
import type { RequestHandler } from 'express';
import { z } from 'zod';
import { prisma } from '../services/database.service';

function bishkekDate(date: string, time: string) { return new Date(date + 'T' + time + ':00+06:00'); }
const categoryInput = z.object({ nameRu: z.string().min(1).max(100), nameKy: z.string().min(1).max(100), sortOrder: z.number().int().optional() });
const menuInput = z.object({ categoryId: z.string().min(1), nameRu: z.string().min(1).max(120), nameKy: z.string().max(120).optional(), descriptionRu: z.string().max(500).optional(), descriptionKy: z.string().max(500).optional(), price: z.number().int().min(0), imageUrl: z.string().url().optional(), tags: z.array(z.string().max(40)).optional(), isAvailable: z.boolean().optional(), sortOrder: z.number().int().optional() });


export const admin_get_settings: RequestHandler = async (_req, res, next) => { try { res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300'); res.json(await prisma.setting.findUnique({ where: { id: 1 } })); } catch (error) { next(error); } };

export const admin_put_settings: RequestHandler = async (req, res, next) => {
  try { const schema = z.object({ cafeName: z.string().min(2).max(100).optional(), taglineRu: z.string().max(250).optional(), taglineKy: z.string().max(250).optional(), aboutRu: z.string().max(3000).optional(), aboutKy: z.string().max(3000).optional(), address: z.string().max(250).optional(), phone: z.string().max(40).optional(), whatsapp: z.string().max(60).optional(), telegram: z.string().url().optional(), instagram: z.string().url().optional(), tiktok: z.string().url().optional(), mapUrl: z.string().url().optional(), workingHours: z.record(z.string(), z.array(z.string())).optional(), bookingDurationMin: z.number().int().min(30).max(360).optional(), autoConfirm: z.boolean().optional() }); const parsed = schema.safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте настройки кафе'); res.json(await prisma.setting.upsert({ where: { id: 1 }, create: { ...parsed.data, id: 1 }, update: parsed.data })); } catch (error) { next(error); }
};

export const admin_get_admin_bookings: RequestHandler = async (req, res, next) => { try { const date = typeof req.query.date === 'string' ? req.query.date : undefined; const status = typeof req.query.status === 'string' ? req.query.status : undefined; res.json(await prisma.booking.findMany({ where: { ...(date ? { startsAt: { gte: bishkekDate(date, '00:00'), lt: bishkekDate(date, '23:59') } } : {}), ...(status && ['pending','confirmed','rejected','cancelled'].includes(status) ? { status: status as 'pending' | 'confirmed' | 'rejected' | 'cancelled' } : {}) }, include: { user: { select: { name: true, email: true } }, table: true }, orderBy: { startsAt: 'asc' } })); } catch (error) { next(error); } };

export const admin_get_admin_overview: RequestHandler = async (_req, res, next) => { try { const now = new Date(); const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0); const tomorrow = new Date(todayStart); tomorrow.setDate(tomorrow.getDate() + 1); const [totalBookings, todayBookings, pendingBookings, activeTables] = await Promise.all([prisma.booking.count(), prisma.booking.count({ where: { startsAt: { gte: todayStart, lt: tomorrow } } }), prisma.booking.count({ where: { status: 'pending' } }), prisma.cafeTable.count({ where: { isActive: true } })]); res.json({ totalBookings, todayBookings, pendingBookings, activeTables }); } catch (error) { next(error); } };

export const admin_get_admin_tables: RequestHandler = async (_req, res, next) => { try { res.json(await prisma.cafeTable.findMany({ orderBy: { name: 'asc' } })); } catch (error) { next(error); } };

export const admin_get_admin_gallery: RequestHandler = async (_req, res, next) => { try { res.json(await prisma.galleryPhoto.findMany({ orderBy: { sortOrder: 'asc' } })); } catch (error) { next(error); } };

export const admin_get_admin_menu: RequestHandler = async (_req, res, next) => {
  try {
    res.json(await prisma.menuCategory.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { items: { orderBy: { sortOrder: 'asc' } } }
    }));
  } catch (error) {
    next(error);
  }
};

export const admin_patch_admin_bookings_id_status: RequestHandler = async (req, res, next) => { try { const parsed = z.object({ status: z.enum(['confirmed','rejected','cancelled']) }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Некорректный статус'); const booking = await prisma.booking.update({ where: { id: String(req.params.id) }, data: { status: parsed.data.status } }); res.json({ booking }); } catch (error) { next(error); } };

export const admin_post_admin_menu_categories: RequestHandler = async (req, res, next) => { try { const parsed = categoryInput.safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте название категории'); res.status(201).json(await prisma.menuCategory.create({ data: parsed.data })); } catch (error) { next(error); } };

export const admin_put_admin_menu_categories_id: RequestHandler = async (req, res, next) => { try { const parsed = categoryInput.partial().safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте название категории'); res.json(await prisma.menuCategory.update({ where: { id: String(req.params.id) }, data: parsed.data })); } catch (error) { next(error); } };

export const admin_delete_admin_menu_categories_id: RequestHandler = async (req, res, next) => { try { await prisma.menuCategory.delete({ where: { id: String(req.params.id) } }); res.status(204).end(); } catch (error) { next(error); } };

export const admin_post_admin_menu_items: RequestHandler = async (req, res, next) => { try { const parsed = menuInput.safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте данные позиции меню'); res.status(201).json(await prisma.menuItem.create({ data: parsed.data })); } catch (error) { next(error); } };

export const admin_put_admin_menu_items_id: RequestHandler = async (req, res, next) => { try { const parsed = menuInput.partial().safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте данные позиции меню'); res.json(await prisma.menuItem.update({ where: { id: String(req.params.id) }, data: parsed.data })); } catch (error) { next(error); } };

export const admin_delete_admin_menu_items_id: RequestHandler = async (req, res, next) => { try { await prisma.menuItem.delete({ where: { id: String(req.params.id) } }); res.status(204).end(); } catch (error) { next(error); } };

export const admin_post_admin_gallery: RequestHandler = async (req, res, next) => { try { const parsed = z.object({ url: z.string().url(), altRu: z.string().max(200).optional(), altKy: z.string().max(200).optional(), sortOrder: z.number().int().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Укажите корректный URL фото'); res.status(201).json(await prisma.galleryPhoto.create({ data: parsed.data })); } catch (error) { next(error); } };

export const admin_put_admin_gallery_id: RequestHandler = async (req, res, next) => { try { const parsed = z.object({ url: z.string().url().optional(), altRu: z.string().max(200).optional(), altKy: z.string().max(200).optional(), sortOrder: z.number().int().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте данные фото'); res.json(await prisma.galleryPhoto.update({ where: { id: String(req.params.id) }, data: parsed.data })); } catch (error) { next(error); } };

export const admin_delete_admin_gallery_id: RequestHandler = async (req, res, next) => { try { await prisma.galleryPhoto.delete({ where: { id: String(req.params.id) } }); res.status(204).end(); } catch (error) { next(error); } };

export const admin_post_admin_tables: RequestHandler = async (req, res, next) => { try { const parsed = z.object({ name: z.string().min(1).max(60), seats: z.number().int().min(1).max(20), isActive: z.boolean().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте стол и вместимость'); res.status(201).json(await prisma.cafeTable.create({ data: parsed.data })); } catch (error) { next(error); } };

export const admin_put_admin_tables_id: RequestHandler = async (req, res, next) => { try { const parsed = z.object({ name: z.string().min(1).max(60).optional(), seats: z.number().int().min(1).max(20).optional(), isActive: z.boolean().optional() }).safeParse(req.body); if (!parsed.success) return sendError(res, 400, 'VALIDATION_ERROR', 'Проверьте стол и вместимость'); res.json(await prisma.cafeTable.update({ where: { id: String(req.params.id) }, data: parsed.data })); } catch (error) { next(error); } };

export const admin_delete_admin_tables_id: RequestHandler = async (req, res, next) => { try { res.json(await prisma.cafeTable.update({ where: { id: String(req.params.id) }, data: { isActive: false } })); } catch (error) { next(error); } };

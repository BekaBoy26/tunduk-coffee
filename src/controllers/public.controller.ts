import type { RequestHandler } from 'express';
import { prisma } from '../services/database.service';

export const public_get_health: RequestHandler = (_req, res) => res.json({ status: 'ok', service: 'tunduk-coffee-api' });

export const public_get_menu: RequestHandler = async (_req, res, next) => { try { const categories = await prisma.menuCategory.findMany({ orderBy: { sortOrder: 'asc' }, include: { items: { where: { isAvailable: true }, orderBy: { sortOrder: 'asc' } } } }); res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300'); res.json(categories); } catch (error) { next(error); } };

export const public_get_gallery: RequestHandler = async (_req, res, next) => { try { res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300'); res.json(await prisma.galleryPhoto.findMany({ orderBy: { sortOrder: 'asc' } })); } catch (error) { next(error); } };

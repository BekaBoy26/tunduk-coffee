import { Router } from 'express';
import { admin_get_settings, admin_put_settings, admin_get_admin_bookings, admin_get_admin_overview, admin_get_admin_tables, admin_get_admin_gallery, admin_get_admin_menu, admin_patch_admin_bookings_id_status, admin_post_admin_menu_categories, admin_put_admin_menu_categories_id, admin_delete_admin_menu_categories_id, admin_post_admin_menu_items, admin_put_admin_menu_items_id, admin_delete_admin_menu_items_id, admin_post_admin_gallery, admin_put_admin_gallery_id, admin_delete_admin_gallery_id, admin_post_admin_tables, admin_put_admin_tables_id, admin_delete_admin_tables_id } from '../controllers/admin.controller';
import { requireAuth, requireOwner } from '../services/auth.service';

const router = Router();

router.get('/settings', admin_get_settings);
router.put('/settings', requireAuth, requireOwner, admin_put_settings);
router.get('/admin/bookings', requireAuth, requireOwner, admin_get_admin_bookings);
router.get('/admin/overview', requireAuth, requireOwner, admin_get_admin_overview);
router.get('/admin/tables', requireAuth, requireOwner, admin_get_admin_tables);
router.get('/admin/gallery', requireAuth, requireOwner, admin_get_admin_gallery);
router.get('/admin/menu', requireAuth, requireOwner, admin_get_admin_menu);
router.patch('/admin/bookings/:id/status', requireAuth, requireOwner, admin_patch_admin_bookings_id_status);
router.post('/admin/menu/categories', requireAuth, requireOwner, admin_post_admin_menu_categories);
router.put('/admin/menu/categories/:id', requireAuth, requireOwner, admin_put_admin_menu_categories_id);
router.delete('/admin/menu/categories/:id', requireAuth, requireOwner, admin_delete_admin_menu_categories_id);
router.post('/admin/menu/items', requireAuth, requireOwner, admin_post_admin_menu_items);
router.put('/admin/menu/items/:id', requireAuth, requireOwner, admin_put_admin_menu_items_id);
router.delete('/admin/menu/items/:id', requireAuth, requireOwner, admin_delete_admin_menu_items_id);
router.post('/admin/gallery', requireAuth, requireOwner, admin_post_admin_gallery);
router.put('/admin/gallery/:id', requireAuth, requireOwner, admin_put_admin_gallery_id);
router.delete('/admin/gallery/:id', requireAuth, requireOwner, admin_delete_admin_gallery_id);
router.post('/admin/tables', requireAuth, requireOwner, admin_post_admin_tables);
router.put('/admin/tables/:id', requireAuth, requireOwner, admin_put_admin_tables_id);
router.delete('/admin/tables/:id', requireAuth, requireOwner, admin_delete_admin_tables_id);

export default router;

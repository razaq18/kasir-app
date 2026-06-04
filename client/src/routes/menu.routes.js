import { Router }                              from 'express'
import { getMenus, getAllMenus, createMenu, updateMenu } from '../../../server/src/controllers/menu.controller.js'
import { authGuard, roleGuard }               from '../middleware/auth.middleware.js'


const router = Router()
// Kasir: lihat menu yang tersedia
router.get('/',     authGuard, getMenus)
// Admin: lihat semua menu termasuk yang nonaktif
router.get('/all', authGuard, roleGuard('ADMIN'), getAllMenus)
// Admin: buat menu baru
router.post('/',    authGuard, roleGuard('ADMIN'), createMenu)
// Admin: update menu
router.put('/:id', authGuard, roleGuard('ADMIN'), updateMenu)
export default router
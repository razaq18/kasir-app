import { Router } from 'express'
import {authGuard, roleGuard} from '../middleware/auth.middleware.js'
import {register} from '../controllers/auth.controller.js'
import {
    getKasirList, toggleKasirActive, resetKasirPassword, getSalesReport
} from '../controllers/admin.controller.js'

import {

} from '../controllers/admin.controller.js'

import {
    getAllMenus,createMenu,updateMenu
} from '../controllers/menu.controller.js'

const router = Router()
// Semua route di sini otomatis dilindungi authGuard + roleGuard ADMIN
router.use(authGuard, roleGuard('ADMIN'))

// -- Kelola Kasir --
router.get('/kasir', getKasirList)
router.post('/kasir', register)
router.put('/kasir/:id/toggle', toggleKasirActive)
router.put('/kasir/:id/reset-password', resetKasirPassword)

// Kelola Menu

router.get('/menus',     getAllMenus)
router.post('/menus',    createMenu)
router.put('/menus/:id', updateMenu)

// ── Laporan ──
router.get('/reports',   getSalesReport)

export default router
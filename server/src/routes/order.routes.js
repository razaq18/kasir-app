import { Router }     from 'express'
import { addToOrder, getOrderByTable, processPayment, getOpenOrders }
  from '../controllers/order.controller.js'
import { authGuard, roleGuard } from '../middleware/auth.middleware.js'

const router = Router()
// Kasir: lihat semua order yang sedang OPEN
router.get('/open',             authGuard, getOpenOrders)
// Kasir: lihat detail order di meja tertentu
router.get('/table/:tableId',   authGuard, getOrderByTable)
// Kasir: tambah item ke order (atau buat order baru)
router.post('/',                authGuard, addToOrder)
// Kasir: proses pembayaran
router.post('/:orderId/pay',   authGuard, processPayment)

export default router
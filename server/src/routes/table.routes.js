import { Router }    from 'express'
import { getTables } from '../controllers/table.controller.js'
import { authGuard } from '../middleware/auth.middleware.js'
const router = Router()
router.get('/', authGuard, getTables)

export default router
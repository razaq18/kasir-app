import { Router }               from 'express'
import { login, register }     from '../controllers/auth.controller.js'
import { authGuard, roleGuard } from '../middleware/auth.middleware.js'
import { validate, loginSchema, registerSchema } from '../utils/validate.js'

const router = Router()
// Publik — siapa saja bisa login
// validate(loginSchema) dijalankan SEBELUM login controller

// Jika validasi gagal → langsung return 400, login tidak pernah dieksekusi

router.post('/login',    validate(loginSchema),    login)
router.post('/register', authGuard, roleGuard('ADMIN'), validate(registerSchema), register)

export default router
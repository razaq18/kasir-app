import { z } from 'zod'

export const loginSchema = z.object({
    email:    z.string().email('Format email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter')
})

// Schema untuk register kasir

export const registerSchema = z.object({
    name:     z.string().min(2, 'Nama minimal 2 karakter'),
    email:    z.string().email('Format email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    role:     z.enum(['ADMIN', 'KASIR']).optional()
})

export const addOrderSchema = z.object({
    tableId: z.string().uuid('tableId tidak valid'),
    menuId:  z.string().uuid('menuId tidak valid'),
    qty:     z.number().int().min(1, 'Qty minimal 1').optional(),
    note:    z.string().max(100).optional()
})

// Schema untuk menu
export const menuSchema = z.object({
    name:     z.string().min(2, 'Nama menu minimal 2 karakter'),
    price:    z.coerce.number().positive('Harga harus lebih dari 0'),
    category: z.string().min(2, 'Kategori wajib diisi')
})

// Middleware factory: terima schema Zod, kembalikan middleware validator

export const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
            // Kumpulkan semua pesan error menjadi satu string
        const errors = result.error.errors.map(e => e.message).join(', ')
        return res.status(400).json({ success: false, message: errors })
    }
    req.body = result.data  // replace body dengan data yang sudah bersih
    next()
}
import bcrypt from 'bcryptjs'

import jwt    from 'jsonwebtoken'

import prisma from '../lib/prisma.js'


// ─── REGISTER (hanya dipanggil oleh Admin) ──────────────

export const register = async (req, res) => {

  try {

    const { name, email, password, role } = req.body


        // Validasi input dasar

    if (!name || !email || !password) {

      return res.status(400).json({ message: 'Nama, email, dan password wajib diisi' })

    }


        // Cek email duplikat

    const existing = await prisma.user.findUnique({ where: { email } })

    if (existing) {

      return res.status(400).json({ message: 'Email sudah terdaftar' })

    }


        // Hash password — WAJIB, jangan pernah simpan plain text

    const hashedPw = await bcrypt.hash(password, 12)


    const user = await prisma.user.create({

      data: { name, email, password: hashedPw, role: role || 'KASIR' },

      select: { id: true, name: true, email: true, role: true }  // jangan return password

    })


    res.status(201).json({ message: 'Akun kasir berhasil dibuat', user })

  } catch (err) {

    res.status(500).json({ message: 'Server error', error: err.message })

  }

}


// ─── LOGIN ──────────────────────────────────────────────

export const login = async (req, res) => {

  try {

    const { email, password } = req.body


        // Langkah 1: cari user berdasarkan email

    const user = await prisma.user.findUnique({ where: { email } })


        // Pesan error sengaja sama — mencegah attacker tahu email terdaftar atau tidak

    if (!user || !user.isActive) {

      return res.status(401).json({ message: 'Email atau password salah' })

    }


        // Langkah 2: verifikasi password dengan bcrypt

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {

      return res.status(401).json({ message: 'Email atau password salah' })

    }


        // Langkah 3: buat JWT token — berlaku 7 hari

    const token = jwt.sign(

      { userId: user.id, role: user.role },

      process.env.JWT_SECRET,

      { expiresIn: '7d' }

    )


        // Kirim token + data user (TANPA password) ke frontend

    res.json({

      token,

      user: { id: user.id, name: user.name, email: user.email, role: user.role }

    })

  } catch (err) {

    res.status(500).json({ message: 'Server error', error: err.message })

  }

}
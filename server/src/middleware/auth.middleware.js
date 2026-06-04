import jwt from 'jsonwebtoken'


// ─── authGuard: verifikasi token JWT ────────────────────

export const authGuard = (req, res, next) => {

  const authHeader = req.headers['authorization']

  const token      = authHeader && authHeader.split(' ')[1]  // "Bearer TOKEN" → ambil TOKEN


  if (!token) {

    return res.status(401).json({ message: 'Akses ditolak — token tidak ada' })

  }


  try {

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    req.user = decoded  // { userId, role } — tersedia di semua handler berikutnya

    next()

  } catch {

    res.status(401).json({ message: 'Token tidak valid atau sudah kadaluarsa' })

  }

}


// ─── roleGuard: cek role setelah authGuard ───────────────

// Penggunaan: roleGuard('ADMIN') atau roleGuard('ADMIN','KASIR')

export const roleGuard = (...allowedRoles) => {

  return (req, res, next) => {

    if (!allowedRoles.includes(req.user.role)) {

      return res.status(403).json({ message: 'Akses ditolak — role tidak sesuai' })

    }

    next()

  }

}
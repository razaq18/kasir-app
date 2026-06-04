// Global error handler — ditaruh PALING BAWAH di index.js

// Express mengenali middleware dengan 4 parameter (err,req,res,next) sebagai error handler


export const errorHandler = (err, req, res, next) => {
  console.error('[ERROR]', err.message)
    // Prisma error: record tidak ditemukan

  if (err.code === 'P2025') {
    return res.status(404).json({ success: false, message: 'Data tidak ditemukan' })
  }

    // Prisma error: unique constraint (duplikat email, dll)

  if (err.code === 'P2002') {
    return res.status(400).json({ success: false, message: 'Data sudah ada (duplikat)' })
  }
    // Default error

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  })
}
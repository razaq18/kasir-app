import prisma from '../lib/prisma.js'
// ─── Helper: generate nomor order unik ─────────────────

// Format: ORD-20240115-001
const generateOrderNo = () => {
  const date   = new Date()
  const y      = date.getFullYear()
  const m      = String(date.getMonth() + 1).padStart(2, '0')
  const d      = String(date.getDate()).padStart(2, '0')
  const rand   = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  return `ORD-${y}${m}${d}-${rand}`

}


// ─── ADD TO ORDER (Conditional Insert) ─────────────────

// Inti logika: cek order OPEN di meja → ada? tambah item. Tidak? buat baru.

export const addToOrder = async (req, res) => {
  try {
    const { tableId, menuId, qty, note } = req.body
    const kasirId = req.user.userId  // dari JWT token via authGuard
        // Validasi: pastikan menu ada dan tersedia
    const menu = await prisma.menu.findUnique({ where: { id: menuId } })
    if (!menu || !menu.isAvailable) {
      return res.status(404).json({ message: 'Menu tidak ditemukan atau tidak tersedia' })

    }
        // ★ CONDITIONAL INSERT — ini logika utamanya ★
        // Cari apakah sudah ada order OPEN di meja ini
    let order = await prisma.order.findFirst({
      where: { tableId, status: 'OPEN' }
    })


    if (!order) {

            // Tidak ada → buat Order baru

      order = await prisma.order.create({

        data: { orderNo: generateOrderNo(), tableId, kasirId, status: 'OPEN' }

      })

            // Update status meja jadi OCCUPIED

      await prisma.table.update({

        where: { id: tableId },

        data:  { status: 'OCCUPIED' }

      })

    }

        // Ada maupun tidak ada order sebelumnya,

        // kita selalu insert OrderItem ke order.id yang sudah kita dapat


        // Insert item baru ke order

    const item = await prisma.orderItem.create({

      data: {

        orderId: order.id,

        menuId,

        qty:   qty || 1,

        price: menu.price,  // snapshot harga saat dipesan

        note:  note || null

      }

    })


        // Hitung ulang total order dari semua item

    const allItems = await prisma.orderItem.findMany({

      where: { orderId: order.id }

    })

    const total = allItems.reduce((sum, i) => sum + (parseFloat(i.price) * i.qty), 0)

    await prisma.order.update({

      where: { id: order.id },

      data:  { totalAmount: total }

    })


    res.status(201).json({ message: 'Item berhasil ditambahkan', orderId: order.id, item })

  } catch (err) {

    res.status(500).json({ message: err.message })

  }

}


// ─── GET ORDER BY TABLE ────────────────────────────────

// Ambil detail order yang sedang OPEN di suatu meja

export const getOrderByTable = async (req, res) => {
  try {
    const { tableId } = req.params
    const order = await prisma.order.findFirst({
      where:   { tableId, status: 'OPEN' },
      include: {
        items: {
          include: { menu: { select: { name: true, category: true } } },
          orderBy: { /* tidak ada createdAt di OrderItem — urut default */ id: 'asc' }
        },
        table: { select: { tableNo: true } },
        kasir: { select: { name: true } }
      }
    })
    if (!order) return res.status(404).json({ message: 'Tidak ada order aktif di meja ini' })
    res.json(order)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}


// ─── PROCESS PAYMENT ──────────────────────────────────

export const processPayment = async (req, res) => {

  try {

    const { orderId }        = req.params

    const { method, amount } = req.body  // method: CASH | QRIS | TRANSFER


    const order = await prisma.order.findUnique({ where: { id: orderId } })

    if (!order || order.status !== 'OPEN') {

      return res.status(400).json({ message: 'Order tidak ditemukan atau sudah dibayar' })

    }

    const paidAmount = parseFloat(amount)

    if (paidAmount < parseFloat(order.totalAmount)) {

      return res.status(400).json({ message: 'Uang pembayaran kurang' })

    }


    // Prisma $transaction: semua query berhasil atau semua dibatalkan

    const [payment] = await prisma.$transaction([

            // 1. Buat record payment

      prisma.payment.create({

        data: {

          orderId,

          method,

          amount:  paidAmount,

          change:  paidAmount - parseFloat(order.totalAmount)

        }

      }),

            // 2. Update status order jadi PAID

      prisma.order.update({

        where: { id: orderId },

        data:  { status: 'PAID' }

      }),

            // 3. Update status meja kembali AVAILABLE

      prisma.table.update({

        where: { id: order.tableId },

        data:  { status: 'AVAILABLE' }

      })

    ])


    res.json({

      message:  'Pembayaran berhasil',

      change:   paidAmount - parseFloat(order.totalAmount),

      payment

    })

  } catch (err) {

    res.status(500).json({ message: err.message })

  }

}


// ─── GET ALL OPEN ORDERS ───────────────────────────────

// Untuk tampilan dashboard kasir — semua meja yang sedang aktif

export const getOpenOrders = async (req, res) => {

  try {

    const orders = await prisma.order.findMany({

      where:   { status: 'OPEN' },

      include: {

        table: { select: { tableNo: true } },

        items: true

      },

      orderBy: { createdAt: 'asc' }

    })

    res.json(orders)

  } catch (err) {

    res.status(500).json({ message: err.message })

  }

}
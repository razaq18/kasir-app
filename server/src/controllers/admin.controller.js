import prisma from "../lib/prisma.js";
import bcrypt from "bcryptjs";

// GET SEMUA USER DENGAN ROLE KASIR

export const getKasirList = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            where: {role: 'KASIR'},
            select: {id:true, name:true, email:true, isActive:true, createdAt:true},
            orderBy: {createdAt: 'desc'}
        })
        res.json(users)
    } catch (err) { res.status(500),json({ message: err.message}) }
}

export const toggleKasirActive = async (req, res) => {
    try {
        const { id } = req.params

                // Cari dulu untuk tahu status sekarang

        const user = await prisma.user.findUnique({ where: {id}})
        if (!user || user.role !== 'KASIR') {
            return res.status(404).json({message: 'Kasir tidak ditemukan'})
        }
        const updated = await prisma.user.update({
            where: {id},
            data: {isActive: !user.isActive},
            select: {id: true, name: true, isActive: true}
        })
        res.json({message: `Kasir ${updated.isActive ? 'diaktifkan' : 'dinonaktifkan'}`, user: updated})
    } catch (err) {res.status(500).json({ message: err.message})}
}

export const resetKasirPassword = async (req, res) => {
    try {
        const {id} = req.params
        const {newPassword} = req.body

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({message: 'Password Minimal 6 Karakter'})
        }
        const hashed = await bcrypt.hash(newPassword, 12)
        await prisma.user.update({where:{id}, data:{password:hashed}})
        res.json({message: 'Password berhasil direset'})

    } catch (err) { res.status(500).json({message:err.message})}
}

export const getSalesReport = async (req, res) => {
    try {
        const {startDate, endDate} = req.query

        const dateFilter = {}

        if (startDate) dateFilter.gte = new Date(startDate)
        
        if (endDate) {
            const end = new Date(endDate)
            end.setHours(23, 59, 59, 999)
            dateFilter.lte = end
        }    
        const paidAt = Object.keys(dateFilter).length ? dateFilter : undefined

        const baseWhare = {
            status: 'PAID',
            payment: paidAt ? {paidAt} : undefined
        }

        const totals = await prisma.order.aggregate({
            where: baseWhare,
            _sum: {totalAmount:true},
            _count: {id:true}
        })

        const byMethod = await prisma.payment.groupBy({
            by: ['method'],
            where: paidAt ? {paidAt}: undefined,
            _sum: {amount: true},
            _count: {id:true}
        })

        const topMenusRow = await prisma.orderItem.groupBy({
            by: ['menuId'],
            _sum: {qty: true},
            orderBy: {_sum: { qty: 'desc'}},
            take: 5
        })

        const topMenus = await Promise.all(
            topMenusRow.map(async (item) => {
                const menu = await prisma.menu.findUnique({
                    where: {id: item.menuId},
                    select: {name: true, category:true, price: true}
                })
                return {...menu, totalQty: item._sum.qty, menuId: item.menuId}
            })
        )

        const transactions = await prisma.order.findMany({
            where: baseWhare,
            include: {
                table: {select:{tableNo: true}},
                kasir: {select:{name: true}},
                payment: {select:{method: true, amount:true, paidAt:true}},
                _count: {select:{items:true}}
            },
            orderBy: {createdAt: 'desc'},
            take: 20
        })
        res.json({
            summary: {
                totalRevenue: totals._sum.totalAmount || 0,
                totalTransaction: totals._count.id,
                avgTransaction: totals._count.id > 0
                    ? (totals._sum.totalAmount / totals._count.id).toFixed(0)
                    : 0
            },
            byMethod,
            topMenus,
            transactions
        })
    } catch (err) {res.status(500).json({message:err.message})}
}
import prisma from "../lib/prisma.js"

export const getTables = async (req, res) => {
    try {
        const tables = await prisma.table.findMany ({
            orderBy: {tableNo: 'asc'},
            include: {
                orders: {
                    where: {status: 'OPEN'},
                    select: { tableId: true, orderNo: true, totalAmount: true, createdAt: true},
                    take: 1
                }
            }
        })
        res.json(tables)
    } catch (err) {
        res.status(500).json({message: err.message})
    }
}
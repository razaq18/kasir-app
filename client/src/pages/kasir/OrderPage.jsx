import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { fetchMenus, fetchOrderByTable, addToOrder, payOrder } from '../../services/order.service.js'
import toast from 'react-hot-toast'

export default function OrderPage() {
    const { tableId }  = useParams()
    const { state }    = useLocation()   // { tableNo } dari navigate
    const navigate     = useNavigate()
    const [menus, setMenus]   = useState([])
    const [order, setOrder]   = useState(null)
    const [loading, setLoading]   = useState(true)
    const [adding, setAdding]     = useState(false)
    const [payAmount, setPayAmount] = useState('')
    const [payMethod, setPayMethod] = useState('CASH')
    const [filterCat, setFilterCat] = useState('Semua')
    const [msg, setMsg]           = useState('')

    useEffect(() => { loadData() }, [tableId])
    const loadData = async () => {
        try {
            const [menusData] = await Promise.all([fetchMenus()])
            setMenus(menusData)
                // Coba load order aktif — jika 404 berarti belum ada order
            try {
                const orderData = await fetchOrderByTable(tableId)
                setOrder(orderData)
            } catch { setOrder(null) }  // 404 = belum ada order, itu normal
        } finally { setLoading(false) }
        
    }
    const handleAddItem = async (menu) => {
        setAdding(true); setMsg('')
        try {
            await addToOrder({ tableId, menuId: menu.id, qty: 1 })
            setMsg(`✓ ${menu.name} ditambahkan`)
            await loadData()  // refresh order
        } catch (e) { setMsg('Gagal menambahkan item') }
        finally { setAdding(false) }
    }
    const handlePay = async () => {
        if (!order) return
        if (parseFloat(payAmount) < parseFloat(order.totalAmount)) {
            return toast.error('Uang pembayaran kurang!')
        }
        const id = toast.loading('Memproses pembayaran...')
        try {
            const result = await payOrder(order.id, { method: payMethod, amount: parseFloat(payAmount) })
            toast.success(`Berhasil! Kembalian: Rp ${change}`, { id, duration: 4000 })
            navigate('/kasir')  // kembali ke dashboard setelah bayar
        } catch (e) { toast.error(e.response?.data?.message || 'Pembayaran gagal', { id }) }
    }
    const categories  = ['Semua', ...new Set(menus.map(m => m.category))]
    const filtered    = filterCat === 'Semua' ? menus : menus.filter(m => m.category === filterCat)
    const total       = order ? parseFloat(order.totalAmount) : 0
    if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>

    return (

    <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="bg-white border-b px-6 py-4 flex items-center gap-4">
            <button onClick={() => navigate('/kasir')} className="text-gray-500 hover:text-gray-800">← Kembali</button>
            <h1 className="font-bold text-lg text-gray-800">Meja {state?.tableNo}</h1>
            {msg && <span className="ml-auto text-sm text-green-600">{msg}</span>}
        </header>
        <div className="flex flex-1 overflow-hidden">
                  {/* KIRI: Daftar Menu */}

            <div className="flex-1 overflow-y-auto p-4">
                        {/* Filter Kategori */}
                <div className="flex gap-2 mb-4 flex-wrap">
                    {categories.map(cat => (
                        <button key={cat} onClick={() => setFilterCat(cat)}
                            className={`px-3 py-1 rounded-full text-sm border ${filterCat===cat?'bg-gray-900 text-white':'bg-white'}`}>
                            {cat}
                        </button>
                    ))}
                </div>

                        {/* Grid Menu */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {filtered.map(menu => (
                        <button key={menu.id} onClick={() => handleAddItem(menu)} disabled={adding}
                            className="bg-white border rounded-xl p-4 text-left hover:border-blue-400 hover:bg-blue-50 transition-all disabled:opacity-50">
                            <div className="font-medium text-sm">{menu.name}</div>
                            <div className="text-xs text-gray-400 mt-1">{menu.category}</div>
                            <div className="text-blue-600 font-semibold mt-2 text-sm">
                                Rp {parseInt(menu.price).toLocaleString('id-ID')}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* KANAN: Detail Order */}

            <div className="w-80 bg-white border-l flex flex-col">
                <div className="p-4 border-b font-semibold">Detail Pesanan
                    {order && <span className="text-xs text-gray-400 ml-2">#{order.orderNo}</span>}
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                    {!order || order.items.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center mt-8">Belum ada pesanan</p>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {order.items.map(item => (
                                <div key={item.id} className="flex justify-between items-start text-sm py-2 border-b">
                                    <div>
                                        <div className="font-medium">{item.menu.name}</div>
                                        {item.note && <div className="text-xs text-gray-400">{item.note}</div>}
                                    </div>
                                    <div className="text-right">
                                    <div>x{item.qty}</div>
                                    <div className="text-blue-600">Rp {(parseInt(item.price)*item.qty).toLocaleString('id-ID')}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {order && (
                    <div className="p-4 border-t">
                        <div className="flex justify-between font-bold text-lg mb-4">
                            <span>Total</span>
                            <span>Rp {total.toLocaleString('id-ID')}</span>
                        </div>
                        <select value={payMethod} onChange={e => setPayMethod(e.target.value)}
                            className="w-full border rounded-lg px-3 py-2 text-sm mb-2">
                            <option value="CASH">Cash</option>
                            <option value="QRIS">QRIS</option>
                            <option value="TRANSFER">Transfer</option>
                        </select>

                        <input type="number" placeholder="Jumlah bayar"
                            value={payAmount} onChange={e => setPayAmount(e.target.value)}
                            className="w-full border rounded-lg px-3 py-2 text-sm mb-3" />

                        <button onClick={handlePay}
                            className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700">
                        💳 Bayar
                        </button>
                    </div>
                )}
            </div>
        </div>
    </div>
    )

}

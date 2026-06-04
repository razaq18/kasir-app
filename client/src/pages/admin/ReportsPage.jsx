import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout.jsx'
import { fetchReport } from '../../services/admin.service.js'

const fmt  = (n) => parseInt(n || 0).toLocaleString('id-ID')
const fmtDate = (d) => new Date(d).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})


export default function ReportsPage() {

    const [report, setReport]   = useState(null)
    const [loading, setLoading] = useState(true)
        // Default filter: bulan ini
    const now   = new Date()
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
    const today    = now.toISOString().split('T')[0]
    const [start, setStart] = useState(firstDay)
    const [end,   setEnd  ] = useState(today)

    useEffect(() => { load() }, [])

    const load = async () => {
        setLoading(true)
        try { setReport(await fetchReport(start, end)) }
        finally { setLoading(false) }
    }

    return (
        <AdminLayout>
            <div className="p-6">
                <h1 className="text-2xl font-bold mb-6">📊 Laporan Penjualan</h1>
                        {/* Filter Tanggal */}
                <div className="bg-white border rounded-xl p-4 mb-6 flex gap-4 items-end">
                <div>
                    <label className="text-xs text-gray-500 block mb-1">Dari Tanggal</label>
                    <input type="date" value={start} onChange={e=>setStart(e.target.value)}
                    className="border rounded-lg px-3 py-2 text-sm"/>
                </div>
                <div>
                    <label className="text-xs text-gray-500 block mb-1">Sampai Tanggal</label>
                    <input type="date" value={end} onChange={e=>setEnd(e.target.value)}
                    className="border rounded-lg px-3 py-2 text-sm"/>
                </div>

                <button onClick={load}
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm hover:bg-blue-700">
                    Tampilkan
                </button>
            </div>


            {loading ? <div className="text-center py-20 text-gray-400">Memuat laporan...</div> : report && (
            <>
                        {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                { label: 'Total Pendapatan', value: `Rp ${fmt(report.summary.totalRevenue)}`, color: 'text-green-600' },
                { label: 'Jumlah Transaksi', value: report.summary.totalTransaction,          color: 'text-blue-600'  },
                { label: 'Rata-rata Transaksi',value: `Rp ${fmt(report.summary.avgTransaction)}`, color: 'text-purple-600'},
                ].map(c => (
                <div key={c.label} className="bg-white border rounded-xl p-5">
                    <div className="text-xs text-gray-400 mb-1">{c.label}</div>
                    <div className={`text-2xl font-bold ${c.color}`}>{c.value}</div>
                </div>
                ))}
            </div>
                        {/* Menu Terlaris + Metode Bayar */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white border rounded-xl p-5">
                    <h3 className="font-semibold mb-3">🏆 Menu Terlaris</h3>
                    {report.topMenus.map((m,i) => (
                        <div key={m.menuId} className="flex justify-between items-center py-2 border-b last:border-0 text-sm">
                            <span><span className="text-gray-400 mr-2">#{i+1}</span>{m.name}</span>
                            <span className="font-semibold text-blue-600">{m.totalQty} porsi</span>
                        </div>
                    ))}
                </div>
                <div className="bg-white border rounded-xl p-5">
                <h3 className="font-semibold mb-3">💳 Per Metode Bayar</h3>
                {report.byMethod.map(m => (
                    <div key={m.method} className="flex justify-between items-center py-2 border-b last:border-0 text-sm">
                    <span className="font-medium">{m.method}</span>
                    <div className="text-right">
                        <div className="font-semibold">Rp {fmt(m._sum.amount)}</div>
                        <div className="text-xs text-gray-400">{m._count.id} transaksi</div>

                    </div>

                    </div>

                ))}

                </div>

            </div>


                        {/* Tabel Transaksi */}

            <div className="bg-white border rounded-xl overflow-hidden">

                <div className="p-4 border-b font-semibold">Transaksi Terbaru (20)</div>

                <table className="w-full text-sm">

                <thead className="bg-gray-50 border-b">

                    <tr>

                    {['No. Order','Waktu','Meja','Kasir','Metode','Total'].map(h=>(

                        <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>

                    ))}

                    </tr>

                </thead>

                <tbody>

                    {report.transactions.map(t => (

                    <tr key={t.id} className="border-t hover:bg-gray-50">

                        <td className="px-4 py-3 font-mono text-xs">{t.orderNo}</td>

                        <td className="px-4 py-3 text-gray-500">{fmtDate(t.payment?.paidAt)}</td>

                        <td className="px-4 py-3">{t.table.tableNo}</td>

                        <td className="px-4 py-3">{t.kasir.name}</td>

                        <td className="px-4 py-3">{t.payment?.method}</td>

                        <td className="px-4 py-3 font-semibold text-green-600">Rp {fmt(t.totalAmount)}</td>

                    </tr>

                    ))}

                </tbody>

                </table>

            </div>

            </>

            )}

        </div>

        </AdminLayout>

    )

}
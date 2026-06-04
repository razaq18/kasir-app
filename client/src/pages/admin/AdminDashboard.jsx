import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout.jsx'
import { fetchReport } from '../../services/admin.service.js'

// helper format angka
const fmt = (n) => Number(n || 0).toLocaleString('id-ID')

export default function AdminDashboard() {
const [report, setReport] = useState(null)
const [loading, setLoading] = useState(true)

// tanggal hari ini (YYYY-MM-DD)
const today = new Date().toISOString().split('T')[0]

useEffect(() => {
    const loadData = async () => {
    try {
        const res = await fetchReport(today, today)
        setReport(res.data || res) // handle kalau API pakai .data
    } catch (err) {
        console.error('Fetch report error:', err)
    } finally {
        setLoading(false)
    }
    }

    loadData()
}, [])

return (
    <AdminLayout>
    <div className="p-6">
        <h1 className="text-2xl font-bold mb-2">🏠 Dashboard Admin</h1>
        <p className="text-gray-400 text-sm mb-6">Ringkasan hari ini</p>

        {loading ? (
        <div className="text-gray-400">Loading...</div>
        ) : report ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Pendapatan */}
            <div className="bg-white border rounded-xl p-5">
            <div className="text-xs text-gray-400 mb-1">
                Pendapatan Hari Ini
            </div>
            <div className="text-2xl font-bold text-green-600">
                Rp {fmt(report.summary?.totalRevenue)}
            </div>
            </div>

            {/* Transaksi */}
            <div className="bg-white border rounded-xl p-5">
            <div className="text-xs text-gray-400 mb-1">
                Transaksi Hari Ini
            </div>
            <div className="text-2xl font-bold text-blue-600">
                {report.summary?.totalTransaction || 0}
            </div>
            </div>

            {/* Menu Terlaris */}
            <div className="bg-white border rounded-xl p-5">
            <div className="text-xs text-gray-400 mb-1">
                Menu Terlaris Hari Ini
            </div>
            <div className="text-lg font-bold">
                {report.topMenus?.[0]?.name || '—'}
            </div>
            </div>

        </div>
        ) : (
        <div className="text-red-400">Gagal memuat data</div>
        )}
    </div>
    </AdminLayout>
)
}
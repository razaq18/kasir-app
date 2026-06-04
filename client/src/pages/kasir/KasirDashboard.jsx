import {useEffect, useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {useAuth} from '../../contexts/AuthContext.jsx'
import {fetchTables} from '../../services/order.service.js'

export default function KasirDashboard() {
    const [tables, setTables] = useState([])
    const [loading, setLoading] = useState(true)
    const {user,logout} = useAuth()
    const navigate = useNavigate()

    useEffect(() => {loadTables() }, [])
    const loadTables = async() => {
        try {
            const data = await fetchTables()
            setTables(data)
        } finally {setLoading(false)}
    }

    const handleSelectTable = (table) => {
        navigate(`/kasir/order/${table.id}`, {state: {tableNo: table.tableNo}})
    }

    if (loading) return <div className="flex h-screen items-center justify-center"> Loading...</div>

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
                <h1 className="font-bold text-lg">🍜 Kasir Rumah Makan</h1>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500">{user?.name}</span>
                    <button onClick={logout} className="text-sm text-red-500 hover:underline">Logout</button>
                </div>
            </header>
            <main className="p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold">Pilih Meja</h2>
                    <button onClick={loadTables} className="text-sm text-blue-500 hover:underline">↻ Refresh</button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">

                {tables.map(table => {
                    const isOccupied = table.orders?.length > 0
                    return (
                        <button key={table.id} onClick={() => handleSelectTable(table)}
                            className={`p-6 rounded-xl border-2 text-center transition-all 
                                ${isOccupied
                                    ? 'border-orange-400 bg-orange-50 hover:bg-orange-100'
                                    : 'border-gray-200 bg-white hover:border-blue-400 hover:bg-blue-50'
                                }`}>
                            <div className="text-3xl mb-2">{isOccupied ? '🔴' : '🟢'}</div>
                            <div className="font-bold text-lg">Meja {table.tableNo}</div>
                            <div className="text-xs mt-1 text-gray-500">
                                {isOccupied
                                    ? `Rp ${parseInt(table.orders[0].totalAmount).toLocaleString('id-ID')}`
                                    : 'Kosong'
                                }
                            </div>
                        </button>
                    )
                })}
                </div>
            </main>
        </div>
    )
}

import {useState, useEffect} from 'react'
import AdminLayout from '../../components/layout/AdminLayout.jsx'
import { fetchKasirList, createKasir, toggleKasir, resetPassword } from '../../services/admin.service.js'

export default function KasirPage() {
    const [list, setList] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [form, setForm] = useState({name: '', email: '', password: ''})
    const [msg, setMsg] = useState('')

    useEffect(() => {load()}, [])

    const load = async() => {
        try { setList(await fetchKasirList()) }
        finally {setLoading(false)}
    }

    const handleCreate = async(e) => {
        e.preventDefault()
        try {
            await createKasir({ ...form, role: 'KASIR'})
            setMsg('✓ Akun kasir berhasil dibuat')
            setForm({name: '', email:'', password:''})
            setShowForm(false)
            load()
        } catch (e) {console.error(e) 
            setMsg(e.response?.data?.message || 'Gagal membuat akun')}
    }

    const handleToggle = async (id) => {
        await toggleKasir(id); load()
    }

    const handleReset = async (id, name) => {
        const pw = prompt(`Reset password untuk ${name}. Masukkan password baru (min 6 karakter):`)
            if (!pw || pw.length < 6) return alert('Password minimal 6 karakter')
            try {
                await resetPassword(id, pw)
                setMsg(`✓ Password ${name} berhasil direset`)
        } catch { setMsg('Gagal reset password') }
    }
    return (
        <AdminLayout>
            <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold">👥 Kelola Kasir</h1>
                    <button onClick={() => setShowForm(!showForm)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
                        + Tambah Kasir
                    </button>
                </div>
                {msg && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">{msg}</div>}
                {showForm && (
                <form onSubmit={handleCreate} className="bg-white border rounded-xl p-5 mb-6 grid grid-cols-3 gap-4">
                    <input placeholder="Nama" required value={form.name}
                        onChange={e => setForm(f => ({...f, name: e.target.value}))}
                        className="border rounded-lg px-3 py-2 text-sm" />
                    <input placeholder="Email" type="email" required value={form.email}
                        onChange={e => setForm(f => ({...f, email: e.target.value}))}
                        className="border rounded-lg px-3 py-2 text-sm" />
                    <input placeholder="Password" type="password" required value={form.password}
                        onChange={e => setForm(f => ({...f, password: e.target.value}))}
                        className="border rounded-lg px-3 py-2 text-sm" />
                    <button type="submit" className="col-span-3 bg-blue-600 text-white py-2 rounded-lg text-sm">
                    Simpan Akun Kasir
                    </button>
                </form>
                )}

                <div className="bg-white rounded-xl border overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="text-left px-4 py-3 font-medium text-gray-500">Nama</th>
                                <th className="text-left px-4 py-3 font-medium text-gray-500">Email</th>
                                <th className="text-center px-4 py-3 font-medium text-gray-500">Status</th>
                                <th className="text-center px-4 py-3 font-medium text-gray-500">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={4} className="text-center py-8 text-gray-400">Loading...</td></tr>
                            ) : list.length === 0 ? (
                                <tr><td colSpan={4} className="text-center py-8 text-gray-400">Belum ada kasir</td></tr>
                            ) : list.map(k => (
                                <tr key={k.id} className="border-t hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium">{k.name}</td>
                                    <td className="px-4 py-3 text-gray-500">{k.email}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${k.isActive?'bg-green-100 text-green-700':'bg-red-100 text-red-600'}`}>
                                        {k.isActive ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3 text-center flex justify-center gap-2">
                                        <button onClick={() => handleToggle(k.id)}
                                            className={`text-xs px-3 py-1 rounded-lg border ${k.isActive?'border-red-300 text-red-600 hover:bg-red-50':'border-green-300 text-green-600 hover:bg-green-50'}`}>
                                            {k.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                        </button>
                                        <button onClick={() => handleReset(k.id, k.name)}
                                            className="text-xs px-3 py-1 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">
                                            Reset PW
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    )
}

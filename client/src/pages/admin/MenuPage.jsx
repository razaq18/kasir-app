import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout.jsx'
import { fetchAllMenus, createMenu, updateMenu, toggleMenuActive } from '../../services/admin.service.js'

const EMPTY = { name: '', price: '', category: '' }
export default function MenuPage() {
    const [menus, setMenus]     = useState([])
    const [form, setForm]       = useState(EMPTY)
    const [editId, setEditId]   = useState(null)  // null = tambah baru, string = edit
    const [showForm, setShowForm] = useState(false)
    const [msg, setMsg]         = useState('')
    useEffect(() => { load() }, [])
    const load = async () => setMenus(await fetchAllMenus())

    const openEdit = (menu) => {
        setEditId(menu.id)
        setForm({ name: menu.name, price: menu.price, category: menu.category })
        setShowForm(true)
    }
    const openAdd = () => { setEditId(null); setForm(EMPTY); setShowForm(true) }


    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editId) { await updateMenu(editId, form); setMsg('✓ Menu diperbarui') }
            else        { await createMenu(form);         setMsg('✓ Menu ditambahkan') }
            setShowForm(false); load()
        } catch (e) { setMsg(e.response?.data?.message || 'Gagal') }
    }
        const handleToggle = async (menu) => {

        await toggleMenuActive(menu.id, !menu.isAvailable); load()

    }
    return (

        <AdminLayout>
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">🍜 Kelola Menu</h1>
                <button onClick={openAdd} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">+ Tambah Menu</button>
            </div>
            {msg && <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">{msg}</div>}
            {showForm && (
                <form onSubmit={handleSubmit} className="bg-white border rounded-xl p-5 mb-6 grid grid-cols-3 gap-4">
                    <input placeholder="Nama menu" required value={form.name}
                        onChange={e => setForm(f=>({...f,name:e.target.value}))}
                        className="border rounded-lg px-3 py-2 text-sm"/>
                    <input placeholder="Harga (contoh: 15000)" type="number" required value={form.price}
                        onChange={e => setForm(f=>({...f,price:e.target.value}))}
                        className="border rounded-lg px-3 py-2 text-sm"/>
                    <input placeholder="Kategori (Makanan/Minuman/Lainnya)" required value={form.category}
                        onChange={e => setForm(f=>({...f,category:e.target.value}))}
                        className="border rounded-lg px-3 py-2 text-sm"/>
                    <div className="col-span-3 flex gap-2">
                        <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm">{editId?'Simpan Perubahan':'Tambah Menu'}</button>
                        <button type="button" onClick={() => setShowForm(false)} className="px-4 border rounded-lg text-sm">Batal</button>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {menus.map(m => (
                    <div key={m.id} className={`bg-white border rounded-xl p-4 ${!m.isAvailable?'opacity-50':''}`}>
                        <div className="text-xs text-gray-400 mb-1">{m.category}</div>
                        <div className="font-semibold text-sm mb-1">{m.name}</div>
                        <div className="text-blue-600 font-bold text-sm mb-3">Rp {parseInt(m.price).toLocaleString('id-ID')}</div>
                        <div className="flex gap-1">
                            <button onClick={() => openEdit(m)} className="flex-1 text-xs py-1 border rounded-lg hover:bg-gray-50">Edit</button>
                            <button onClick={() => handleToggle(m)}
                            className={`flex-1 text-xs py-1 border rounded-lg ${m.isAvailable?'text-red-500 border-red-200':'text-green-600 border-green-200'}`}>
                            {m.isAvailable?'Nonaktifkan':'Aktifkan'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
        </AdminLayout>
    )
}
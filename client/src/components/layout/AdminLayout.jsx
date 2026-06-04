import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const navItems = [
    { to: '/admin',         label: 'Dashboard', icon: '🏠', end: true },
    { to: '/admin/kasir',   label: 'Kasir',     icon: '👥' },
    { to: '/admin/menu',    label: 'Menu',      icon: '🍜' },
    { to: '/admin/reports', label: 'Laporan',   icon: '📊' },
]

export default function AdminLayout({ children }) {
    const {user, logout} = useAuth()
    const navigate = useNavigate()
    const handleLogout = () => { logout(); navigate('/login') }

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/*SIDEBAR*/}
            <aside className="w-56 bg-gray-900 text-white flex flex-col flex-shrink-0">
                <div className="p-5 border-b border-gray-700">
                    <div className="text-lg font-bold">🍜 Kasir App</div>
                    <div className="text-xs text-gray-400 mt-1">Admin Panel</div>
                </div>
                <nav className="flex-1 p-3 flex flex-col gap-1">
                    {navItems.map(item => (
                        <NavLink key={item.to} to={item.to} end={item.end}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all
                                ${isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`
                            }>
                            <span>{item.icon}</span> {item.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="p-4 border-t border-gray-700">
                    <div className="text-xs text-gray-400 mb-2">{user?.name}</div>
                    <button onClick={handleLogout}
                        className="text-xs text-red-400 hover:text-red-300">Logout</button>
                </div>
            </aside>
            {/* MAIN CONTENT */}
            <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
    )
}
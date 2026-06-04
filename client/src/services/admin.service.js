import api from './api.js'

// ── Kasir ──

export const fetchKasirList    = async ()         => (await api.get('/admin/kasir')).data
export const createKasir       = async (data)     => (await api.post('/admin/kasir', data)).data
export const toggleKasir       = async (id)       => (await api.put(`/admin/kasir/${id}/toggle`)).data
export const resetPassword     = async (id, pw)   => (await api.put(`/admin/kasir/${id}/reset-password`, { newPassword: pw })).data

// ── Menu ──

export const fetchAllMenus     = async ()         => (await api.get('/admin/menus')).data
export const createMenu        = async (data)     => (await api.post('/admin/menus', data)).data
export const updateMenu        = async (id, data) => (await api.put(`/admin/menus/${id}`, data)).data
export const toggleMenuActive  = async (id, val)  => (await api.put(`/admin/menus/${id}`, { isAvailable: val })).data

// ── Laporan ──

export const fetchReport       = async (start, end) => {
    const params = new URLSearchParams()
    if (start) params.append('startDate', start)
    if (end)   params.append('endDate', end)
    return (await api.get(`/admin/reports?${params}`)).data
}
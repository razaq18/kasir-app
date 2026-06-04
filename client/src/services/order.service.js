import api from './api.js'

export const fetchTables = async () => (await api.get('/tables')).data
export const fetchMenus = async () => (await api.get('/menus')).data
export const fetchOrderByTable = async (tableId) => (await api.get(`/orders/table/${tableId}`)).data
export const addToOrder       = async (data)     => (await api.post('/orders', data)).data
export const payOrder         = async (orderId, data) => (await api.post(`/orders/${orderId}/pay`, data)).data


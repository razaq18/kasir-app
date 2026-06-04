import api from './api.js'

export const loginUser = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password })
  return data
}

export const registerKasir = async (userData) => {
  const { data } = await api.post('/auth/register', userData)
  return data
}
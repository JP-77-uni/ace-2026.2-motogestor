import axios from 'axios'
import { clearSession, getToken, setNotice } from '../utils/auth'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api',
  timeout: 10000
})

api.interceptors.request.use(config => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      clearSession()
      setNotice('Sua sessão terminou. Entre de novo para continuar.')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

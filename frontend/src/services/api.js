import axios from 'axios'


export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'


const api = axios.create({
    baseURL: API_BASE,
})


export function setAuthToken(token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
}


export function clearAuthToken() {
    delete api.defaults.headers.common['Authorization']
}


export default api
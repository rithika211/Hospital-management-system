import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api, { setAuthToken, clearAuthToken } from '../services/api'


const AuthContext = createContext(null)


export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(() => localStorage.getItem('token') || null)
    const [loading, setLoading] = useState(!!token)
    const [authError, setAuthError] = useState(null)


    useEffect(() => {
        if (!token) return
        setAuthToken(token)
        api.get('/profile/me')
            .then(({ data }) => setUser(data))
            .catch((err) => {
                console.error('Auth check failed:', err?.response?.data || err.message)
                setAuthError(err?.response?.data?.detail || 'Session expired')
                logout()
            })
            .finally(() => setLoading(false))
    }, [token])


    const login = async (username, password) => {
        const { data } = await api.post('/auth/login', { username, password })
        const t = data.access_token
        localStorage.setItem('token', t)
        setToken(t)
        setAuthToken(t)
        const me = await api.get('/profile/me')
        setUser(me.data)
        console.log('Logged in user:', me.data)   // 👈 check the role here
    }


    const register = async (payload) => {
        await api.post('/auth/register', payload)
    }


    const logout = () => {
        localStorage.removeItem('token')
        setUser(null)
        setToken(null)
        clearAuthToken()
    }


    const value = useMemo(() => ({ user, token, login, logout, register, loading ,authError}), [user, token, loading, authError])
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}


export function useAuth() {
    return useContext(AuthContext)
}
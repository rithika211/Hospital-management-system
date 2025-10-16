import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'


export default function Login() {
    const navigate = useNavigate()
    const { login } = useAuth()
    const [form, setForm] = useState({ username: '', password: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)


    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })


    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            await login(form.username, form.password)
            navigate('/dashboard')
        } catch (err) {
            setError(err?.response?.data?.detail || 'Login failed')
        } finally {
            setLoading(false)
        }
    }


return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-lg w-full max-w-sm">
            <h1 className="text-2xl font-bold mb-4 text-center">Login</h1>
            {error && <p className="text-red-500 text-center mb-2">{error}</p>}
            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Username</label>
                <input
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring focus:outline-none"
                />
            </div>
            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring focus:outline-none"
                />
            </div>
            <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
            >
                {loading ? 'Logging in...' : 'Login'}
            </button>
            <p className="text-sm mt-4 text-center">
                Don't have an account? <Link to="/register" className="text-blue-600">Register</Link>
            </p>
        </form>
    </div>
    )
}
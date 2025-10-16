import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
    const navigate = useNavigate()
    const { register } = useAuth()
    const [form, setForm] = useState({ username: '', email: '', password: '', role: 'patient' })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')
        setLoading(true)
        try {
            await register(form)
            setSuccess('Registered successfully. Please login.')
            setTimeout(() => navigate('/login'), 1000)
        } 
        catch (err) {
            setError(err?.response?.data?.detail || 'Registration failed')
        } 
        finally {
            setLoading(false)
        }
    }


    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-lg w-full max-w-sm">
                <h1 className="text-2xl font-bold mb-4 text-center">Register</h1>
                {error && <p className="text-red-500 text-center mb-2">{error}</p>}
                {success && <p className="text-green-500 text-center mb-2">{success}</p>}
                <div className="mb-3">
                    <label className="block text-sm font-medium mb-1">Username</label>
                    <input name="username" value={form.username} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div className="mb-3">
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input type="email" name="email" value={form.email} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div className="mb-3">
                    <label className="block text-sm font-medium mb-1">Password</label>
                    <input type="password" name="password" value={form.password} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div className="mb-3">
                    <label className="block text-sm font-medium mb-1">Role</label>
                    <select name="role" value={form.role} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg">
                        <option value="admin">Admin</option>
                        <option value="doctor">Doctor</option>
                        <option value="patient">Patient</option>
                    </select>
                </div>
                <button type="submit" disabled={loading} className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                    {loading ? 'Registering...' : 'Register'}
                </button>
                <p className="text-sm mt-4 text-center">
                    Already have an account? <Link to="/login" className="text-blue-600">Login</Link>
                </p>
            </form>
        </div>
    )
}
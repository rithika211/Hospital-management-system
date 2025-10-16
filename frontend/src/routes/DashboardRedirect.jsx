import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function DashboardRedirect() {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />

  // ✅ Redirect based on role
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  if (user.role === 'doctor') return <Navigate to="/doctor" replace />
  if (user.role === 'patient') return <Navigate to="/patient" replace />

  // fallback
  return <Navigate to="/login" replace />
}
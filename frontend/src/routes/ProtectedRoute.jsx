import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children, allowed }) {
  const { token, user, loading } = useAuth()

  if (loading) return <div className="text-center mt-10 text-lg">Loading...</div>

  if (!token || !user) return <Navigate to="/login" replace />

  // Optional: restrict by role
  if (allowed && !allowed.includes(user.role)) {
    return <Navigate to="/login" replace />
  }

  return children
}

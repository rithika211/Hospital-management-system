import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function AddDoctor() {
  const navigate = useNavigate()
  const [newDoctor, setNewDoctor] = useState({
    username: '',
    email: '',
    password: '',
    doctor_name: '',
    specialization: '',
    experience: '',
    department_id: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
  e.preventDefault()
  setLoading(true)
  try {
    const payload = { ...newDoctor }
    if (!payload.department_id || payload.department_id.trim() === '') {
      delete payload.department_id
    }

    payload.experience = String(payload.experience)

    const { data } = await api.post('/admin/doctor', payload)
    console.log('Doctor API response:', data)   // 👈 check structure
    alert(`✅ Doctor created successfully!`)
    navigate('/admin')
  } catch (err) {
    console.error('Error adding doctor', err)
    alert(JSON.stringify(err.response?.data, null, 2)) // 👈 shows the actual backend error
  } finally {
    setLoading(false)
  }
}

  const handleChange = (e) => {
    const { name, value } = e.target
    setNewDoctor((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center">
      <div className="bg-white p-8 rounded-lg shadow max-w-md w-full">
        <h2 className="text-2xl font-bold mb-4">Add a New Doctor</h2>
        <form onSubmit={handleSubmit} className="grid gap-3">

          <input name="username" type="text" placeholder="Username"
            className="border px-3 py-2 rounded"
            value={newDoctor.username} onChange={handleChange} required />

          <input name="email" type="email" placeholder="Email"
            className="border px-3 py-2 rounded"
            value={newDoctor.email} onChange={handleChange} required />

          <input name="password" type="password" placeholder="Password"
            className="border px-3 py-2 rounded"
            value={newDoctor.password} onChange={handleChange} required />

          <input name="doctor_name" type="text" placeholder="Full Name"
            className="border px-3 py-2 rounded"
            value={newDoctor.doctor_name} onChange={handleChange} required />

          <input name="specialization" type="text" placeholder="Specialization"
            className="border px-3 py-2 rounded"
            value={newDoctor.specialization} onChange={handleChange} required />

          <input name="experience" type="number" placeholder="Experience (years)"
            className="border px-3 py-2 rounded"
            value={newDoctor.experience} onChange={handleChange} required />

          {/* Department is optional — dropdown if you have departments */}
          <input name="department_id" type="text" placeholder="Department ID (optional)"
            className="border px-3 py-2 rounded"
            value={newDoctor.department_id} onChange={handleChange} />

          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="bg-gray-400 text-white px-3 py-2 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-green-600 text-white px-3 py-2 rounded"
            >
              {loading ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
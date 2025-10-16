import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function PatientDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [departments, setDepartments] = useState([])
  const [appointments, setAppointments] = useState([])
  const [patientId, setPatientId] = useState(null)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [profileForm, setProfileForm] = useState({
    patient_name: '',
    age: '',
    gender: ''
  })

  useEffect(() => {
    if (!user?.id) return
    fetchPatientId()
  }, [user?.id])

  const fetchPatientId = async () => {
    try {
      const res = await api.get(`/patients/by-user/${user.id}`)
      setPatientId(res.data.patient_id)
    } catch (err) {
      console.error('Failed to get patient_id', err)
    }
  }

  useEffect(() => {
    if (patientId) {
      fetchDepartments()
      fetchProfile()
      fetchAppointments()
    }
  }, [patientId])

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments')
      setDepartments(res.data)
    } catch (err) {
      console.error('Error fetching departments:', err)
    }
  }
  const fetchProfile = async () => {
    try {
      const res = await api.get(`/patients/${patientId}`)
      setProfileForm({
        patient_name: res.data.patient_name,
        age: res.data.age,
        gender: res.data.gender
      })
    } catch (err) {
      console.error('Error fetching profile:', err)
    }
  }
  const fetchAppointments = async () => {
    try {
      const res = await api.get(`/appointments/patient/${patientId}`)
      setAppointments(res.data)
    } catch (err) {
      console.error('Error fetching appointments:', err)
    }
  }
  const handleCancel = async (appointmentId) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return
    try {
      await api.put(`/patients/appointments/${appointmentId}/cancel`)
      fetchAppointments()
    } catch (err) {
      console.error('Error cancelling appointment:', err)
    }
  }
  const handleProfileChange = (e) => {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value })
  }
  const handleProfileSave = async () => {
    try {
      await api.put(`/patients/${patientId}`, profileForm)
      alert('✅ Profile updated successfully')
      setShowProfileModal(false)
      fetchProfile()
    } catch (err) {
      console.error('Error updating profile', err)
    }
  }
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Welcome {profileForm.patient_name || user?.username}</h1>
        <div className="flex gap-2">
          <button onClick={() => setShowProfileModal(true)} className="text-blue-500">Edit Profile</button>
          <button onClick={() => navigate('/patient/history')} className="text-blue-500">History</button>
          <button onClick={logout} className="text-red-500">Logout</button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-4">
        {/* Departments Section */}
        <section className="bg-white rounded shadow p-4 mb-6">
          <h2 className="text-xl font-semibold mb-3">Departments</h2>
          {departments.map((dept) => (
            <div key={dept.id} className="flex justify-between items-center border rounded p-2 mb-2">
              <span>{dept.name}</span>
              <button
                onClick={() => navigate(`/departments/${dept.id}`)}
                className="bg-blue-500 text-white px-3 py-1 rounded"
              >
                View Details
              </button>
            </div>
          ))}
        </section>

        
      </div>

      {/* Edit Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Edit Profile</h2>

            <label className="block mb-2">Full Name</label>
            <input
              name="patient_name"
              value={profileForm.patient_name}
              onChange={handleProfileChange}
              className="border rounded px-2 py-1 w-full mb-3"
            />

            <label className="block mb-2">Age</label>
            <input
              name="age"
              type="number"
              value={profileForm.age}
              onChange={handleProfileChange}
              className="border rounded px-2 py-1 w-full mb-3"
            />

            <label className="block mb-2">Gender</label>
            <input
              name="gender"
              value={profileForm.gender}
              onChange={handleProfileChange}
              className="border rounded px-2 py-1 w-full mb-4"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowProfileModal(false)}
                className="bg-gray-400 text-white px-4 py-1 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleProfileSave}
                className="bg-green-600 text-white px-4 py-1 rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
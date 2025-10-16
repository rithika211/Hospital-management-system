import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function DoctorDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctorId, setDoctorId] = useState(null)
  const [loadingDoctor, setLoadingDoctor] = useState(true)

  // Profile modal state
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [profileForm, setProfileForm] = useState({
    doctor_name: '',
    specialization: '',
    experience: '',
    department_id: ''
  })

  // STEP 1: Resolve doctorId
  useEffect(() => {
    if (!user?.id) return
    ;(async () => {
      try {
        const { data } = await api.get(`/doctors/by-user/${user.id}`)
        setDoctorId(data.doctor_id)
        setProfileForm({
          doctor_name: data.doctor_name || '',
          specialization: data.specialization || '',
          experience: data.experience || '',
          department_id: data.department_id || ''
        })
      } catch (err) {
        console.error('Failed to get doctorId', err)
      } finally {
        setLoadingDoctor(false)
      }
    })()
  }, [user?.id])

  // STEP 2: Fetch data after doctorId is set
  useEffect(() => {
    if (doctorId) {
      console.log("✅ doctorId in dashboard:", doctorId);
      fetchAppointments()
      fetchPatients()
    }
  }, [doctorId])

  const fetchAppointments = async () => {
    try {
      const res = await api.get(`/doctors/${doctorId}/appointments`)
      console.log("Appointments:", res.data)
      setAppointments(res.data)
    } catch (err) {
      console.error('Error fetching appointments:', err)
    }
  }

  const fetchPatients = async () => {
    try {
      const res = await api.get(`/doctors/${doctorId}/patients`)
      setPatients(res.data)
    } catch (err) {
      console.error('Error fetching patients:', err)
    }
  }

  const handleMarkComplete = async (appointmentId) => {
    try {
      await api.put(`/doctors/appointments/${appointmentId}/complete`)
      alert("✅ Appointment marked as complete");
      fetchAppointments();
      fetchPatients(); 
    } catch (err) {
      console.error('Error marking appointment complete:', err)
      alert("❌ Failed to mark appointment complete");
    }
  }

  const handleCancel = async (appointmentId) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return
    try {
      await api.put(`/doctors/appointments/${appointmentId}/cancel`)
      fetchAppointments()
    } catch (err) {
      console.error('Error cancelling appointment:', err)
    }
  }

  //  Edit Profile Handlers
  const handleProfileChange = (e) => {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value })
  }

  const handleProfileSave = async () => {
  try {
    if (doctorId) {
      // 🔹 Update existing doctor
      await api.put(`/doctors/${doctorId}`, {
        doctor_name: profileForm.doctor_name,
        specialization: profileForm.specialization,
        experience: profileForm.experience,
        department_id: Number(profileForm.department_id)
      });
      alert('✅ Profile updated successfully');
    } else {
      // 🆕 Create new doctor
      const res = await api.post(`/doctors?user_id=${user.id}`, {
        doctor_name: profileForm.doctor_name,
        specialization: profileForm.specialization,
        experience: profileForm.experience,
        department_id: Number(profileForm.department_id)
      });
      setDoctorId(res.data.id);
      alert('✅ Profile created successfully');
    }

    setShowProfileModal(false);
  } catch (err) {
    console.error('Error updating/creating profile', err);
    alert('❌ Failed to save profile');
  }
};


  if (loadingDoctor) return null

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Welcome Dr. {profileForm.doctor_name || user?.username}</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowProfileModal(true)}
            className="bg-yellow-500 text-white px-3 py-1 rounded"
          >
            Edit Profile
          </button>
          <button
            onClick={logout}
            className="bg-red-500 text-white px-3 py-1 rounded"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4">
        <section className="bg-white rounded-lg shadow p-4 mb-6">
          <h2 className="text-xl font-semibold mb-2">Upcoming Appointments</h2>
          <table className="w-full border">
            <thead className="bg-gray-50">
              <tr>
                <th className="border px-2 py-1">#</th>
                <th className="border px-2 py-1">Patient Name</th>
                <th className="border px-2 py-1">Patient History</th>
                <th className="border px-2 py-1">Actions</th>
              </tr>
            </thead>
            <tbody>
            {appointments
            .filter(a => a.status !== "completed")   // ⬅ Hides completed ones
            .map((a, idx) => (
                <tr key={a.id}>
                <td className="border px-2 py-1">{idx + 1}</td>
                <td className="border px-2 py-1">{a.patient_name}</td>
                <td className="border px-2 py-1">
                    <button
                    onClick={() => navigate(`/doctor/patient/${a.patient_id}/history/update`)}
                    className="bg-blue-500 text-white px-2 py-1 rounded"
                    >
                    Update
                    </button>
                </td>
                <td className="border px-2 py-1 flex gap-2">
                    <button
                    onClick={() => handleMarkComplete(a.id)}
                    className="bg-green-500 text-white px-2 py-1 rounded"
                    >
                    Mark as Complete
                    </button>
                    <button
                    onClick={() => handleCancel(a.id)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                    >
                    Cancel
                    </button>
                </td>
                </tr>
            ))}
            
            </tbody>
            
          </table>
        </section>

        <section className="bg-white rounded-lg shadow p-4 mb-6">
          <h2 className="text-xl font-semibold mb-2">Assigned Patients</h2>
          <div className="flex flex-col gap-2">
            {patients.map((p) => (
              <div
                key={p.id}
                className="flex justify-between items-center border p-2 rounded"
              >
                <span>{p.patient_name}</span>
                <button
                  onClick={() => navigate(`/doctor/patient/${p.id}/history`)}
                  className="bg-blue-500 text-white px-3 py-1 rounded"
                >
                  View
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="text-right">
          <button
            onClick={() => navigate('/doctor/availability')}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Provide Availability
          </button>
        </div>
      </div>
      {/* ===== PROFILE MODAL ===== */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Edit Profile</h2>

            <label className="block mb-2">Full Name</label>
            <input
              name="doctor_name"
              value={profileForm.doctor_name}
              onChange={handleProfileChange}
              className="border rounded px-2 py-1 w-full mb-3"
            />

            <label className="block mb-2">Specialization</label>
            <input
              name="specialization"
              value={profileForm.specialization}
              onChange={handleProfileChange}
              className="border rounded px-2 py-1 w-full mb-3"
            />

            <label className="block mb-2">Experience</label>
            <input
              name="experience"
              value={profileForm.experience}
              onChange={handleProfileChange}
              className="border rounded px-2 py-1 w-full mb-3"
            />

            <label className="block mb-2">Department ID</label>
            <input
              name="department_id"
              value={profileForm.department_id}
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

import { useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function AdminDashboard() {
    const { user, logout } = useAuth()
    const [doctors, setDoctors] = useState([])
    const [patients, setPatients] = useState([])
    const [appointments, setAppointments] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const navigate = useNavigate()
    const [editingDoctor, setEditingDoctor] = useState(null)
    const [editForm, setEditForm] = useState({
        specialization: '',
        experience: '',
        department_id: ''
    })
    const [editingPatient, setEditingPatient] = useState(null);
    const [editPatientForm, setEditPatientForm] = useState({
        age: '',
        gender: ''
    });


    useEffect(() => {
        fetchData()
    }, [])


    const fetchData = async () => {
        try {
            const [d, p, a] = await Promise.all([
                api.get('/admin/doctors'),
                api.get('/admin/patients'),
                api.get('/admin/appointments')
            ])
            setDoctors(d.data)
            setPatients(p.data)
            setAppointments(a.data)
        } catch (err) {
            console.error('Error loading admin data', err)
        }
    }

    const handleDeleteDoctor = async (id) => {
        if (!confirm('Delete this doctor?')) return
        await api.delete(`/admin/doctor/${id}`)
        fetchData()
    } 
    const handleBlacklistDoctor = async (id) => {
        try {
            const res = await api.put(`/admin/doctor/${id}/blacklist`)
            alert(res.data.message || "Doctor blacklisted successfully")
            fetchData()
        } catch (err) {
            console.error("Blacklist error:", err)
            alert(err.response?.data?.detail || "Failed to blacklist doctor")
        }
    }
  
    const handleDeletePatient = async (id) => {
        if (!confirm('Delete this patient?')) return
        await api.delete(`/admin/patient/${id}`)
        fetchData()
    }

    const handleBlacklistPatient = async (id) => {
        try {
            const res = await api.put(`/admin/patient/${id}/blacklist`);
            alert(res.data.message || "Patient blacklisted successfully");
            fetchData();
        } catch (err) {
            console.error("Blacklist error:", err);
            alert(err.response?.data?.detail || "Failed to blacklist patient");
        }
    };

    const filteredDoctors = doctors.filter(d =>
        d.doctor_name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const filteredPatients = patients.filter(p =>
        p.patient_name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    return (
        <div className="min-h-screen bg-gray-100">
            <header className="bg-white shadow p-4 flex justify-between items-center">
                <h1 className="text-2xl font-bold">Welcome, {user?.username}</h1>
                <div className="flex gap-2">
                    <input
                        type="text"
                        placeholder="doctor, patient, department..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="border px-3 py-1 rounded-lg"
                    />
                    <button onClick={()=> console.log('Search:', searchTerm)} className="bg-blue-600 text-white px-4 py-1 rounded-lg">Search</button>
                    <button
                        onClick={() => {
                        logout()
                        navigate('/login')   // 👈 Redirect to login page after logout
                        }}
                        className="bg-red-500 text-white px-3 py-1 rounded-md text-sm"
                    >
                        Logout
                    </button>
                </div>
            </header>
            <div className="max-w-6xl mx-auto p-4">
                {/* Registered Doctors */}
                <section className="bg-white rounded-lg shadow p-4 mb-6">
                    <div className="flex justify-between items-center mb-2">
                        <h2 className="text-xl font-semibold">Registered Doctors</h2>
                        <button
                            onClick={() => navigate('/admin/add-doctor')}
                            className="bg-green-600 text-white px-3 py-1 rounded-lg"
                        >
                        Create
                        </button>
                    </div>
                    <table className="w-full border">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="border px-2 py-1">Name</th>
                                <th className="border px-2 py-1">Specialization</th>
                                <th className="border px-2 py-1">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDoctors.map((d) => (
                                <tr 
                                    key={d.id}
                                    className={d.user.is_blacklisted ? "opacity-50 bg-gray-200" : ""}
                                >
                                    <td className="border px-2 py-1">{d.doctor_name}</td>
                                    <td className="border px-2 py-1">{d.specialization}</td>
                                    <td className="border px-2 py-1 flex gap-2">
                                        {!d.user.is_blacklisted ? (
                                            <>
                                                <button
                                                    onClick={() => {
                                                        setEditingDoctor(d)
                                                        setEditForm({
                                                            specialization: d.specialization || '',
                                                            experience: d.experience || '',
                                                            department_id: d.department?.id || ''
                                                        })
                                                    }}
                                                    className="bg-yellow-400 px-2 py-1 rounded"
                                                >
                                                Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteDoctor(d.id)}
                                                    className="bg-red-500 text-white px-2 py-1 rounded"
                                                >
                                                    Delete
                                                </button>
                                                <button
                                                    onClick={() => handleBlacklistDoctor(d.id)}
                                                    className="bg-gray-600 text-white px-2 py-1 rounded"
                                                >
                                                    Blacklist
                                                </button>
                                            </>
                                        ) : (
                                            <span className="text-red-600 font-semibold">Blacklisted</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                </section>
                {/* Registered Patients */}
                <section className="bg-white rounded-lg shadow p-4 mb-6">
                    <h2 className="text-xl font-semibold mb-2">Registered Patients</h2>
                    <table className="w-full border">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="border px-2 py-1">Name</th>
                                <th className="border px-2 py-1">Age</th>
                                <th className="border px-2 py-1">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPatients.map((p) => (
                                <tr
                                    key={p.id}
                                    className={p.user.is_blacklisted ? "opacity-50 bg-gray-200" : ""}
                                >
                                    <td className="border px-2 py-1">{p.patient_name}</td>
                                    <td className="border px-2 py-1">{p.age}</td>
                                    <td className="border px-2 py-1 flex gap-2">
                                        {!p.user.is_blacklisted && (
                                            <>
                                                <button
                                                    onClick={() => {
                                                        setEditingPatient(p);
                                                        setEditPatientForm({
                                                            age: p.age || '',
                                                            gender: p.gender || ''
                                                        });
                                                    }}
                                                    className="bg-yellow-400 px-2 py-1 rounded"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeletePatient(p.id)}
                                                    className="bg-red-500 text-white px-2 py-1 rounded"
                                                >
                                                    Delete
                                                </button>
                                                <button
                                                    onClick={() => handleBlacklistPatient(p.id)}
                                                    className="bg-gray-600 text-white px-2 py-1 rounded"
                                                >
                                                    Blacklist
                                                </button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                </section>
              
                {editingDoctor && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
                        <div className="bg-white p-6 rounded shadow w-96">
                            <h3 className="text-xl font-bold mb-4">
                                Edit Doctor - {editingDoctor.doctor_name}
                            </h3>
                            <form
                                onSubmit={async (e) => {
                                    e.preventDefault()
                                    try {
                                        await api.put(`/admin/doctor/${editingDoctor.id}`, editForm)
                                        alert('Doctor updated successfully ✅')
                                        setEditingDoctor(null)
                                        fetchData()   // refresh doctors list
                                    } catch (err) {
                                        console.error('Error updating doctor', err)
                                        alert('Failed to update doctor')
                                    }
                                }}
                                className="grid gap-3"
                            >
                                <input
                                    type="text"
                                    value={editForm.specialization}
                                    onChange={(e) => setEditForm({ ...editForm, specialization: e.target.value })}
                                    placeholder="Specialization"
                                    className="border px-3 py-2 rounded"
                                />
                                <input
                                    type="text"
                                    value={editForm.experience}
                                    onChange={(e) => setEditForm({ ...editForm, experience: e.target.value })}
                                    placeholder="Experience"
                                    className="border px-3 py-2 rounded"
                                />
                                <input
                                    type="text"
                                    value={editForm.department_id}
                                    onChange={(e) => setEditForm({ ...editForm, department_id: e.target.value })}
                                    placeholder="Department ID"
                                    className="border px-3 py-2 rounded"
                                />
                                <div className="flex justify-between mt-4">
                                    <button
                                        type="button"
                                        onClick={() => setEditingDoctor(null)}
                                        className="bg-gray-400 text-white px-3 py-2 rounded"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-green-600 text-white px-3 py-2 rounded"
                                    >
                                    Save
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
                {editingPatient && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
                        <div className="bg-white p-6 rounded shadow w-96">
                        <h3 className="text-xl font-bold mb-4">
                            Edit Patient - {editingPatient.patient_name}
                        </h3>
                        <form
                            onSubmit={async (e) => {
                            e.preventDefault();
                            try {
                                await api.put(`/admin/patient/${editingPatient.id}`, editPatientForm);
                                alert('Patient updated successfully ✅');
                                setEditingPatient(null);
                                fetchData();
                            } catch (err) {
                                console.error('Error updating patient', err);
                                alert('Failed to update patient');
                            }
                            }}
                            className="grid gap-3"
                        >
                            <input
                            type="number"
                            value={editPatientForm.age}
                            onChange={(e) => setEditPatientForm({ ...editPatientForm, age: e.target.value })}
                            placeholder="Age"
                            className="border px-3 py-2 rounded"
                            />
                            <input
                            type="text"
                            value={editPatientForm.gender}
                            onChange={(e) => setEditPatientForm({ ...editPatientForm, gender: e.target.value })}
                            placeholder="Gender"
                            className="border px-3 py-2 rounded"
                            />
                            <div className="flex justify-between mt-4">
                            <button
                                type="button"
                                onClick={() => setEditingPatient(null)}
                                className="bg-gray-400 text-white px-3 py-2 rounded"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="bg-green-600 text-white px-3 py-2 rounded"
                            >
                                Save
                            </button>
                            </div>
                        </form>
                        </div>
                    </div>
                    )}

            </div>
        </div>
    )
}
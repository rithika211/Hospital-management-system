import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function DepartmentDetails() {
  const { departmentId } = useParams();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [department, setDepartment] = useState(null);
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    fetchDepartment();
    fetchDoctors();
  }, [departmentId]);

  const fetchDepartment = async () => {
    try {
      const res = await api.get(`/patients/departments`);
      const dept = res.data.find((d) => d.id === Number(departmentId));
      setDepartment(dept);
    } catch (err) {
      console.error("Failed to fetch department", err);
    }
  };
  const fetchDoctors = async () => {
    try {
      const res = await api.get(`/patients/doctors?department_id=${departmentId}`);
      setDoctors(res.data);
    } catch (err) {
      console.error("Failed to fetch doctors", err);
    }
  };
  const handleCheckAvailability = (doctorId) => {
    navigate(`/doctors/${doctorId}/availability`);
  };
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          Welcome to Department of {department?.name}
        </h1>
        <div className="flex gap-4">
          <button
            onClick={logout}
            className="bg-red-500 text-white px-3 py-1 rounded"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 bg-white shadow rounded-lg mt-6">
        <h2 className="text-xl font-semibold mb-4">Doctors' List</h2>
        {doctors.length === 0 ? (
          <p className="text-gray-500">No doctors available in this department.</p>
        ) : (
          <div className="space-y-3">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                className="flex justify-between items-center border p-3 rounded"
              >
                <span className="font-medium">{doc.doctor_name}</span>
                <button
                  onClick={() => handleCheckAvailability(doc.id)}
                  className="bg-blue-500 text-white px-3 py-1 rounded"
                >
                  Check Availability
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );



}

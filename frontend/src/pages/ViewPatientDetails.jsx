import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function ViewPatientDetails() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();            // ✅ get logged-in user

  const [patient, setPatient] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    // need both patientId and user?.id for the two lookups
    if (!patientId) return;

    fetchPatientDetails();               // patient name
    fetchPatientHistory();               // history list
  }, [patientId]);

  useEffect(() => {
    if (!user?.id) return;
    fetchDoctorDetails();                // doctor name + department
  }, [user?.id]);

  // 🔹 matches your backend route: doctors router -> /doctors/patients/{id}
  const fetchPatientDetails = async () => {
    try {
      const res = await api.get(`/doctors/patients/${patientId}`);
      setPatient(res.data);
    } catch (err) {
      console.error("Failed to fetch patient details", err?.response?.data || err);
      setPatient(null);
    }
  };

  // 🔹 matches your backend route: /doctors/by-user/{user_id}
  const fetchDoctorDetails = async () => {
    try {
      const res = await api.get(`/doctors/by-user/${user.id}`);
      setDoctor(res.data); // { doctor_id, doctor_name, department_name, ... }
    } catch (err) {
      console.error("Failed to fetch doctor details", err?.response?.data || err);
      setDoctor(null);
    }
  };

  const fetchPatientHistory = async () => {
    try {
      const res = await api.get(`/doctors/patient-history/${patientId}`);
      setHistory(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setHistory([]);
      } else {
        console.error("Failed to fetch patient history", err?.response?.data || err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Patient History</h2>
          <button
            onClick={() => navigate("/doctor")}
            className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600"
          >
            Back
          </button>
        </div>

        {/* Top info */}
        <div className="mb-4 space-y-1">
          <p>
            <strong>Patient Name:</strong> {patient?.patient_name ?? "—"}
          </p>
          <p>
            <strong>Doctor&apos;s Name:</strong> {doctor?.doctor_name ?? "—"}
          </p>
          <p>
            <strong>Department:</strong> {doctor?.department_name ?? "—"}
          </p>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="border px-3 py-2">Visit No.</th>
                <th className="border px-3 py-2">Visit Type</th>
                <th className="border px-3 py-2">Tests Done</th>
                <th className="border px-3 py-2">Diagnosis</th>
                <th className="border px-3 py-2">Prescription</th>
                <th className="border px-3 py-2">Medicines</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-gray-500">
                    No history found for this patient.
                  </td>
                </tr>
              ) : (
                history.map((record, index) => (
                  <tr key={record.id} className="odd:bg-white even:bg-gray-50">
                    <td className="border px-3 py-2">{index + 1}</td>
                    <td className="border px-3 py-2">{record.visit_type || "—"}</td>
                    <td className="border px-3 py-2">{record.tests_done || "—"}</td>
                    <td className="border px-3 py-2 whitespace-pre-line">{record.diagnosis || "—"}</td>
                    <td className="border px-3 py-2 whitespace-pre-line">{record.prescription || "—"}</td>
                    <td className="border px-3 py-2">{record.medicines || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

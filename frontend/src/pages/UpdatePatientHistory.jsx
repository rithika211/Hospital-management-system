import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function UpdatePatientHistory() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState(null); // we'll edit the latest history
  const [doctor, setDoctor] = useState(null);
  const [form, setForm] = useState({
    visit_type: "",
    tests_done: "",
    diagnosis: "",
    prescription: "",
    medicines: "",
  });

  const [medicinesList, setMedicinesList] = useState([]);
  useEffect(() => {
  if (patientId) {
    fetchPatientDetails();
    fetchPatientHistory();
  }
  if (user?.id) {
    fetchDoctorDetails();
  }
}, [patientId, user?.id]);


  // fetch patient info (name & department)
  const fetchPatientDetails = async () => {
    try {
      const res = await api.get(`/doctors/patients/${patientId}`);
      setPatient(res.data);
    } catch (err) {
      console.error("Failed to fetch patient details", err);
    }
  };
  const fetchDoctorDetails = async () => {
    try {
      const res = await api.get(`/doctors/by-user/${user.id}`);
      console.log("✅ Doctor data:", res.data);
      setDoctor(res.data);
    } catch (err) {
      console.error("Failed to fetch doctor details", err);
    }
  };
  // fetch history
  const fetchPatientHistory = async () => {
    try {
      const res = await api.get(`/doctors/patient-history/${patientId}`);
      if (res.data.length > 0) {
        const latest = res.data[0]; // take the most recent visit
        setHistory(latest);
        setForm({
          visit_type: latest.visit_type || "",
          tests_done: latest.tests_done || "",
          diagnosis: latest.diagnosis || "",
          prescription: latest.prescription || "",
          medicines: latest.medicines || "",
        });

        // parse medicine string if needed
        const meds = latest.medicines
          ? latest.medicines.split(",").map((m) => m.trim())
          : [];
        setMedicinesList(meds);
      }
    } catch (err) {
      if (err.response && err.response.status === 404) {
      console.log("No previous history found — starting fresh.");
      setForm({
        visit_type: "",
        tests_done: "",
        diagnosis: "",
        prescription: "",
        medicines: "",
      });
      setMedicinesList([]);
    } else {
      console.error("Failed to fetch patient history", err);
    }
  }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleMedicineChange = (index, value) => {
    const updated = [...medicinesList];
    updated[index] = value;
    setMedicinesList(updated);
  };

  const addMedicine = () => {
    setMedicinesList([...medicinesList, ""]);
  };

  const removeMedicine = (index) => {
    const updated = [...medicinesList];
    updated.splice(index, 1);
    setMedicinesList(updated);
  };

  const handleSave = async () => {
    try {
      const medicineStr = medicinesList.filter((m) => m.trim() !== "").join(", ");
      await api.put(`/doctors/patient-history/${patientId}`, {
        patient_id: patientId,
        visit_type: form.visit_type,
        tests_done: form.tests_done,
        diagnosis: form.diagnosis,
        prescription: form.prescription,
        medicines: medicinesList.join(", "), // or single string
        doctor_id: doctor?.doctor_id ,
      });
      alert("✅ Patient history updated successfully!");
      navigate("/doctor");
    } catch (err) {
      console.error("Failed to update history", err);
      alert("Failed to update history");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Update Patient History</h2>
          <button
            onClick={() => navigate("/doctor")}
            className="bg-blue-500 text-white px-4 py-1 rounded"
          >
            Back
          </button>
        </div>

        {/* Patient Info */}
        <div className="mb-4">
          <p>
            <strong>Patient Name:</strong> {patient?.patient_name || "—"}
          </p>
          <p>
            <strong>Department:</strong> {doctor?.department_name || "—"}
          </p>
        </div>

        {/* Form */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Visit Type</label>
              <input
                name="visit_type"
                value={form.visit_type}
                onChange={handleChange}
                className="border rounded px-2 py-1 w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">Tests Done</label>
              <input
                name="tests_done"
                value={form.tests_done}
                onChange={handleChange}
                className="border rounded px-2 py-1 w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Diagnosis</label>
            <input
              name="diagnosis"
              value={form.diagnosis}
              onChange={handleChange}
              className="border rounded px-2 py-1 w-full"
            />
          </div>

          <div>
            <label className="font-semibold mb-1 block">Medicines</label>
            {medicinesList.map((med, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  value={med}
                  onChange={(e) => handleMedicineChange(index, e.target.value)}
                  placeholder={`Medicine ${index + 1}`}
                  className="border rounded px-2 py-1 w-full"
                />
                <button
                  type="button"
                  onClick={() => removeMedicine(index)}
                  className="bg-red-500 text-white px-2 rounded"
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addMedicine}
              className="bg-green-600 text-white px-3 py-1 rounded"
            >
              + Add Medicine
            </button>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Prescription</label>
            <input
              name="prescription"
              value={form.prescription}
              onChange={handleChange}
              className="border rounded px-2 py-1 w-full"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSave}
              className="bg-green-600 text-white px-6 py-2 rounded"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

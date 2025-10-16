import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function DoctorAvailabilityForPatient() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [availability, setAvailability] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [patientId, setPatientId] = useState(null); // ✅ new state

  useEffect(() => {
    if (user?.id) fetchPatientId();
  }, [user?.id]);

  useEffect(() => {
    if (doctorId) fetchAvailability();
  }, [doctorId]);

  const fetchPatientId = async () => {
    try {
      const res = await api.get(`/patients/by-user/${user.id}`);
      setPatientId(res.data.patient_id);
    } catch (err) {
      console.error("Failed to fetch patient id", err);
    }
  };

  const fetchAvailability = async () => {
    try {
      const res = await api.get(`/doctors/${doctorId}/availabilities`);
      setAvailability(res.data);
    } catch (err) {
      console.error("Failed to fetch availability", err);
    }
  };

  const handleSelectSlot = (slot) => {
    setSelectedSlot(slot);
  };

  const handleBook = async () => {
    if (!selectedSlot) {
      alert("Please select a slot");
      return;
    }
    if (!patientId) {
      alert("Patient ID not found");
      return;
    }

    try {
      await api.post("/patients/appointments", {
        doctor_id: Number(doctorId),
        patient_id: patientId,
        date: selectedSlot.date,
        time: selectedSlot.start_time.length === 5 
          ? `${selectedSlot.start_time}:00` 
          : selectedSlot.start_time,
        status: "scheduled"
      });
      alert("✅ Appointment booked successfully");
      navigate("/patient");
    } catch (err) {
      console.error("❌ Failed to book appointment", err.response?.data || err);
      alert("❌ Failed to book appointment");
    }
  };

  const groupedByDate = availability.reduce((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = [];
    acc[slot.date].push(slot);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto bg-white rounded-lg shadow p-6">
        <div className="flex justify-between mb-4">
          <h2 className="text-2xl font-bold">Doctor's Availability</h2>
          <button
            onClick={() => navigate(-1)}
            className="bg-gray-400 text-white px-4 py-1 rounded"
          >
            Back
          </button>
        </div>

        {Object.keys(groupedByDate).length === 0 ? (
          <p className="text-gray-500 text-center">No availability for this doctor.</p>
        ) : (
          Object.keys(groupedByDate).map((date) => (
            <div key={date} className="mb-4">
              <h3 className="font-semibold mb-2">{date}</h3>
              <div className="flex gap-2 flex-wrap">
                {groupedByDate[date].map((slot) => (
                  <button
                    key={`${slot.date}-${slot.start_time}`}
                    onClick={() => handleSelectSlot(slot)}
                    className={`border px-3 py-2 rounded ${
                      selectedSlot?.id === slot.id
                        ? "border-blue-600 bg-blue-100"
                        : slot.is_booked
                        ? "bg-gray-300 cursor-not-allowed"
                        : "border-green-500 hover:bg-green-100"
                    }`}
                    disabled={slot.is_booked}
                  >
                    {slot.start_time} - {slot.end_time}
                  </button>
                ))}
              </div>
            </div>
          ))
        )}

        {Object.keys(groupedByDate).length > 0 && (
          <div className="text-right mt-4">
            <button
              onClick={handleBook}
              className="bg-green-600 text-white px-4 py-2 rounded"
              disabled={!selectedSlot}
            >
              Book
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

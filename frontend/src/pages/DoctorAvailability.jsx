import { useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function DoctorAvailability() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctorId, setDoctorId] = useState(null);
  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [availabilities, setAvailabilities] = useState([]);
  const [initialAvailabilities, setInitialAvailabilities] = useState([]);

  const MORNING_START = "08:00:00";
  const MORNING_END = "12:00:00";
  const EVENING_START = "16:00:00";
  const EVENING_END = "21:00:00";

  // STEP 1: Get Doctor ID for logged-in user
  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      try {
        const { data } = await api.get(`/doctors/by-user/${user.id}`);
        setDoctorId(data.doctor_id);
      } catch (e) {
        console.error("Failed to resolve doctorId", e);
      } finally {
        setLoadingDoctor(false);
      }
    })();
  }, [user?.id]);

  // STEP 2: Load availability for next 7 days
  useEffect(() => {
    if (!doctorId) return;
    const today = new Date();
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      days.push({ date: d.toISOString().split("T")[0], morning: false, evening: false });
    }

    const fetchAvailability = async () => {
      try {
        const res = await api.get(`/doctors/${doctorId}/availabilities`);
        const slots = res.data;

        const updatedDays = days.map((d) => {
          const morning = slots.some(
            (s) => s.date === d.date && s.start_time >= MORNING_START && s.end_time <= MORNING_END
          );
          const evening = slots.some(
            (s) => s.date === d.date && s.start_time >= EVENING_START && s.end_time <= EVENING_END
          );
          return { ...d, morning, evening };
        });

        setAvailabilities(updatedDays);
        setInitialAvailabilities(updatedDays);
      } catch (err) {
        console.error("Error fetching availability", err);
        setAvailabilities(days);
        setInitialAvailabilities(days);
      }
    };

    fetchAvailability();
  }, [doctorId]);

  if (loadingDoctor) return null;

  // STEP 3: Toggle availability in UI
  const toggleAvailability = (index, session) => {
  setAvailabilities((prev) => {
    const updated = prev.map((day, i) => {
      if (i === index) {
        return { ...day, [session]: !day[session] }; // ✅ immutable
      }
      return day;
    });
    return updated;
  });
};


  // STEP 4: Save changes
  const handleSave = async () => {
    try {
      const requests = [];

      availabilities.forEach((day, i) => {
        const original = initialAvailabilities[i];

        // Morning ON
        if (!original.morning && day.morning) {
          requests.push(
            api.post(`/doctors/${doctorId}/availabilities/week`, {
              date: day.date,
              start_time: MORNING_START,
              end_time: MORNING_END,
              doctor_id: doctorId,
            })
          );
        }

        // Morning OFF
        if (original.morning && !day.morning) {
          requests.push(
            api.delete(`/doctors/${doctorId}/availabilities`, {
              params: {
                date: day.date,
                start_time: MORNING_START,
                end_time: MORNING_END,
              },
            })
          );
        }

        // Evening ON
        if (!original.evening && day.evening) {
          requests.push(
            api.post(`/doctors/${doctorId}/availabilities/week`, {
              date: day.date,
              start_time: EVENING_START,
              end_time: EVENING_END,
              doctor_id: doctorId,
            })
          );
        }

        // Evening OFF
        if (original.evening && !day.evening) {
          requests.push(
            api.delete(`/doctors/${doctorId}/availabilities`, {
              params: {
                date: day.date,
                start_time: EVENING_START,
                end_time: EVENING_END,
              },
            })
          );
        }
      });

      await Promise.all(requests);
      alert("Availability updated successfully ✅");

      // refresh
      const res = await api.get(`/doctors/${doctorId}/availabilities`);
      const slots = res.data;
      const today = new Date();
      const days = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        days.push({ date: d.toISOString().split("T")[0], morning: false, evening: false });
      }

      const updatedDays = days.map((d) => {
        const morning = slots.some(
          (s) => s.date === d.date && s.start_time >= MORNING_START && s.end_time <= MORNING_END
        );
        const evening = slots.some(
          (s) => s.date === d.date && s.start_time >= EVENING_START && s.end_time <= EVENING_END
        );
        return { ...d, morning, evening };
      });

      setAvailabilities(updatedDays);
      setInitialAvailabilities(updatedDays);
    } catch (err) {
      console.error("Save availability error:", err);
      alert(err.response?.data?.detail || "Failed to save availability");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-4 text-center">
          Set Your Availability (Next 7 Days)
        </h2>

        <table className="w-full border">
          <thead className="bg-gray-50">
            <tr>
              <th className="border px-2 py-1">Date</th>
              <th className="border px-2 py-1">Morning (08:00 - 12:00)</th>
              <th className="border px-2 py-1">Evening (16:00 - 21:00)</th>
            </tr>
          </thead>
          <tbody>
            {availabilities.map((day, index) => (
              <tr key={day.date}>
                <td className="border px-2 py-1 text-center">{day.date}</td>
                <td className="border px-2 py-1 text-center">
                  <button
                    className={`px-3 py-1 rounded ${
                      day.morning ? "bg-green-500 text-white" : "bg-red-500 text-white"
                    }`}
                    onClick={() => toggleAvailability(index, "morning")}
                  >
                    {day.morning ? "Available" : "Unavailable"}
                  </button>
                </td>
                <td className="border px-2 py-1 text-center">
                  <button
                    className={`px-3 py-1 rounded ${
                      day.evening ? "bg-green-500 text-white" : "bg-red-500 text-white"
                    }`}
                    onClick={() => toggleAvailability(index, "evening")}
                  >
                    {day.evening ? "Available" : "Unavailable"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-between mt-4">
          <button
            onClick={() => navigate("/doctor")}
            className="bg-gray-400 text-white px-4 py-2 rounded"
          >
            Back
          </button>
          <button
            onClick={handleSave}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

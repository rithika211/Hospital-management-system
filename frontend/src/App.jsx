import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/AdminDashboard'
import PatientDashboard from './pages/PatientDashboard'
import DoctorDashboard from './pages/DoctorDashboard'
import { ProtectedRoute } from './routes/ProtectedRoute'
import DashboardRedirect from './routes/DashboardRedirect'
import AddDoctor from './pages/AddDoctor'
import DoctorAvailability from './pages/DoctorAvailability'
import UpdatePatientHistory from './pages/UpdatePatientHistory'
import ViewPatientDetails from "./pages/ViewPatientDetails";
import DepartmentDetails from "./pages/DepartmentDetails";
import DoctorAvailabilityForPatient from "./pages/DoctorAvailabilityForPatient";
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardRedirect />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowed={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/add-doctor"
        element={
          <ProtectedRoute allowed={['admin']}>
            <AddDoctor />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient"
        element={
          <ProtectedRoute allowed={['patient']}>
            <PatientDashboard />
          </ProtectedRoute>
        } 
      />
      <Route
        path="/doctor"
        element={
          <ProtectedRoute allowed={['doctor']}>
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/availability"
        element={
          <ProtectedRoute allowed={['doctor']}>
            <DoctorAvailability />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/patient/:patientId/history/update"
        element={
          <ProtectedRoute allowed={['doctor']}>
            <UpdatePatientHistory />
          </ProtectedRoute>
        }
      />
     
        <Route
          path="/doctor/patient/:patientId/history"
          element={
            <ProtectedRoute allowed={['doctor']}>
              <ViewPatientDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/history"
          element={
            <ProtectedRoute allowed={['patient']}>
              <ViewPatientDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/departments/:departmentId"
          element={
            <ProtectedRoute allowed={['patient']}>
              <DepartmentDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors/:doctorId/availability"
          element={
            <ProtectedRoute allowed={['patient']}>
              <DoctorAvailabilityForPatient />
            </ProtectedRoute>
          }
        />

    </Routes>
  )
}
import React, { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx';
const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'));

function HomeRoute() {
  const { token, role } = useAuth();
  return token ? <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace /> : <LoginPage />;
}

export default function App() {
  return <><NavBar /><Routes>
    <Route path="/" element={<HomeRoute />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/book" element={<BookAppointmentPage />} />
      <Route path="/my-appointments" element={<MyAppointmentsPage />} />
    </Route>
    <Route element={<ProtectedRoute role="doctor" />}>
      <Route path="/doctor" element={<Suspense fallback={<main className="page-wrap loading-panel">Loading doctor tools…</main>}><DoctorPanel /></Suspense>} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></>;
}

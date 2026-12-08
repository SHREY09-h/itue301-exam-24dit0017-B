import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../utils/api.js';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [visitType, setVisitType] = useState('All');
  const [redirect, setRedirect] = useState(false);

  const loadAppointments = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const data = await apiRequest('/appointments/my', { token });
      setAppointments(data.appointments || []);
    } catch (requestError) {
      if (requestError.status === 401) { logout(); setRedirect(true); }
      else setError('Unable to load your appointments. Please try again.');
    } finally { setLoading(false); }
  }, [token, logout]);

  useEffect(() => { loadAppointments(); }, [loadAppointments]);

  const visibleAppointments = useMemo(() => appointments.filter((appointment) =>
    (status === 'All' || appointment.status === status) &&
    (visitType === 'All' || appointment.visitType === visitType)
  ), [appointments, status, visitType]);

  async function cancelByNumber(appointmentNo) {
    const target = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!target) return;
    try {
      const result = await apiRequest(`/appointments/${target._id}/cancel`, { method: 'PATCH', token });
      setAppointments((current) => current.map((item) => item._id === target._id ? result.appointment : item));
    } catch (cancelError) { setError(cancelError.message); }
  }

  if (redirect) return <Navigate to="/" replace />;
  return <main className="page-wrap"><div className="page-heading"><div><div className="eyebrow">YOUR CARE, AT A GLANCE</div><h1>My appointments</h1><p>Keep track of upcoming visits and your care history.</p></div><div className="heading-icon">▦</div></div>
    <div className="filter-bar"><div className="filter-title"><span className="filter-icon">☷</span><div><strong>Appointments</strong><small>{appointments.length} total</small></div></div><div className="filters"><label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option>{['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((value) => <option key={value}>{value}</option>)}</select></label><label>Visit type<select value={visitType} onChange={(event) => setVisitType(event.target.value)}><option>All</option><option value="in-person">In-person</option><option value="video">Video</option></select></label></div></div>
    {loading ? <div className="empty-state"><span className="spinner" />Loading your appointments…</div> : error ? <div className="alert error">{error}<button className="text-button" onClick={loadAppointments}>Try again</button></div> : visibleAppointments.length ? <div className="appointment-grid">{visibleAppointments.map((appointment) => <AppointmentCard key={appointment._id} appointmentNo={appointment.appointmentNo} doctorName={appointment.doctorId?.name} date={appointment.date} timeSlot={appointment.timeSlot} visitType={appointment.visitType} status={appointment.status} fee={appointment.fee} onCancel={cancelByNumber} />)}</div> : <div className="empty-state"><span className="empty-icon">✳</span><h2>No appointments found</h2><p>{appointments.length ? 'Try changing your filters.' : 'Book a visit to see it here.'}</p></div>}
  </main>;
}

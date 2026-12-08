import React, { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [doctorError, setDoctorError] = useState('');
  const [form, setForm] = useState({ doctor: '', date: '', timeSlot: '', visitType: 'in-person' });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  useEffect(() => {
    let active = true;
    apiRequest('/doctors').then((data) => { if (active) setDoctors(data.doctors || []); })
      .catch((error) => { if (active) setDoctorError(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const selectedDoctor = doctors.find((doctor) => doctor._id === form.doctor);
  const payableFee = useMemo(() => {
    if (!selectedDoctor) return 0;
    return form.visitType === 'video' ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee;
  }, [selectedDoctor, form.visitType]);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function submit(event) {
    event.preventDefault(); setBusy(true); setMessage(null);
    try {
      const result = await apiRequest('/appointments', {
        method: 'POST', token,
        body: JSON.stringify({ doctorId: form.doctor, date: form.date, timeSlot: form.timeSlot, visitType: form.visitType })
      });
      setMessage({ type: 'success', text: `Appointment booked. Your number is ${result.appointmentNo}.` });
      setForm({ doctor: '', date: '', timeSlot: '', visitType: 'in-person' });
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
    finally { setBusy(false); }
  }

  return <main className="page-wrap"><div className="page-heading"><div><div className="eyebrow">PLAN YOUR VISIT</div><h1>Book an appointment</h1><p>Choose a specialist and a time that works for you.</p></div><div className="heading-icon">✳</div></div>
    <div className="booking-layout"><section className="booking-card"><div className="section-heading"><span className="step-number">01</span><div><h2>Appointment details</h2><p>All fields are required to reserve your visit.</p></div></div>
      {loading ? <p className="loading-line">Loading doctors…</p> : doctorError ? <p className="alert error">Unable to load doctors: {doctorError}</p> : <form onSubmit={submit} className="stack-form">
        <label>Choose a doctor<select required name="doctor" value={form.doctor} onChange={update}><option value="">Select a specialist</option>{doctors.map((doctor) => <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>{doctor.name} · {doctor.specialization} · ₹{doctor.consultationFee}{doctor.isAvailable ? '' : ' (unavailable)'}</option>)}</select></label>
        <div className="form-row"><label>Date<input required type="date" name="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={update} /></label><label>Time slot<select required name="timeSlot" value={form.timeSlot} onChange={update}><option value="">Choose a time</option>{TIME_SLOTS.map((slot) => <option key={slot}>{slot}</option>)}</select></label></div>
        <fieldset className="visit-choice"><legend>Visit type</legend><label className={`choice-card ${form.visitType === 'in-person' ? 'selected' : ''}`}><input type="radio" name="visitType" value="in-person" checked={form.visitType === 'in-person'} onChange={update} /><span><strong>In-person</strong><small>Visit the clinic</small></span><span className="radio-dot" /></label><label className={`choice-card ${form.visitType === 'video' ? 'selected' : ''}`}><input type="radio" name="visitType" value="video" checked={form.visitType === 'video'} onChange={update} /><span><strong>Video visit</strong><small>Consult from home</small></span><span className="radio-dot" /></label></fieldset>
        <div className="fee-summary"><div><span>Payable fee</span><small>{form.visitType === 'video' ? '20% video visit discount applied' : 'Consultation fee'}</small></div><strong>₹{payableFee}</strong></div>
        {message && <p className={`alert ${message.type}`} role="status">{message.text}</p>}
        <button className="button button-primary full-width" disabled={busy || !selectedDoctor}>{busy ? 'Booking…' : 'Confirm appointment'} <span>→</span></button>
      </form>}
    </section><aside className="booking-aside"><div className="aside-symbol">♡</div><h3>A little more peace of mind.</h3><p>Your appointment details will be saved to your account. You can view or cancel eligible bookings anytime.</p><div className="aside-rule" /><p className="aside-small">Video visits are priced at 80% of the standard consultation fee.</p></aside></div>
  </main>;
}

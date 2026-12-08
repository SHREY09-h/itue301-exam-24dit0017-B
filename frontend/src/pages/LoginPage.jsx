import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../utils/api.js';

export default function LoginPage() {
  const [registering, setRegistering] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { login, token, role } = useAuth();
  const navigate = useNavigate();
  if (token) return <button className="button" onClick={() => navigate(role === 'doctor' ? '/doctor' : '/my-appointments')}>Continue to MediSlot</button>;
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (registering) await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(form) });
      const payload = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email: form.email, password: form.password }) });
      login(payload);
      navigate(payload.user.role === 'doctor' ? '/doctor' : '/my-appointments', { replace: true });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return (
    <main className="login-layout">
      <section className="welcome-panel"><div className="eyebrow">YOUR HEALTH, IN GOOD HANDS</div><h1>Care that fits<br /><em>your schedule.</em></h1><p>Book the right specialist, choose a time that works, and keep every visit in one place.</p><div className="welcome-note"><span>✦</span> Thoughtful care starts with a simpler appointment.</div></section>
      <section className="form-panel"><div className="panel-kicker">MEDISLOT PATIENT PORTAL</div><h2>{registering ? 'Create your account' : 'Welcome back'}</h2><p className="muted">{registering ? 'Join MediSlot to manage your clinic visits.' : 'Sign in to manage your care.'}</p>
        <form onSubmit={submit} className="stack-form">
          {registering && <label>Full name<input required name="name" autoComplete="name" value={form.name} onChange={update} placeholder="Your name" /></label>}
          <label>Email address<input required type="email" name="email" autoComplete="email" value={form.email} onChange={update} placeholder="you@example.com" /></label>
          {registering && <label>Phone number<input required inputMode="numeric" pattern="[0-9]{10}" name="phone" value={form.phone} onChange={update} placeholder="10 digit number" /></label>}
          <label>Password<input required type="password" minLength="6" name="password" autoComplete={registering ? 'new-password' : 'current-password'} value={form.password} onChange={update} placeholder="At least 6 characters" /></label>
          {error && <p className="alert error" role="alert">{error}</p>}
          <button className="button button-primary full-width" disabled={busy}>{busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'} <span>→</span></button>
        </form>
        <p className="switch-auth">{registering ? 'Already registered?' : 'New to MediSlot?'} <button className="text-button" onClick={() => { setRegistering(!registering); setError(''); }}>{registering ? 'Sign in' : 'Create an account'}</button></p>
      </section>
    </main>
  );
}

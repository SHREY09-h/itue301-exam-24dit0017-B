import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, role, token, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/', { replace: true }); };
  return (
    <header className="topbar">
      <Link className="brand" to={token ? '/my-appointments' : '/'}><span className="brand-mark">M</span><span>MediSlot<small>CARE, ON YOUR TIME</small></span></Link>
      <nav aria-label="Main navigation">
        {token ? <>
          {role === 'patient' && <><NavLink to="/book">Book a visit</NavLink><NavLink to="/my-appointments">My appointments</NavLink></>}
          {role === 'doctor' && <NavLink to="/doctor">Doctor panel</NavLink>}
          <span className="nav-user">{user?.name}</span><button className="button button-quiet button-small" onClick={signOut}>Sign out</button>
        </> : <span className="nav-caption">A calmer way to get care</span>}
      </nav>
    </header>
  );
}

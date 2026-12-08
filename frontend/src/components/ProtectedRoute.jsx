import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ role }) {
  const { token, role: currentRole } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (role && currentRole !== role) return <Navigate to="/my-appointments" replace />;
  return <Outlet />;
}

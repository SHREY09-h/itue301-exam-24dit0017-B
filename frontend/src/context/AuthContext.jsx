import React, { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'medislot-auth';

function readAuth() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { user: null, token: null, role: null }; }
  catch { return { user: null, token: null, role: null }; }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readAuth);
  const login = (payload) => {
    const nextAuth = { user: payload.user, token: payload.token, role: payload.user.role };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    setAuth(nextAuth);
  };
  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAuth({ user: null, token: null, role: null });
  };
  const value = useMemo(() => ({ ...auth, login, logout }), [auth]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}

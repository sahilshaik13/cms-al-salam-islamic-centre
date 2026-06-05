import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext({ user: null, login: () => {}, logout: () => {} });

const FAKE_USER = {
  id: 'admin-1',
  name: 'Markaz Admin',
  email: 'admin@markazalsalam.com',
  role: 'admin',
  initials: 'MA',
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('mas_user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (user) localStorage.setItem('mas_user', JSON.stringify(user));
    else localStorage.removeItem('mas_user');
  }, [user]);

  const login = async (_email, _password) => {
    // Mock auth: accept any credentials
    setUser(FAKE_USER);
    return FAKE_USER;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

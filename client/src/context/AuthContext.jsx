import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('qz_user')) || null);
  const [token, setToken] = useState(localStorage.getItem('qz_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      localStorage.setItem('qz_token', token);
    } else {
      localStorage.removeItem('qz_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('qz_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('qz_user');
    }
    setLoading(false);
  }, [user]);

  const login = async (phone, password) => {
    const { data } = await api.post('/auth/login', { phone, password });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (userData) => {
    const { data } = await api.post('/auth/register', userData);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

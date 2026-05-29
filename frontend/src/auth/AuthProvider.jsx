import { createContext, useContext, useEffect, useState } from 'react';
import apiClient from '../api/apiClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('qra_auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.token && parsed.user) {
          setToken(parsed.token);
          setUser(parsed.user);
          apiClient.defaults.headers.common.Authorization = `Bearer ${parsed.token}`;
        }
      } catch (error) {
        localStorage.removeItem('qra_auth');
      }
    }
  }, []);

  const login = ({ token: accessToken, user: userData }) => {
    localStorage.setItem('qra_auth', JSON.stringify({ token: accessToken, user: userData }));
    setToken(accessToken);
    setUser(userData);
    apiClient.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
  };

  const logout = () => {
    localStorage.removeItem('qra_auth');
    setToken(null);
    setUser(null);
    delete apiClient.defaults.headers.common.Authorization;
  };

  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};

import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import api from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const data = await authService.getMe();
      setUser(data.user);
      setEmployee(data.employee);
    } catch {
      setUser(null);
      setEmployee(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    const interceptorId = api.interceptors.response.use(
      (response) => response,
      (error) => {
        const status = error?.response?.status;
        const requestUrl = error?.config?.url || '';
        const isAuthEndpoint =
          requestUrl.includes('/auth/login') || requestUrl.includes('/auth/me');

        if (status === 401 && !isAuthEndpoint) {
          setUser(null);
          setEmployee(null);
        }
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptorId);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    setUser(data.user);
    setEmployee(data.employee);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setEmployee(null);
    }
  }, []);

  const updateEmployeeState = useCallback((updatedEmployee) => {
    setEmployee(updatedEmployee);
  }, []);

  const value = useMemo(
    () => ({
      user,
      employee,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      login,
      logout,
      refreshSession,
      updateEmployeeState,
    }),
    [user, employee, loading, login, logout, refreshSession, updateEmployeeState]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch, ensureCsrfToken, parseJsonSafe } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch('/api/auth/me');
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = await parseJsonSafe(res);
      setUser(data.user || null);
      return data.user || null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    ensureCsrfToken();
    refreshUser();
  }, [refreshUser]);

  const login = async ({ email, password }) => {
    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) throw new Error(data.error || 'Sign in failed');
    setUser(data.user);
    await refreshUser();
    return data.user;
  };

  const register = async ({ name, email, password, phone, role }) => {
    const res = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phone, role }),
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) throw new Error(data.error || 'Sign up failed');
    setUser(data.user);
    await refreshUser();
    return data.user;
  };

  const logout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore network errors on logout
    }
    setUser(null);
  };

  const toggleSaveListing = async (listingId) => {
    if (!user) return { requiresAuth: true };
    const res = await apiFetch(`/api/auth/saved-listings/${listingId}`, {
      method: 'POST',
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) throw new Error(data.error || 'Could not update saved listing');
    await refreshUser();
    return data;
  };

  const isSaved = (listingId) => {
    if (!user?.savedListings) return false;
    return user.savedListings.some(
      (item) => (typeof item === 'string' ? item : item._id) === listingId
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        toggleSaveListing,
        isSaved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

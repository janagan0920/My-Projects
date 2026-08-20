import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

const getApiUrl = (path) => {
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return `http://localhost:5000${path}`;
  }
  return path;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(getApiUrl('/api/auth/me'), {
          headers: { 'x-auth-token': token }
        });

        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
        } else if (res.status === 401 || res.status === 403) {
          // Only clear token if explicitly unauthorized
          localStorage.removeItem('authToken');
          setUser(null);
        } else {
          console.warn(`Server returned ${res.status} on auth check - keeping token`);
        }
      } catch (err) {
        console.error('Auth verification failed (Network/Server):', err);
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, []);

  const login = async (identifier, password) => {
    try {
      const res = await fetch(getApiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Login failed');

      localStorage.setItem('authToken', data.token);
      setUser(data.user);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const signup = async (name, email, password, loginId) => {
    try {
      const res = await fetch(getApiUrl('/api/auth/signup'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, loginId })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Signup failed');

      localStorage.setItem('authToken', data.token);
      setUser(data.user);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch(getApiUrl('/api/auth/profile'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify(profileData)
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Update failed');

      setUser(data); // Update context with new user data
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const loginAsGuest = () => {
    return new Promise((resolve) => {
      const guestUser = { name: 'Guest', isGuest: true };
      // Don't store token in local storage so regular login persists if they switch back
      setUser(guestUser);
      resolve({ success: true });
    });
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, loginAsGuest, logout, updateProfile, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

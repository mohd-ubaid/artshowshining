// src/auth/UserContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
//import { loginWithCode } from '../api/authApi.js'; // optional, only if you use backend login
import { api } from '../lib/api';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('auth.user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('auth.token') || null;
    } catch {
      return null;
    }
  });

  // persist changes
  useEffect(() => {
    if (user) localStorage.setItem('auth.user', JSON.stringify(user));
    else localStorage.removeItem('auth.user');
  }, [user]);

  useEffect(() => {
    if (token) localStorage.setItem('auth.token', token);
    else localStorage.removeItem('auth.token');
  }, [token]);

  async function signIn({ email, password }) {
    // You can replace with a dummy sign-in if you don’t yet have an API
    //const fakeUser = { name: 'Demo User', email };
    //const fakeToken = 'demo-token';
    const __credentials = { email: email, password: password };
    const __user = await api.post('User/Login', __credentials);
    // If the server returns non-2xx, throw
    if (!__user.accessToken) {
      let msg = 'Login failed';
      try {
        const errJson = await res.json();
        if (errJson && errJson.message) msg = errJson.message;
      } catch (_) {}
      throw new Error(msg);
    }
    const __userDetails = {
      name: __user.user.fullName,
      email: __user.user.email,
    };
    setUser(__userDetails);
    setToken(__user.accessToken);
    return __userDetails;
  }

  function signOut() {
    setUser(null);
    setToken(null);
  }

  const value = { user, token, signIn, signOut };
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

// ✅ This export must exist
export function useUser() {
  return useContext(UserContext);
}

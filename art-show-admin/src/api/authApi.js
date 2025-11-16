// src/api/authApi.js

// NOTE: update API_BASE to match your backend origin
const API_BASE = 'http://127.0.0.1:7001/api';

export async function loginWithCode({ email, password }) {
  // Send credentials to your backend
  const res = await fetch(`${API_BASE}/User/Login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  // If the server returns non-2xx, throw
  if (!res.ok) {
    let msg = 'Login failed';
    try {
      const errJson = await res.json();
      if (errJson && errJson.message) msg = errJson.message;
    } catch (_) {}
    throw new Error(msg);
  }

  // Parse response
  const data = await res.json();
  // Expected shape:
  // { ok: true, token: "...", user: { id, name, email, picture } }
  if (!data.accessToken || !data.user) {
    throw new Error('Invalid auth response');
  }

  return data;
}

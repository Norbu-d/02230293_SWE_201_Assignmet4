const BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

// ─── Register push token on backend ──────────────────────────────────────────
export async function registerTokenOnBackend(token) {
  try {
    const res = await fetch(`${BASE_URL}/register-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) throw new Error('Token registration failed');
    return await res.json();
  } catch (err) {
    console.error('registerTokenOnBackend:', err.message);
  }
}

// ─── Trigger a remote notification from backend (for testing / admin) ─────────
export async function triggerRemoteNotification(token, title, body, data = {}) {
  try {
    const res = await fetch(`${BASE_URL}/send-notification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Simple API key auth — matches backend .env
        'x-api-key': process.env.EXPO_PUBLIC_ADMIN_API_KEY || '',
      },
      body: JSON.stringify({ token, title, body, data }),
    });
    if (!res.ok) throw new Error('Remote notification trigger failed');
    return await res.json();
  } catch (err) {
    console.error('triggerRemoteNotification:', err.message);
    throw err;
  }
}

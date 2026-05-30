require('dotenv').config();
const express = require('express');
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 4000;
const API_KEY = process.env.API_KEY || 'dev-secret-key';

// In-memory token store (replace with a DB in production)
const tokenStore = new Set();

// ─── Simple API key middleware ─────────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const key = req.headers['x-api-key'];
  if (key !== API_KEY) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

// ─── Register push token ──────────────────────────────────────────────────────
// POST /register-token  { token: "ExponentPushToken[...]" }
app.post('/register-token', (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: 'Token required' });
  tokenStore.add(token);
  console.log(`Token registered. Total: ${tokenStore.size}`);
  res.json({ success: true });
});

// ─── Send notification to one or all devices ─────────────────────────────────
// POST /send-notification  { token?, title, body, data }
// Requires x-api-key header
// If token is provided, sends to that device only. Otherwise sends to all registered tokens.
app.post('/send-notification', authMiddleware, async (req, res) => {
  const { token, title, body, data } = req.body;

  const targets = token ? [token] : Array.from(tokenStore);

  if (targets.length === 0) {
    return res.status(400).json({ error: 'No registered tokens' });
  }

  // Build Expo push messages
  const messages = targets.map((pushToken) => ({
    to: pushToken,
    title: title || 'Notification',
    body: body || '',
    data: data || {},
    sound: 'default',
    channelId: 'task-reminders', // Android channel
  }));

  try {
    // Expo push API accepts up to 100 messages per request
    const chunks = chunkArray(messages, 100);
    const results = [];

    for (const chunk of chunks) {
      const response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(chunk),
      });
      const json = await response.json();
      results.push(json);
    }

    res.json({ success: true, results });
  } catch (err) {
    console.error('Push send error:', err);
    res.status(500).json({ error: 'Failed to send notification' });
  }
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', registeredTokens: tokenStore.size });
});

function chunkArray(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

app.listen(PORT, () => console.log(`TaskPing backend running on port ${PORT}`));

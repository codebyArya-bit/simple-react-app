const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();

app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

const DEMO_USER = { id: 1, username: 'demo', password: 'password', role: 'user' };

function signAccessToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
}

function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const [scheme, token] = auth.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Missing Bearer token' });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.post('/auth/login', (req, res) => {
  const { username, password } = req.body || {};

  const normalizedUsername = String(username ?? '').trim();
  const normalizedPassword = String(password ?? '').trim();

  if (normalizedUsername !== DEMO_USER.username || normalizedPassword !== DEMO_USER.password) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const accessToken = signAccessToken({
    sub: String(DEMO_USER.id),
    username: DEMO_USER.username,
    role: DEMO_USER.role,
  });

  return res.json({ accessToken });
});

app.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, () => {
  console.log(`JWT backend running on http://localhost:${PORT}`);
});

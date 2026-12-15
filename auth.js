const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const deriveKey = promisify(scrypt);
const sessions = new Map();
const lifetime = 2 * 60 * 60 * 1000;

function sessionId(req) {
  const cookie = (req.headers.cookie || '').split('; ').find(part => part.startsWith('oak='));
  return cookie?.slice(4);
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Sign in first.' });
    if (req.user.role !== role) return res.status(403).json({ error: 'Access denied.' });
    next();
  };
}

function startSession(req, res, user) {
  sessions.delete(sessionId(req));
  const id = randomBytes(32).toString('hex');
  sessions.set(id, { userId: user.id, expires: Date.now() + lifetime });
  res.cookie('oak', id, { httpOnly: true, sameSite: 'strict', maxAge: lifetime });
  res.json({ email: user.email, role: user.role });
}

function auth(app, db) {
  app.use('/api', async (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.headers['sec-fetch-site'] === 'cross-site') {
      return res.status(403).json({ error: 'Access denied.' });
    }
    const session = sessions.get(sessionId(req));
    if (session && session.expires > Date.now()) {
      const result = await db.query('SELECT id, email, role FROM users WHERE id = $1', [session.userId]);
      req.user = result.rows[0];
    }
    next();
  });

  app.get('/api/me', (req, res) => res.json(req.user || null));

  app.post('/api/register', async (req, res) => {
    const { email, password } = credentials(req);
    if (!email || !password) return res.status(400).json({ error: 'Check your email and password (8–128 characters).' });

    const salt = randomBytes(16).toString('hex');
    const hash = await deriveKey(password, salt, 64);
    const result = await db.query(
      `INSERT INTO users (email, password_hash) VALUES ($1, $2)
       ON CONFLICT (email) DO NOTHING RETURNING id, email, role`,
      [email, salt + ':' + hash.toString('hex')]
    );
    if (!result.rowCount) return res.status(400).json({ error: 'Email already registered.' });
    res.status(201);
    startSession(req, res, result.rows[0]);
  });

  app.post('/api/login', async (req, res) => {
    const { email, password } = credentials(req);
    if (!email || !password) return res.status(400).json({ error: 'Check your email and password (8–128 characters).' });
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    const [salt, stored] = user ? user.password_hash.split(':') : ['missing', ''];
    const hash = await deriveKey(password, salt, 64);
    if (!user || !timingSafeEqual(hash, Buffer.from(stored, 'hex'))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    startSession(req, res, user);
  });

  app.post('/api/logout', (req, res) => {
    sessions.delete(sessionId(req));
    res.clearCookie('oak');
    res.status(204).end();
  });
}

function credentials(req) {
  const body = req.body || {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return {};
  if (password.trim().length < 8 || password.length > 128) return {};
  return { email, password };
}

setInterval(() => {
  for (const [id, session] of sessions) {
    if (session.expires <= Date.now()) sessions.delete(id);
  }
}, 60000).unref();

module.exports = { auth, requireRole };

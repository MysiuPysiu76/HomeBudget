const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const bcrypt = require('bcrypt');
const express = require('express');
const session = require('express-session');
const pool = require('./dbPool');
const SessionStore = require('./SessionStore');

const app = express();
const port = Number(process.env.PORT || 3000);
const sessionSecret = process.env.SESSION_SECRET;
const sessionStore = new SessionStore(pool);

chechEnv();


const expiredSessionCleanup = setInterval(() => {
  pool.execute('DELETE FROM sessions WHERE expires_at <= ?', [Date.now()]).catch(e => console.error(e.message));
}, 60 * 60 * 1000);
expiredSessionCleanup.unref();

app.use(express.json());
app.use(session({
  name: 'homebudget.sid',
  secret: sessionSecret,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000,
  }
}));

function publicUser(user) {
  return {
    id: String(user.id),
    name: user.name,
    lastname: user.lastname,
    username: user.username,
    email: user.email
  };
}

function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Login to continue' });
  }

  req.userId = req.session.userId;
  next();
}

function startUserSession(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((regenerateError) => {
      if (regenerateError) return reject(regenerateError);

      req.session.userId = String(userId);
      req.session.save((saveError) => {
        if (saveError) return reject(saveError);
        resolve();
      });
    });
  });
}

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

app.post('/api/auth/login', async (req, res, next) => {
  const body = req.body || {};
  const identity = cleanString(body.identity || body.email).toLowerCase();
  const password = body.password;

  try {
    const [users] = await pool.execute('SELECT id, name, lastname, username, email, password_hash FROM users WHERE email = ? OR username = ? LIMIT 1',[identity, identity]);
    const user = users[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Incorrect lgin or password' });
    }

    await pool.execute('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);
    await startUserSession(req, user.id);
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/me', requireLogin, async (req, res, next) => {
  try {
    const [users] = await pool.execute('SELECT id, name, lastname, username, email FROM users WHERE id = ? LIMIT 1', [req.userId]);
    if (!users[0]) {
      return req.session.destroy(() => res.status(401).json({ error: 'Session expired' }));
    }
    res.json({ user: publicUser(users[0]) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/logout', (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('homebudget.sid');
    res.sendStatus(204);
  });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ error: 'Server error' });
});

async function start() {
  await pool.query('SELECT 1');
  const host = process.env.HOST || '127.0.0.1';
  app.listen(port, host, () => console.log('HomeBudget Backend API is running at: http://'+ host + ':' + port));
}

start().catch((error) => {
  console.error('MySql error:', error.message);
  process.exit(1);
});

function chechEnv() {
    for (const variable of ['DB_HOST', 'DB_USER', 'DB_NAME']) {
        if (!process.env[variable]) throw new Error(`Set ${variable} in backend/.env.`);
    }

    if (!sessionSecret || sessionSecret === 'replace_with_a_long_random_secret') {
        throw new Error('Set a private SESSION_SECRET in backend/.env before starting the server.');
    }
}

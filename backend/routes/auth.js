const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { query, run } = require('../db/database');
const { auth, adminOnly, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function sanitize(user) {
  const { password, ...rest } = user;
  return rest;
}
function newId(prefix) {
  return prefix + '_' + crypto.randomBytes(6).toString('hex');
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    const exists = query('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
    if (exists.length) return res.status(409).json({ error: 'An account with that email already exists.' });

    const hashed = await bcrypt.hash(password, 10);
    const id = newId('u');
    const createdAt = Date.now();
    run('INSERT INTO users (id, name, email, password, role, created_at) VALUES (?,?,?,?,?,?)',
      [id, name, email.toLowerCase(), hashed, 'student', createdAt]);

    const user = { id, name, email: email.toLowerCase(), role: 'student', joinedAt: createdAt };
    const token = jwt.sign({ id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

    const [user] = query('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid email or password.' });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, joinedAt: user.created_at } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', auth, (req, res) => {
  const [user] = query('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, joinedAt: user.created_at } });
});

// GET /api/auth/users  (admin only)
router.get('/users', auth, adminOnly, (req, res) => {
  const users = query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
  res.json(users.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, joinedAt: u.created_at })));
});

module.exports = router;

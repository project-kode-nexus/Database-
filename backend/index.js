require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { getDb } = require('./db/database');

const authRoutes = require('./routes/auth');
const examRoutes = require('./routes/exams');
const questionRoutes = require('./routes/questions');
const attemptRoutes = require('./routes/attempts');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'kode-nexus-api', version: '1.0.0', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/attempts', attemptRoutes);

app.use((req, res) => res.status(404).json({ error: `Route ${req.method} ${req.path} not found` }));

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

(async () => {
  await getDb();
  app.listen(PORT, () => {
    console.log(`Kode Nexus API running on http://localhost:${PORT}`);
    console.log(`  Health  → GET  /api/health`);
    console.log(`  Auth    → POST /api/auth/register | /api/auth/login | GET /api/auth/me`);
    console.log(`  Content → GET  /api/exams/tree | /api/exams/mock-tests`);
    console.log(`  Attempt → POST /api/attempts | GET /api/attempts/progress`);
    console.log(`\nIf the questions table is empty, run: npm run seed`);
  });
})();

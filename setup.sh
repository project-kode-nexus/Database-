#!/bin/bash
# Run this inside your cloned repo: bash setup.sh

mkdir -p db middleware routes seed

# ── package.json ──────────────────────────────────────────────
cat > package.json << 'EOF'
{
  "name": "kode-nexus-backend",
  "version": "1.0.0",
  "description": "Quiz platform backend for Kode Nexus",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "dev": "node --watch index.js",
    "seed": "node seed/seed.js"
  },
  "license": "ISC",
  "dependencies": {
    "bcryptjs": "^3.0.3",
    "cors": "^2.8.6",
    "dotenv": "^17.4.2",
    "express": "^5.2.1",
    "jsonwebtoken": "^9.0.3",
    "sql.js": "^1.14.1"
  }
}
EOF

# ── .env.example ──────────────────────────────────────────────
cat > .env.example << 'EOF'
PORT=3000
JWT_SECRET=change_this_to_a_long_random_string_in_production
FRONTEND_URL=http://localhost:5500
EOF

# ── .gitignore ────────────────────────────────────────────────
cat > .gitignore << 'EOF'
node_modules/
.env
db/quiz.db
*.log
EOF

# ── index.js ──────────────────────────────────────────────────
cat > index.js << 'EOF'
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { getDb } = require('./db/database');

const authRoutes     = require('./routes/auth');
const examRoutes     = require('./routes/exams');
const questionRoutes = require('./routes/questions');
const attemptRoutes  = require('./routes/attempts');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() });
});

app.use('/api/auth',      authRoutes);
app.use('/api/exams',     examRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/attempts',  attemptRoutes);

app.use((req, res) => res.status(404).json({ error: `Route ${req.method} ${req.path} not found` }));

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

(async () => {
  await getDb();
  app.listen(PORT, () => {
    console.log(`Quiz API running on http://localhost:${PORT}`);
    console.log(`Health  → GET  /api/health`);
    console.log(`Auth    → POST /api/auth/register  |  /api/auth/login`);
    console.log(`Exams   → GET  /api/exams`);
    console.log(`Qs      → GET  /api/questions?exam_id=1&difficulty=easy`);
    console.log(`Submit  → POST /api/attempts/submit`);
    console.log(`Stats   → GET  /api/attempts/stats/me`);
  });
})();
EOF

# ── db/database.js ────────────────────────────────────────────
cat > db/database.js << 'EOF'
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'quiz.db');

let db = null;

async function getDb() {
  if (db) return db;

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.save = () => {
    const data = db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  };

  initSchema();
  return db;
}

function initSchema() {
  db.run(`PRAGMA journal_mode=WAL;`);

  db.run(`CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    NOT NULL UNIQUE,
    password   TEXT    NOT NULL,
    role       TEXT    NOT NULL DEFAULT 'student',
    created_at TEXT    DEFAULT (datetime('now'))
  );`);

  db.run(`CREATE TABLE IF NOT EXISTS exams (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    description TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
  );`);

  db.run(`CREATE TABLE IF NOT EXISTS chapters (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    exam_id  INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    name     TEXT NOT NULL,
    order_no INTEGER DEFAULT 0
  );`);

  db.run(`CREATE TABLE IF NOT EXISTS topics (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    chapter_id INTEGER NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
    name       TEXT NOT NULL
  );`);

  db.run(`CREATE TABLE IF NOT EXISTS questions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    topic_id    INTEGER REFERENCES topics(id)   ON DELETE SET NULL,
    chapter_id  INTEGER REFERENCES chapters(id) ON DELETE SET NULL,
    exam_id     INTEGER REFERENCES exams(id)    ON DELETE SET NULL,
    text        TEXT NOT NULL,
    difficulty  TEXT NOT NULL DEFAULT 'medium' CHECK(difficulty IN ('easy','medium','hard')),
    option_a    TEXT NOT NULL,
    option_b    TEXT NOT NULL,
    option_c    TEXT NOT NULL,
    option_d    TEXT NOT NULL,
    answer      TEXT NOT NULL CHECK(answer IN ('a','b','c','d')),
    explanation TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
  );`);

  db.run(`CREATE TABLE IF NOT EXISTS attempts (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exam_id      INTEGER REFERENCES exams(id),
    chapter_id   INTEGER REFERENCES chapters(id),
    topic_id     INTEGER REFERENCES topics(id),
    difficulty   TEXT,
    score        INTEGER NOT NULL DEFAULT 0,
    total        INTEGER NOT NULL DEFAULT 0,
    time_taken   INTEGER DEFAULT 0,
    attempted_at TEXT    DEFAULT (datetime('now'))
  );`);

  db.run(`CREATE TABLE IF NOT EXISTS attempt_answers (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    attempt_id  INTEGER NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
    question_id INTEGER NOT NULL REFERENCES questions(id),
    chosen      TEXT CHECK(chosen IN ('a','b','c','d')),
    is_correct  INTEGER NOT NULL DEFAULT 0
  );`);

  db.save();
}

function query(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

function run(sql, params = []) {
  db.run(sql, params);
  const meta = query('SELECT last_insert_rowid() as lid, changes() as chg')[0];
  db.save();
  return { lastId: meta.lid, changes: meta.chg };
}

module.exports = { getDb, query, run };
EOF

# ── middleware/auth.js ────────────────────────────────────────
cat > middleware/auth.js << 'EOF'
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'kode_nexus_secret_change_in_prod';

function auth(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'No token provided' });

  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

module.exports = { auth, adminOnly, JWT_SECRET };
EOF

# ── routes/auth.js ───────────────────────────────────────────
cat > routes/auth.js << 'EOF'
const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { query, run } = require('../db/database');
const { auth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'name, email, password required' });

    const exists = query('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length) return res.status(409).json({ error: 'Email already registered' });

    const hashed  = await bcrypt.hash(password, 10);
    const userRole = role === 'admin' ? 'admin' : 'student';
    const { lastId } = run(
      'INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)',
      [name, email, hashed, userRole]
    );
    const token = jwt.sign({ id: lastId, email, role: userRole }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: lastId, name, email, role: userRole } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'email and password required' });

    const [user] = query('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET, { expiresIn: '7d' }
    );
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/auth/me  (protected)
router.get('/me', auth, (req, res) => {
  const [user] = query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
    [req.user.id]
  );
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

module.exports = router;
EOF

# ── routes/exams.js ──────────────────────────────────────────
cat > routes/exams.js << 'EOF'
const express = require('express');
const { query, run } = require('../db/database');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/exams
router.get('/', (req, res) => {
  res.json({ exams: query('SELECT * FROM exams ORDER BY name') });
});

// GET /api/exams/:id
router.get('/:id', (req, res) => {
  const [exam] = query('SELECT * FROM exams WHERE id = ?', [req.params.id]);
  if (!exam) return res.status(404).json({ error: 'Exam not found' });
  const chapters = query('SELECT * FROM chapters WHERE exam_id = ? ORDER BY order_no, name', [req.params.id]);
  res.json({ exam, chapters });
});

// POST /api/exams  (admin)
router.post('/', auth, adminOnly, (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const { lastId } = run('INSERT INTO exams (name, description) VALUES (?,?)', [name, description || null]);
  res.status(201).json({ id: lastId, name, description });
});

// PUT /api/exams/:id  (admin)
router.put('/:id', auth, adminOnly, (req, res) => {
  const { name, description } = req.body;
  const { changes } = run(
    'UPDATE exams SET name = COALESCE(?,name), description = COALESCE(?,description) WHERE id = ?',
    [name || null, description || null, req.params.id]
  );
  if (!changes) return res.status(404).json({ error: 'Exam not found' });
  res.json({ message: 'Exam updated' });
});

// DELETE /api/exams/:id  (admin)
router.delete('/:id', auth, adminOnly, (req, res) => {
  const { changes } = run('DELETE FROM exams WHERE id = ?', [req.params.id]);
  if (!changes) return res.status(404).json({ error: 'Exam not found' });
  res.json({ message: 'Exam deleted' });
});

// GET /api/exams/:examId/chapters
router.get('/:examId/chapters', (req, res) => {
  res.json({ chapters: query('SELECT * FROM chapters WHERE exam_id = ? ORDER BY order_no, name', [req.params.examId]) });
});

// GET /api/exams/:examId/chapters/:id
router.get('/:examId/chapters/:id', (req, res) => {
  const [chapter] = query('SELECT * FROM chapters WHERE id = ? AND exam_id = ?', [req.params.id, req.params.examId]);
  if (!chapter) return res.status(404).json({ error: 'Chapter not found' });
  const topics = query('SELECT * FROM topics WHERE chapter_id = ? ORDER BY name', [chapter.id]);
  res.json({ chapter, topics });
});

// POST /api/exams/:examId/chapters  (admin)
router.post('/:examId/chapters', auth, adminOnly, (req, res) => {
  const { name, order_no } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const { lastId } = run('INSERT INTO chapters (exam_id, name, order_no) VALUES (?,?,?)', [req.params.examId, name, order_no || 0]);
  res.status(201).json({ id: lastId, exam_id: req.params.examId, name });
});

// PUT /api/exams/:examId/chapters/:id  (admin)
router.put('/:examId/chapters/:id', auth, adminOnly, (req, res) => {
  const { name, order_no } = req.body;
  const { changes } = run(
    'UPDATE chapters SET name = COALESCE(?,name), order_no = COALESCE(?,order_no) WHERE id = ? AND exam_id = ?',
    [name || null, order_no ?? null, req.params.id, req.params.examId]
  );
  if (!changes) return res.status(404).json({ error: 'Chapter not found' });
  res.json({ message: 'Chapter updated' });
});

// DELETE /api/exams/:examId/chapters/:id  (admin)
router.delete('/:examId/chapters/:id', auth, adminOnly, (req, res) => {
  const { changes } = run('DELETE FROM chapters WHERE id = ? AND exam_id = ?', [req.params.id, req.params.examId]);
  if (!changes) return res.status(404).json({ error: 'Chapter not found' });
  res.json({ message: 'Chapter deleted' });
});

// GET /api/exams/:examId/chapters/:chapterId/topics
router.get('/:examId/chapters/:chapterId/topics', (req, res) => {
  res.json({ topics: query('SELECT * FROM topics WHERE chapter_id = ? ORDER BY name', [req.params.chapterId]) });
});

// POST /api/exams/:examId/chapters/:chapterId/topics  (admin)
router.post('/:examId/chapters/:chapterId/topics', auth, adminOnly, (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const { lastId } = run('INSERT INTO topics (chapter_id, name) VALUES (?,?)', [req.params.chapterId, name]);
  res.status(201).json({ id: lastId, chapter_id: req.params.chapterId, name });
});

// DELETE /api/exams/:examId/chapters/:chapterId/topics/:id  (admin)
router.delete('/:examId/chapters/:chapterId/topics/:id', auth, adminOnly, (req, res) => {
  const { changes } = run('DELETE FROM topics WHERE id = ? AND chapter_id = ?', [req.params.id, req.params.chapterId]);
  if (!changes) return res.status(404).json({ error: 'Topic not found' });
  res.json({ message: 'Topic deleted' });
});

module.exports = router;
EOF

# ── routes/questions.js ──────────────────────────────────────
cat > routes/questions.js << 'EOF'
const express = require('express');
const { query, run } = require('../db/database');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/questions  (answers hidden from students)
router.get('/', auth, (req, res) => {
  const { exam_id, chapter_id, topic_id, difficulty, limit = 10 } = req.query;
  let sql = `SELECT id, text, difficulty, option_a, option_b, option_c, option_d,
                    topic_id, chapter_id, exam_id FROM questions WHERE 1=1`;
  const params = [];
  if (exam_id)    { sql += ' AND exam_id = ?';    params.push(exam_id); }
  if (chapter_id) { sql += ' AND chapter_id = ?'; params.push(chapter_id); }
  if (topic_id)   { sql += ' AND topic_id = ?';   params.push(topic_id); }
  if (difficulty) { sql += ' AND difficulty = ?';  params.push(difficulty); }
  sql += ' ORDER BY RANDOM() LIMIT ?';
  params.push(Number(limit));
  const questions = query(sql, params);
  res.json({ questions, count: questions.length });
});

// GET /api/questions/:id/solution
router.get('/:id/solution', auth, (req, res) => {
  const [q] = query('SELECT id, text, answer, explanation FROM questions WHERE id = ?', [req.params.id]);
  if (!q) return res.status(404).json({ error: 'Question not found' });
  res.json({ question: q });
});

// GET /api/questions/admin/all  (admin — includes answer field)
router.get('/admin/all', auth, adminOnly, (req, res) => {
  const { exam_id, chapter_id, topic_id, difficulty, page = 1, per_page = 20 } = req.query;
  let sql = 'SELECT * FROM questions WHERE 1=1';
  const params = [];
  if (exam_id)    { sql += ' AND exam_id = ?';    params.push(exam_id); }
  if (chapter_id) { sql += ' AND chapter_id = ?'; params.push(chapter_id); }
  if (topic_id)   { sql += ' AND topic_id = ?';   params.push(topic_id); }
  if (difficulty) { sql += ' AND difficulty = ?';  params.push(difficulty); }
  sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
  params.push(Number(per_page), (Number(page) - 1) * Number(per_page));
  res.json({ questions: query(sql, params), page: Number(page), per_page: Number(per_page) });
});

// POST /api/questions  (admin)
router.post('/', auth, adminOnly, (req, res) => {
  const { topic_id, chapter_id, exam_id, text, difficulty = 'medium',
          option_a, option_b, option_c, option_d, answer, explanation } = req.body;
  if (!text || !option_a || !option_b || !option_c || !option_d || !answer)
    return res.status(400).json({ error: 'text, option_a-d, and answer are required' });
  if (!['a','b','c','d'].includes(answer))
    return res.status(400).json({ error: 'answer must be a, b, c, or d' });
  const { lastId } = run(
    `INSERT INTO questions (topic_id,chapter_id,exam_id,text,difficulty,option_a,option_b,option_c,option_d,answer,explanation)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [topic_id||null, chapter_id||null, exam_id||null, text, difficulty, option_a, option_b, option_c, option_d, answer, explanation||null]
  );
  res.status(201).json({ id: lastId, message: 'Question created' });
});

// POST /api/questions/bulk  (admin)
router.post('/bulk', auth, adminOnly, (req, res) => {
  const { questions } = req.body;
  if (!Array.isArray(questions) || !questions.length)
    return res.status(400).json({ error: 'questions array required' });
  const errors = [], inserted = [];
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (!q.text || !q.option_a || !q.option_b || !q.option_c || !q.option_d || !q.answer) {
      errors.push({ index: i, error: 'Missing required fields' }); continue;
    }
    if (!['a','b','c','d'].includes(q.answer)) {
      errors.push({ index: i, error: 'answer must be a/b/c/d' }); continue;
    }
    try {
      const { lastId } = run(
        `INSERT INTO questions (topic_id,chapter_id,exam_id,text,difficulty,option_a,option_b,option_c,option_d,answer,explanation)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        [q.topic_id||null, q.chapter_id||null, q.exam_id||null, q.text, q.difficulty||'medium',
         q.option_a, q.option_b, q.option_c, q.option_d, q.answer, q.explanation||null]
      );
      inserted.push(lastId);
    } catch (e) { errors.push({ index: i, error: e.message }); }
  }
  res.status(201).json({ inserted: inserted.length, errors: errors.length, details: errors });
});

// PUT /api/questions/:id  (admin)
router.put('/:id', auth, adminOnly, (req, res) => {
  const { text, difficulty, option_a, option_b, option_c, option_d,
          answer, explanation, topic_id, chapter_id, exam_id } = req.body;
  const { changes } = run(
    `UPDATE questions SET
       text=COALESCE(?,text), difficulty=COALESCE(?,difficulty),
       option_a=COALESCE(?,option_a), option_b=COALESCE(?,option_b),
       option_c=COALESCE(?,option_c), option_d=COALESCE(?,option_d),
       answer=COALESCE(?,answer), explanation=COALESCE(?,explanation),
       topic_id=COALESCE(?,topic_id), chapter_id=COALESCE(?,chapter_id), exam_id=COALESCE(?,exam_id)
     WHERE id = ?`,
    [text||null, difficulty||null, option_a||null, option_b||null, option_c||null, option_d||null,
     answer||null, explanation||null, topic_id||null, chapter_id||null, exam_id||null, req.params.id]
  );
  if (!changes) return res.status(404).json({ error: 'Question not found' });
  res.json({ message: 'Question updated' });
});

// DELETE /api/questions/:id  (admin)
router.delete('/:id', auth, adminOnly, (req, res) => {
  const { changes } = run('DELETE FROM questions WHERE id = ?', [req.params.id]);
  if (!changes) return res.status(404).json({ error: 'Question not found' });
  res.json({ message: 'Question deleted' });
});

module.exports = router;
EOF

# ── routes/attempts.js ───────────────────────────────────────
cat > routes/attempts.js << 'EOF'
const express = require('express');
const { query, run } = require('../db/database');
const { auth } = require('../middleware/auth');

const router = express.Router();

// POST /api/attempts/submit
router.post('/submit', auth, (req, res) => {
  const { exam_id, chapter_id, topic_id, difficulty, time_taken = 0, answers = [] } = req.body;
  if (!answers.length) return res.status(400).json({ error: 'answers array is required' });

  const ids = answers.map(a => a.question_id);
  const correctMap = {};
  query(`SELECT id, answer, explanation, text FROM questions WHERE id IN (${ids.map(()=>'?').join(',')})`, ids)
    .forEach(q => { correctMap[q.id] = q; });

  let score = 0;
  const gradedAnswers = answers.map(a => {
    const correct = correctMap[a.question_id];
    if (!correct) return { question_id: a.question_id, error: 'Question not found' };
    const isCorrect = a.chosen === correct.answer ? 1 : 0;
    if (isCorrect) score++;
    return {
      question_id: a.question_id,
      chosen: a.chosen,
      is_correct: isCorrect,
      correct_answer: correct.answer,
      explanation: correct.explanation,
      question_text: correct.text
    };
  });

  const total = answers.length;
  const { lastId: attemptId } = run(
    `INSERT INTO attempts (user_id,exam_id,chapter_id,topic_id,difficulty,score,total,time_taken)
     VALUES (?,?,?,?,?,?,?,?)`,
    [req.user.id, exam_id||null, chapter_id||null, topic_id||null, difficulty||null, score, total, time_taken]
  );
  for (const a of gradedAnswers) {
    if (a.error) continue;
    run('INSERT INTO attempt_answers (attempt_id,question_id,chosen,is_correct) VALUES (?,?,?,?)',
        [attemptId, a.question_id, a.chosen||null, a.is_correct]);
  }

  res.status(201).json({
    attempt_id: attemptId, score, total,
    percentage: Math.round((score / total) * 100),
    time_taken, answers: gradedAnswers
  });
});

// GET /api/attempts  (current user history)
router.get('/', auth, (req, res) => {
  const attempts = query(
    `SELECT a.id, a.score, a.total, a.time_taken, a.attempted_at, a.difficulty,
            e.name AS exam_name, c.name AS chapter_name, t.name AS topic_name,
            ROUND(CAST(a.score AS FLOAT)/a.total*100) AS percentage
     FROM attempts a
     LEFT JOIN exams e    ON e.id = a.exam_id
     LEFT JOIN chapters c ON c.id = a.chapter_id
     LEFT JOIN topics t   ON t.id = a.topic_id
     WHERE a.user_id = ? ORDER BY a.attempted_at DESC`,
    [req.user.id]
  );
  res.json({ attempts });
});

// GET /api/attempts/:id  (full detail with per-question results)
router.get('/:id', auth, (req, res) => {
  const [attempt] = query(
    `SELECT a.*, e.name AS exam_name, c.name AS chapter_name, t.name AS topic_name
     FROM attempts a
     LEFT JOIN exams e    ON e.id = a.exam_id
     LEFT JOIN chapters c ON c.id = a.chapter_id
     LEFT JOIN topics t   ON t.id = a.topic_id
     WHERE a.id = ? AND a.user_id = ?`,
    [req.params.id, req.user.id]
  );
  if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
  const answers = query(
    `SELECT aa.question_id, aa.chosen, aa.is_correct,
            q.text, q.option_a, q.option_b, q.option_c, q.option_d,
            q.answer AS correct_answer, q.explanation
     FROM attempt_answers aa JOIN questions q ON q.id = aa.question_id
     WHERE aa.attempt_id = ?`,
    [req.params.id]
  );
  res.json({ attempt: { ...attempt, percentage: Math.round((attempt.score/attempt.total)*100) }, answers });
});

// GET /api/attempts/stats/me  (dashboard stats)
router.get('/stats/me', auth, (req, res) => {
  const [overall] = query(
    `SELECT COUNT(*) AS total_attempts, SUM(score) AS total_correct, SUM(total) AS total_questions,
            ROUND(AVG(CAST(score AS FLOAT)/total*100),1) AS avg_percentage,
            MAX(ROUND(CAST(score AS FLOAT)/total*100)) AS best_percentage,
            SUM(time_taken) AS total_time_sec
     FROM attempts WHERE user_id = ?`,
    [req.user.id]
  );
  const byExam = query(
    `SELECT e.name AS exam_name, COUNT(*) AS attempts,
            ROUND(AVG(CAST(a.score AS FLOAT)/a.total*100),1) AS avg_pct
     FROM attempts a JOIN exams e ON e.id = a.exam_id
     WHERE a.user_id = ? GROUP BY a.exam_id`,
    [req.user.id]
  );
  const byDifficulty = query(
    `SELECT difficulty, COUNT(*) AS attempts,
            ROUND(AVG(CAST(score AS FLOAT)/total*100),1) AS avg_pct
     FROM attempts WHERE user_id = ? AND difficulty IS NOT NULL GROUP BY difficulty`,
    [req.user.id]
  );
  const recent = query(
    `SELECT a.id, a.score, a.total, a.attempted_at,
            ROUND(CAST(a.score AS FLOAT)/a.total*100) AS percentage, e.name AS exam_name
     FROM attempts a LEFT JOIN exams e ON e.id = a.exam_id
     WHERE a.user_id = ? ORDER BY a.attempted_at DESC LIMIT 5`,
    [req.user.id]
  );
  res.json({ overall, byExam, byDifficulty, recent });
});

module.exports = router;
EOF

# ── seed/seed.js ─────────────────────────────────────────────
cat > seed/seed.js << 'EOF'
const initSqlJs = require('sql.js');
const bcrypt    = require('bcryptjs');
const fs        = require('fs');
const path      = require('path');

const DB_PATH = path.join(__dirname, '..', 'db', 'quiz.db');

async function seed() {
  const SQL = await initSqlJs();
  if (!fs.existsSync(DB_PATH)) {
    console.error('DB not found. Run `node index.js` first to initialise schema, then run seed.');
    process.exit(1);
  }
  const db   = new SQL.Database(fs.readFileSync(DB_PATH));
  const save = () => fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
  const run  = (sql, p=[]) => { db.run(sql, p); save(); };
  const q    = (sql, p=[]) => {
    const s = db.prepare(sql); s.bind(p);
    const rows = []; while (s.step()) rows.push(s.getAsObject()); s.free(); return rows;
  };

  console.log('Seeding database...');

  const adminHash   = await bcrypt.hash('admin123', 10);
  const studentHash = await bcrypt.hash('student123', 10);
  run(`INSERT OR IGNORE INTO users (name,email,password,role) VALUES (?,?,?,?)`, ['Admin','admin@knexus.com',adminHash,'admin']);
  run(`INSERT OR IGNORE INTO users (name,email,password,role) VALUES (?,?,?,?)`, ['Gaurav','gaurav@knexus.com',studentHash,'student']);

  run(`INSERT OR IGNORE INTO exams (id,name,description) VALUES (1,'JEE Main','Joint Entrance Examination - Main')`);
  run(`INSERT OR IGNORE INTO exams (id,name,description) VALUES (2,'NEET','National Eligibility cum Entrance Test')`);
  run(`INSERT OR IGNORE INTO exams (id,name,description) VALUES (3,'GATE CS','Graduate Aptitude Test - Computer Science')`);

  run(`INSERT OR IGNORE INTO chapters (id,exam_id,name,order_no) VALUES (1,1,'Physics - Mechanics',1)`);
  run(`INSERT OR IGNORE INTO chapters (id,exam_id,name,order_no) VALUES (2,1,'Chemistry - Organic',2)`);
  run(`INSERT OR IGNORE INTO chapters (id,exam_id,name,order_no) VALUES (3,1,'Mathematics - Calculus',3)`);

  run(`INSERT OR IGNORE INTO topics (id,chapter_id,name) VALUES (1,1,'Laws of Motion')`);
  run(`INSERT OR IGNORE INTO topics (id,chapter_id,name) VALUES (2,1,'Work and Energy')`);
  run(`INSERT OR IGNORE INTO topics (id,chapter_id,name) VALUES (3,3,'Differentiation')`);
  run(`INSERT OR IGNORE INTO topics (id,chapter_id,name) VALUES (4,3,'Integration')`);

  const questions = [
    { exam_id:1, chapter_id:1, topic_id:1, difficulty:'easy',
      text:"A body of mass 5 kg is moving with velocity 10 m/s. What is the momentum?",
      option_a:'5 kg·m/s', option_b:'50 kg·m/s', option_c:'2 kg·m/s', option_d:'500 kg·m/s',
      answer:'b', explanation:'Momentum = mass × velocity = 5 × 10 = 50 kg·m/s' },
    { exam_id:1, chapter_id:1, topic_id:1, difficulty:'easy',
      text:"Newton's first law of motion is also known as:",
      option_a:'Law of Acceleration', option_b:'Law of Action-Reaction', option_c:'Law of Inertia', option_d:'Law of Conservation',
      answer:'c', explanation:"Newton's first law states a body at rest stays at rest — the property is inertia." },
    { exam_id:1, chapter_id:1, topic_id:2, difficulty:'easy',
      text:"A force of 10 N displaces a body by 5 m in the direction of force. Work done is:",
      option_a:'2 J', option_b:'50 J', option_c:'15 J', option_d:'500 J',
      answer:'b', explanation:'Work = Force × displacement = 10 × 5 = 50 J' },
    { exam_id:1, chapter_id:1, topic_id:2, difficulty:'medium',
      text:"The work done by a conservative force over a closed path is:",
      option_a:'Positive', option_b:'Negative', option_c:'Zero', option_d:'Depends on path',
      answer:'c', explanation:'Conservative forces (gravity, spring) do zero net work over any closed loop.' },
    { exam_id:1, chapter_id:3, topic_id:3, difficulty:'easy',
      text:"What is the derivative of sin(x)?",
      option_a:'-cos(x)', option_b:'cos(x)', option_c:'tan(x)', option_d:'-sin(x)',
      answer:'b', explanation:'d/dx [sin(x)] = cos(x)' },
    { exam_id:1, chapter_id:3, topic_id:3, difficulty:'medium',
      text:"If f(x) = x³ + 2x² - 5x + 1, then f'(x) = ?",
      option_a:'3x² + 4x - 5', option_b:'3x² + 2x - 5', option_c:'x² + 4x - 5', option_d:'3x³ + 4x - 5',
      answer:'a', explanation:'Power rule: 3x² + 2(2x) - 5 = 3x² + 4x - 5' },
    { exam_id:1, chapter_id:3, topic_id:4, difficulty:'easy',
      text:"∫ x² dx = ?",
      option_a:'x³ + C', option_b:'2x + C', option_c:'x³/3 + C', option_d:'3x³ + C',
      answer:'c', explanation:'Power rule: ∫ xⁿ dx = xⁿ⁺¹/(n+1) + C → x³/3 + C' },
    { exam_id:3, chapter_id:null, topic_id:null, difficulty:'medium',
      text:"Which sorting algorithm has the best worst-case time complexity?",
      option_a:'Quick Sort', option_b:'Bubble Sort', option_c:'Merge Sort', option_d:'Insertion Sort',
      answer:'c', explanation:'Merge Sort guarantees O(n log n) in all cases.' },
    { exam_id:3, chapter_id:null, topic_id:null, difficulty:'easy',
      text:"What is the time complexity of binary search on a sorted array of n elements?",
      option_a:'O(n)', option_b:'O(n²)', option_c:'O(log n)', option_d:'O(n log n)',
      answer:'c', explanation:'Binary search halves the search space each step: O(log n)' },
    { exam_id:3, chapter_id:null, topic_id:null, difficulty:'easy',
      text:"Which data structure uses LIFO order?",
      option_a:'Queue', option_b:'Stack', option_c:'Heap', option_d:'Tree',
      answer:'b', explanation:'A Stack follows LIFO — last element pushed is first to be popped.' },
  ];

  for (const qq of questions) {
    run(
      `INSERT OR IGNORE INTO questions (exam_id,chapter_id,topic_id,text,difficulty,option_a,option_b,option_c,option_d,answer,explanation)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [qq.exam_id, qq.chapter_id||null, qq.topic_id||null, qq.text, qq.difficulty,
       qq.option_a, qq.option_b, qq.option_c, qq.option_d, qq.answer, qq.explanation]
    );
  }

  console.log('Seed complete!');
  console.log('  Admin   → admin@knexus.com  / admin123');
  console.log('  Student → gaurav@knexus.com / student123');
  db.close();
}

seed().catch(console.error);
EOF

# ── README.md ────────────────────────────────────────────────
cat > README.md << 'EOF'
# Kode Nexus — Backend API

Node.js + Express + SQLite backend for the Kode Nexus quiz platform.

## Setup

```bash
npm install
node index.js       # starts on http://localhost:3000
node seed/seed.js   # populate sample data (run after first start)
```

Copy `.env.example` → `.env` and update `JWT_SECRET`.

## API Quick Reference

### Auth
- `POST /api/auth/register` — `{ name, email, password }`
- `POST /api/auth/login`    — `{ email, password }` → returns `{ token, user }`
- `GET  /api/auth/me`       — requires Bearer token

### Exams / Chapters / Topics
- `GET  /api/exams`
- `GET  /api/exams/:id`                                     → exam + chapters
- `GET  /api/exams/:examId/chapters/:id`                    → chapter + topics
- `POST /api/exams`                *(admin)*
- `POST /api/exams/:examId/chapters`                        *(admin)*
- `POST /api/exams/:examId/chapters/:chapterId/topics`      *(admin)*

### Questions
- `GET  /api/questions?exam_id=&chapter_id=&topic_id=&difficulty=&limit=`
- `GET  /api/questions/:id/solution`  → answer + explanation
- `GET  /api/questions/admin/all`     *(admin)*
- `POST /api/questions`               *(admin)*
- `POST /api/questions/bulk`          *(admin)* — array of questions
- `PUT  /api/questions/:id`           *(admin)*
- `DELETE /api/questions/:id`         *(admin)*

### Attempts & Progress
- `POST /api/attempts/submit`     → auto-grades, returns score + solutions
- `GET  /api/attempts`            → user history
- `GET  /api/attempts/:id`        → full detail
- `GET  /api/attempts/stats/me`   → dashboard stats (avg, best, by exam, by difficulty)

## Auth header
All protected routes need: `Authorization: Bearer <token>`

## Demo accounts (after seed)
- Admin:   admin@knexus.com / admin123
- Student: gaurav@knexus.com / student123

## Deployment (Railway)
Set env vars: `PORT`, `JWT_SECRET`, `FRONTEND_URL`
EOF

echo ""
echo "All files written."
echo ""
echo "Next steps:"
echo "  npm install"
echo "  node index.js          # init DB schema"
echo "  node seed/seed.js      # load sample data"
echo "  git add ."
echo "  git commit -m 'feat: complete backend — auth, exams, questions, attempts, progress tracking'"
echo "  git push"

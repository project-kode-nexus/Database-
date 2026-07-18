const express = require('express');
const crypto = require('crypto');
const { query, run } = require('../db/database');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.use(auth);

function newId() { return 'a_' + crypto.randomBytes(6).toString('hex'); }

function rowToAttempt(r) {
  return {
    id: r.id, mode: r.mode, subjectId: r.subject_id, subject: r.subject,
    topicId: r.topic_id, topic: r.topic, chapterId: r.chapter_id,
    testId: r.test_id, testName: r.test_name,
    answers: JSON.parse(r.answers_json),
    correctCount: r.correct_count, totalCount: r.total_count, accuracy: r.accuracy,
    startedAt: r.started_at, finishedAt: r.finished_at, submittedAt: r.submitted_at,
    autoSubmitted: !!r.auto_submitted,
  };
}

// POST /api/attempts
router.post('/', (req, res) => {
  try {
    const body = req.body || {};
    const answers = Array.isArray(body.answers) ? body.answers : [];
    const correctCount = answers.filter(a => a.correct).length;
    const totalCount = answers.length;
    const accuracy = totalCount ? Math.round((correctCount / totalCount) * 100) : 0;
    const id = newId();
    const submittedAt = Date.now();

    run(
      `INSERT INTO attempts (id, user_id, mode, subject_id, subject, topic_id, topic, chapter_id, test_id, test_name, answers_json, correct_count, total_count, accuracy, started_at, finished_at, submitted_at, auto_submitted)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        id, req.user.id, body.mode || 'topic', body.subjectId || null, body.subject || null,
        body.topicId || null, body.topic || null, body.chapterId || null,
        body.testId || null, body.testName || null,
        JSON.stringify(answers), correctCount, totalCount, accuracy,
        body.startedAt || null, body.finishedAt || null, submittedAt, body.autoSubmitted ? 1 : 0,
      ]
    );
    const [row] = query('SELECT * FROM attempts WHERE id = ?', [id]);
    res.status(201).json(rowToAttempt(row));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/attempts
router.get('/', (req, res) => {
  try {
    const rows = query('SELECT * FROM attempts WHERE user_id = ? ORDER BY submitted_at DESC', [req.user.id]);
    res.json(rows.map(rowToAttempt));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/attempts/bookmarks
router.get('/bookmarks', (req, res) => {
  try {
    const rows = query(
      `SELECT q.*, top.name as topic_name, top.id as topic_id, ch.name as chapter_name, ch.id as chapter_id,
              sub.name as subject_name, sub.id as subject_id, sub.accent as subject_accent, b.created_at as bm_at
       FROM bookmarks b
       JOIN questions q ON b.question_id = q.id
       JOIN topics top ON q.topic_id = top.id
       JOIN chapters ch ON top.chapter_id = ch.id
       JOIN subjects sub ON ch.subject_id = sub.id
       WHERE b.user_id = ? ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json(rows.map(r => ({
      id: r.id, q: r.q, options: JSON.parse(r.options_json), correct: r.correct,
      explanation: r.explanation, code: r.code || null, difficulty: r.difficulty,
      subject: r.subject_name, subjectId: r.subject_id, subjectAccent: r.subject_accent,
      chapter: r.chapter_name, chapterId: r.chapter_id, topic: r.topic_name, topicId: r.topic_id,
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/attempts/bookmarks/toggle
router.post('/bookmarks/toggle', (req, res) => {
  try {
    const { questionId } = req.body || {};
    if (!questionId) return res.status(400).json({ error: 'questionId is required.' });
    const existing = query('SELECT 1 FROM bookmarks WHERE user_id = ? AND question_id = ?', [req.user.id, questionId]);
    if (existing.length) {
      run('DELETE FROM bookmarks WHERE user_id = ? AND question_id = ?', [req.user.id, questionId]);
      return res.json({ bookmarked: false });
    }
    run('INSERT INTO bookmarks (user_id, question_id, created_at) VALUES (?,?,?)', [req.user.id, questionId, Date.now()]);
    res.json({ bookmarked: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/attempts/progress
router.get('/progress', (req, res) => {
  try {
    const attempts = query('SELECT * FROM attempts WHERE user_id = ? ORDER BY submitted_at DESC', [req.user.id]).map(rowToAttempt);

    const totalAttempts = attempts.length;
    const totalCorrect = attempts.reduce((n, a) => n + a.correctCount, 0);
    const totalAnswered = attempts.reduce((n, a) => n + a.totalCount, 0);
    const accuracy = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    const bySubject = {};
    attempts.forEach(a => {
      const key = a.subjectId || 'mixed';
      bySubject[key] = bySubject[key] || { subjectId: key, attempts: 0, correct: 0, total: 0 };
      bySubject[key].attempts += 1;
      bySubject[key].correct += a.correctCount;
      bySubject[key].total += a.totalCount;
    });

    const dayMs = 86400000;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const activityByDay = [];
    for (let i = 27; i >= 0; i--) {
      const dayStart = today.getTime() - i * dayMs;
      const dayEnd = dayStart + dayMs;
      const count = attempts.filter(a => a.submittedAt >= dayStart && a.submittedAt < dayEnd).length;
      activityByDay.push({ date: dayStart, count });
    }
    let streak = 0;
    for (let i = activityByDay.length - 1; i >= 0; i--) {
      if (activityByDay[i].count > 0) streak++; else break;
    }

    res.json({ totalAttempts, totalCorrect, totalAnswered, accuracy, bySubject, activityByDay, streak, recentActivity: attempts.slice(0, 8) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/attempts/:id  (keep last — avoids shadowing the routes above)
router.get('/:id', (req, res) => {
  try {
    const [row] = query('SELECT * FROM attempts WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!row) return res.status(404).json({ error: 'Attempt not found.' });
    res.json(rowToAttempt(row));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;

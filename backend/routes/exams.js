const express = require('express');
const { query } = require('../db/database');

const router = express.Router();

function buildTree() {
  const subjects = query('SELECT * FROM subjects ORDER BY order_no');
  const chapters = query('SELECT * FROM chapters ORDER BY order_no');
  const topics = query('SELECT * FROM topics ORDER BY order_no');
  const questions = query('SELECT * FROM questions');

  return subjects.map(s => ({
    id: s.id, name: s.name, icon: s.icon, accent: s.accent, tagline: s.tagline, description: s.description,
    chapters: chapters.filter(c => c.subject_id === s.id).map(c => ({
      id: c.id, name: c.name,
      topics: topics.filter(t => t.chapter_id === c.id).map(t => ({
        id: t.id, name: t.name,
        questions: questions.filter(q => q.topic_id === t.id).map(q => ({
          id: q.id, q: q.q, options: JSON.parse(q.options_json), correct: q.correct,
          explanation: q.explanation, code: q.code || null, difficulty: q.difficulty,
        })),
      })),
    })),
  }));
}

// GET /api/exams/tree
router.get('/tree', (req, res) => {
  try { res.json(buildTree()); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/exams/mock-tests
router.get('/mock-tests', (req, res) => {
  try {
    const tests = query('SELECT * FROM mock_tests');
    res.json(tests.map(t => ({
      id: t.id, name: t.name, subjectId: t.subject_id, description: t.description,
      duration: t.duration, questionIds: JSON.parse(t.question_ids_json),
    })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/exams/mock-tests/:id
router.get('/mock-tests/:id', (req, res) => {
  try {
    const [t] = query('SELECT * FROM mock_tests WHERE id = ?', [req.params.id]);
    if (!t) return res.status(404).json({ error: 'Mock test not found.' });

    const ids = JSON.parse(t.question_ids_json);
    const placeholders = ids.map(() => '?').join(',');
    const rows = ids.length ? query(
      `SELECT q.*, top.name as topic_name, top.id as topic_id2, ch.name as chapter_name, ch.id as chapter_id2, sub.name as subject_name, sub.id as subject_id2, sub.accent as subject_accent
       FROM questions q
       JOIN topics top ON q.topic_id = top.id
       JOIN chapters ch ON top.chapter_id = ch.id
       JOIN subjects sub ON ch.subject_id = sub.id
       WHERE q.id IN (${placeholders})`, ids
    ) : [];
    const byId = Object.fromEntries(rows.map(r => [r.id, r]));
    const questions = ids.map(id => {
      const r = byId[id];
      if (!r) return null;
      return {
        id: r.id, q: r.q, options: JSON.parse(r.options_json), correct: r.correct,
        explanation: r.explanation, code: r.code || null, difficulty: r.difficulty,
        subject: r.subject_name, subjectId: r.subject_id2, subjectAccent: r.subject_accent,
        chapter: r.chapter_name, chapterId: r.chapter_id2, topic: r.topic_name, topicId: r.topic_id2,
      };
    }).filter(Boolean);

    res.json({ id: t.id, name: t.name, subjectId: t.subject_id, description: t.description, duration: t.duration, questions });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;

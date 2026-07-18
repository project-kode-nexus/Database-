const express = require('express');
const crypto = require('crypto');
const { query, run } = require('../db/database');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

function newId() { return 'q_' + crypto.randomBytes(6).toString('hex'); }

function enrich(rows) {
  return rows.map(r => ({
    id: r.id, q: r.q, options: JSON.parse(r.options_json), correct: r.correct,
    explanation: r.explanation, code: r.code || null, difficulty: r.difficulty,
    subject: r.subject_name, subjectId: r.subject_id, subjectAccent: r.subject_accent,
    chapter: r.chapter_name, chapterId: r.chapter_id, topic: r.topic_name, topicId: r.topic_id,
  }));
}

const JOIN_SQL = `
  SELECT q.*, top.name as topic_name, top.id as topic_id, ch.name as chapter_name, ch.id as chapter_id,
         sub.name as subject_name, sub.id as subject_id, sub.accent as subject_accent
  FROM questions q
  JOIN topics top ON q.topic_id = top.id
  JOIN chapters ch ON top.chapter_id = ch.id
  JOIN subjects sub ON ch.subject_id = sub.id
`;

// GET /api/questions?topicId=&subjectId=
router.get('/', (req, res) => {
  try {
    const { topicId, subjectId } = req.query;
    let sql = JOIN_SQL;
    const params = [];
    if (topicId) { sql += ' WHERE q.topic_id = ?'; params.push(topicId); }
    else if (subjectId) { sql += ' WHERE sub.id = ?'; params.push(subjectId); }
    res.json(enrich(query(sql, params)));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/questions/all  (admin listing)
router.get('/all', auth, adminOnly, (req, res) => {
  try { res.json(enrich(query(JOIN_SQL))); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/questions  (admin create)
router.post('/', auth, adminOnly, (req, res) => {
  try {
    const { topicId, q, options, correct, explanation, code, difficulty } = req.body || {};
    if (!topicId || !q || !Array.isArray(options) || options.length < 2 || correct === undefined) {
      return res.status(400).json({ error: 'topicId, q, options[] and correct are required.' });
    }
    const [topic] = query('SELECT id FROM topics WHERE id = ?', [topicId]);
    if (!topic) return res.status(404).json({ error: 'Topic not found.' });

    const id = newId();
    run(
      'INSERT INTO questions (id, topic_id, q, options_json, correct, explanation, code, difficulty) VALUES (?,?,?,?,?,?,?,?)',
      [id, topicId, q, JSON.stringify(options), Number(correct), explanation || '', code || null, difficulty || 'medium']
    );
    const [row] = enrich(query(JOIN_SQL + ' WHERE q.id = ?', [id]));
    res.status(201).json(row);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PATCH /api/questions/:id  (admin update)
router.patch('/:id', auth, adminOnly, (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = query('SELECT * FROM questions WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Question not found.' });

    const { q, options, correct, explanation, code, difficulty } = req.body || {};
    run(
      'UPDATE questions SET q = ?, options_json = ?, correct = ?, explanation = ?, code = ?, difficulty = ? WHERE id = ?',
      [
        q ?? existing.q,
        options ? JSON.stringify(options) : existing.options_json,
        correct !== undefined ? Number(correct) : existing.correct,
        explanation ?? existing.explanation,
        code !== undefined ? code : existing.code,
        difficulty ?? existing.difficulty,
        id,
      ]
    );
    const [row] = enrich(query(JOIN_SQL + ' WHERE q.id = ?', [id]));
    res.json(row);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/questions/:id  (admin delete)
router.delete('/:id', auth, adminOnly, (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = query('SELECT id FROM questions WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Question not found.' });
    run('DELETE FROM questions WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;

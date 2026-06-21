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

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

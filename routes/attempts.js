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

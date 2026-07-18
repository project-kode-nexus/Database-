// ==========================================================================
// SEED — populates subjects/chapters/topics/questions/mock_tests and two
// demo accounts. Reuses the exact same content module the frontend ships
// (js/content-data.js) via dynamic import, so the backend question bank
// never drifts out of sync with the offline/local version.
// ==========================================================================

require('dotenv').config();
const bcrypt = require('bcryptjs');
const path = require('path');
const { pathToFileURL } = require('url');
const { getDb, run, query, flush } = require('../db/database');

async function loadContent() {
  const modUrl = pathToFileURL(path.join(__dirname, '../../js/content-data.js')).href;
  const mod = await import(modUrl);
  return { SUBJECTS: mod.SUBJECTS, MOCK_TESTS: mod.MOCK_TESTS };
}

async function seed() {
  await getDb();
  const { SUBJECTS, MOCK_TESTS } = await loadContent();

  console.log('Clearing existing content tables…');
  run('DELETE FROM questions');
  run('DELETE FROM topics');
  run('DELETE FROM chapters');
  run('DELETE FROM subjects');
  run('DELETE FROM mock_tests');

  console.log('Seeding subjects → chapters → topics → questions…');
  let subjectOrder = 0;
  for (const s of SUBJECTS) {
    run('INSERT INTO subjects (id, name, icon, accent, tagline, description, order_no) VALUES (?,?,?,?,?,?,?)',
      [s.id, s.name, s.icon, s.accent, s.tagline, s.description, subjectOrder++]);

    let chapterOrder = 0;
    for (const c of s.chapters) {
      run('INSERT INTO chapters (id, subject_id, name, order_no) VALUES (?,?,?,?)',
        [c.id, s.id, c.name, chapterOrder++]);

      let topicOrder = 0;
      for (const t of c.topics) {
        run('INSERT INTO topics (id, chapter_id, name, order_no) VALUES (?,?,?,?)',
          [t.id, c.id, t.name, topicOrder++]);

        for (const q of t.questions) {
          run(
            'INSERT INTO questions (id, topic_id, q, options_json, correct, explanation, code, difficulty) VALUES (?,?,?,?,?,?,?,?)',
            [q.id, t.id, q.q, JSON.stringify(q.options), q.correct, q.explanation, q.code || null, q.difficulty || 'medium']
          );
        }
      }
    }
  }

  console.log('Seeding mock tests…');
  for (const t of MOCK_TESTS) {
    run('INSERT INTO mock_tests (id, name, subject_id, description, duration, question_ids_json) VALUES (?,?,?,?,?,?)',
      [t.id, t.name, t.subjectId, t.description, t.duration, JSON.stringify(t.questionIds)]);
  }

  console.log('Seeding demo accounts…');
  const existingDemo = query('SELECT id FROM users WHERE email = ?', ['demo@kodenexus.dev']);
  if (!existingDemo.length) {
    const demoHash = await bcrypt.hash('demo1234', 10);
    run('INSERT INTO users (id, name, email, password, role, created_at) VALUES (?,?,?,?,?,?)',
      ['u_demo', 'Nox', 'demo@kodenexus.dev', demoHash, 'student', Date.now() - 1000 * 60 * 60 * 24 * 21]);
  }
  const existingAdmin = query('SELECT id FROM users WHERE email = ?', ['admin@kodenexus.dev']);
  if (!existingAdmin.length) {
    const adminHash = await bcrypt.hash('admin1234', 10);
    run('INSERT INTO users (id, name, email, password, role, created_at) VALUES (?,?,?,?,?,?)',
      ['u_admin', 'Admin', 'admin@kodenexus.dev', adminHash, 'admin', Date.now() - 1000 * 60 * 60 * 24 * 60]);
  }

  flush(); // persist all seeded data to disk immediately

  const counts = {
    subjects: query('SELECT COUNT(*) as n FROM subjects')[0].n,
    chapters: query('SELECT COUNT(*) as n FROM chapters')[0].n,
    topics: query('SELECT COUNT(*) as n FROM topics')[0].n,
    questions: query('SELECT COUNT(*) as n FROM questions')[0].n,
    mockTests: query('SELECT COUNT(*) as n FROM mock_tests')[0].n,
    users: query('SELECT COUNT(*) as n FROM users')[0].n,
  };
  console.log('Seed complete:', counts);
  console.log('\nDemo login   → demo@kodenexus.dev / demo1234');
  console.log('Admin login  → admin@kodenexus.dev / admin1234');
}

seed().then(() => process.exit(0)).catch(err => { console.error('Seed failed:', err); process.exit(1); });

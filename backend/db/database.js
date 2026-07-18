const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'kodenexus.db');

let db = null;
let saveTimer = null;

async function getDb() {
  if (db) return db;

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Debounced save — sql.js has no native fs binding, so we persist the
  // whole DB to disk after writes. Debounce avoids thrashing disk on
  // rapid successive writes (e.g. seeding).
  db.save = () => {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const data = db.export();
      fs.writeFileSync(DB_PATH, Buffer.from(data));
    }, 150);
  };
  db.saveNow = () => {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    const data = db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  };

  initSchema();
  return db;
}

function initSchema() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id         TEXT PRIMARY KEY,
      name       TEXT NOT NULL,
      email      TEXT NOT NULL UNIQUE,
      password   TEXT NOT NULL,
      role       TEXT NOT NULL DEFAULT 'student',
      created_at INTEGER DEFAULT (strftime('%s','now') * 1000)
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id       TEXT PRIMARY KEY,
      name     TEXT NOT NULL,
      icon     TEXT,
      accent   TEXT,
      tagline  TEXT,
      description TEXT,
      order_no INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS chapters (
      id         TEXT PRIMARY KEY,
      subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      name       TEXT NOT NULL,
      order_no   INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS topics (
      id         TEXT PRIMARY KEY,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      name       TEXT NOT NULL,
      order_no   INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS questions (
      id          TEXT PRIMARY KEY,
      topic_id    TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      q           TEXT NOT NULL,
      options_json TEXT NOT NULL,
      correct     INTEGER NOT NULL,
      explanation TEXT,
      code        TEXT,
      difficulty  TEXT NOT NULL DEFAULT 'medium',
      created_at  INTEGER DEFAULT (strftime('%s','now') * 1000)
    );

    CREATE TABLE IF NOT EXISTS mock_tests (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      subject_id  TEXT REFERENCES subjects(id),
      description TEXT,
      duration    INTEGER NOT NULL,
      question_ids_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS attempts (
      id           TEXT PRIMARY KEY,
      user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mode         TEXT NOT NULL,
      subject_id   TEXT,
      subject      TEXT,
      topic_id     TEXT,
      topic        TEXT,
      chapter_id   TEXT,
      test_id      TEXT,
      test_name    TEXT,
      answers_json TEXT NOT NULL,
      correct_count INTEGER NOT NULL,
      total_count   INTEGER NOT NULL,
      accuracy      INTEGER NOT NULL,
      started_at    INTEGER,
      finished_at   INTEGER,
      submitted_at  INTEGER NOT NULL,
      auto_submitted INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL,
      created_at  INTEGER DEFAULT (strftime('%s','now') * 1000),
      PRIMARY KEY (user_id, question_id)
    );

    CREATE INDEX IF NOT EXISTS idx_chapters_subject ON chapters(subject_id);
    CREATE INDEX IF NOT EXISTS idx_topics_chapter ON topics(chapter_id);
    CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic_id);
    CREATE INDEX IF NOT EXISTS idx_attempts_user ON attempts(user_id);
    CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);
  `);

  db.saveNow();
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
  db.save();
  return true;
}

function runNow(sql, params = []) {
  db.run(sql, params);
  db.saveNow();
  return true;
}

module.exports = { getDb, query, run, runNow, flush: () => db && db.saveNow() };

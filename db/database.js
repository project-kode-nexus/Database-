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

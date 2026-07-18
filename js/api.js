// ==========================================================================
// API — unified data layer. Two adapters (local / remote), one interface.
// The rest of the app never knows or cares which one is active.
// ==========================================================================

import { SUBJECTS, ALL_QUESTIONS, MOCK_TESTS, qById } from './content-data.js';
import { db, ensureSeedUsers, getSession, setSession } from './store.js';

const CONFIG = window.KN_CONFIG || {};
export const API_BASE = (CONFIG.API_BASE || '').replace(/\/$/, '');

class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

/* --------------------------------------------------------------------- *
 * LOCAL CONTENT MIRROR
 * A deep copy of the static content lives in localStorage so admin CRUD
 * can mutate it and have changes survive reloads, without touching the
 * shipped module data.
 * --------------------------------------------------------------------- */
const CONTENT_KEY = 'kn:content';

function seedContent() {
  const existing = db.readJSON(CONTENT_KEY, null);
  if (existing) return existing;
  const clone = JSON.parse(JSON.stringify(SUBJECTS));
  db.writeJSON(CONTENT_KEY, clone);
  return clone;
}
function getContent() { return seedContent(); }
function saveContent(subjects) { db.writeJSON(CONTENT_KEY, subjects); }

function flattenQuestions(subjects) {
  return subjects.flatMap(s => s.chapters.flatMap(c => c.topics.flatMap(t =>
    t.questions.map(q => ({ ...q, subject: s.name, subjectId: s.id, subjectAccent: s.accent, chapter: c.name, chapterId: c.id, topic: t.name, topicId: t.id }))
  )));
}

/* --------------------------------------------------------------------- *
 * LOCAL ADAPTER (localStorage-backed, zero network)
 * --------------------------------------------------------------------- */
const local = {
  async health() { return true; },

  async register({ name, email, password }) {
    const users = ensureSeedUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new ApiError('An account with that email already exists.', 409);
    }
    const user = { id: 'u_' + Math.random().toString(36).slice(2, 10), name, email, password, role: 'student', joinedAt: Date.now() };
    users.push(user);
    db.writeJSON(db.keys.users, users);
    setSession(user.id);
    return { user: sanitize(user) };
  },

  async login({ email, password }) {
    const users = ensureSeedUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.password !== password) throw new ApiError('Invalid email or password.', 401);
    setSession(user.id);
    return { user: sanitize(user) };
  },

  async logout() { setSession(null); return true; },

  async getCurrentUser() {
    const session = getSession();
    if (!session) return null;
    const users = ensureSeedUsers();
    const user = users.find(u => u.id === session.userId);
    return user ? sanitize(user) : null;
  },

  async getSubjectsTree() {
    return JSON.parse(JSON.stringify(getContent()));
  },

  async getTopicQuestions(topicId) {
    const subjects = getContent();
    return flattenQuestions(subjects).filter(q => q.topicId === topicId);
  },

  async getSubjectQuestions(subjectId) {
    const subjects = getContent();
    return flattenQuestions(subjects).filter(q => q.subjectId === subjectId);
  },

  async getMockTests() { return MOCK_TESTS; },

  async getMockTest(testId) {
    const test = MOCK_TESTS.find(t => t.id === testId);
    if (!test) throw new ApiError('Mock test not found.', 404);
    const subjects = getContent();
    const pool = flattenQuestions(subjects);
    const questions = test.questionIds.map(id => pool.find(q => q.id === id)).filter(Boolean);
    return { ...test, questions };
  },

  async submitAttempt(userId, payload) {
    const attempts = db.readJSON(db.keys.attempts(userId), []);
    const correctCount = payload.answers.filter(a => a.correct).length;
    const attempt = {
      id: 'a_' + Math.random().toString(36).slice(2, 10),
      ...payload,
      correctCount,
      totalCount: payload.answers.length,
      accuracy: payload.answers.length ? Math.round((correctCount / payload.answers.length) * 100) : 0,
      submittedAt: Date.now(),
    };
    attempts.unshift(attempt);
    db.writeJSON(db.keys.attempts(userId), attempts);
    return attempt;
  },

  async getAttempts(userId) {
    return db.readJSON(db.keys.attempts(userId), []);
  },

  async getAttempt(userId, attemptId) {
    const attempts = db.readJSON(db.keys.attempts(userId), []);
    const found = attempts.find(a => a.id === attemptId);
    if (!found) throw new ApiError('Attempt not found.', 404);
    return found;
  },

  async getBookmarks(userId) {
    const ids = db.readJSON(db.keys.bookmarks(userId), []);
    const subjects = getContent();
    const pool = flattenQuestions(subjects);
    return ids.map(id => pool.find(q => q.id === id)).filter(Boolean);
  },

  async toggleBookmark(userId, questionId) {
    const ids = db.readJSON(db.keys.bookmarks(userId), []);
    const idx = ids.indexOf(questionId);
    if (idx >= 0) ids.splice(idx, 1); else ids.unshift(questionId);
    db.writeJSON(db.keys.bookmarks(userId), ids);
    return idx < 0;
  },

  async isBookmarked(userId, questionId) {
    const ids = db.readJSON(db.keys.bookmarks(userId), []);
    return ids.includes(questionId);
  },

  async getProgressSummary(userId) {
    const attempts = db.readJSON(db.keys.attempts(userId), []);
    return computeProgress(attempts);
  },

  // ---- Admin ----
  async adminListQuestions() {
    return flattenQuestions(getContent());
  },
  async adminCreateQuestion(topicId, data) {
    const subjects = getContent();
    for (const s of subjects) for (const c of s.chapters) for (const t of c.topics) {
      if (t.id === topicId) {
        const q = { id: 'q_' + Math.random().toString(36).slice(2, 10), ...data };
        t.questions.push(q);
        saveContent(subjects);
        return q;
      }
    }
    throw new ApiError('Topic not found.', 404);
  },
  async adminUpdateQuestion(questionId, data) {
    const subjects = getContent();
    for (const s of subjects) for (const c of s.chapters) for (const t of c.topics) {
      const idx = t.questions.findIndex(q => q.id === questionId);
      if (idx >= 0) {
        t.questions[idx] = { ...t.questions[idx], ...data };
        saveContent(subjects);
        return t.questions[idx];
      }
    }
    throw new ApiError('Question not found.', 404);
  },
  async adminDeleteQuestion(questionId) {
    const subjects = getContent();
    for (const s of subjects) for (const c of s.chapters) for (const t of c.topics) {
      const idx = t.questions.findIndex(q => q.id === questionId);
      if (idx >= 0) { t.questions.splice(idx, 1); saveContent(subjects); return true; }
    }
    throw new ApiError('Question not found.', 404);
  },
  async adminListUsers() {
    return ensureSeedUsers().map(sanitize);
  },
};

function sanitize(user) {
  const { password, ...rest } = user;
  return rest;
}

export function computeProgress(attempts) {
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

  // Activity by day (last 28 days)
  const dayMs = 86400000;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const activityByDay = [];
  for (let i = 27; i >= 0; i--) {
    const dayStart = today.getTime() - i * dayMs;
    const dayEnd = dayStart + dayMs;
    const count = attempts.filter(a => a.submittedAt >= dayStart && a.submittedAt < dayEnd).length;
    activityByDay.push({ date: dayStart, count });
  }

  // Streak: consecutive days (from today backwards) with at least one attempt
  let streak = 0;
  for (let i = activityByDay.length - 1; i >= 0; i--) {
    if (activityByDay[i].count > 0) streak++; else break;
  }

  const recentActivity = attempts.slice(0, 8);

  return { totalAttempts, totalCorrect, totalAnswered, accuracy, bySubject, activityByDay, streak, recentActivity };
}

/* --------------------------------------------------------------------- *
 * REMOTE ADAPTER (talks to the real Express + SQLite backend)
 * --------------------------------------------------------------------- */
function authHeaders() {
  const token = sessionStorage.getItem('kn:token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}
async function request(path, { method = 'GET', body, auth = true, timeout = 8000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(auth ? authHeaders() : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    clearTimeout(t);
    const isJSON = res.headers.get('content-type')?.includes('application/json');
    const data = isJSON ? await res.json().catch(() => ({})) : null;
    if (!res.ok) throw new ApiError(data?.error || data?.message || `Request failed (${res.status})`, res.status);
    return data;
  } catch (err) {
    clearTimeout(t);
    if (err.name === 'AbortError') throw new ApiError('Request timed out — server unreachable.', 0);
    throw err;
  }
}

const remote = {
  async health() {
    try { await request('/api/health', { auth: false, timeout: 3000 }); return true; }
    catch { try { await request('/', { auth: false, timeout: 3000 }); return true; } catch { return false; } }
  },
  async register({ name, email, password }) {
    const data = await request('/api/auth/register', { method: 'POST', body: { name, email, password }, auth: false });
    if (data.token) sessionStorage.setItem('kn:token', data.token);
    return data;
  },
  async login({ email, password }) {
    const data = await request('/api/auth/login', { method: 'POST', body: { email, password }, auth: false });
    if (data.token) sessionStorage.setItem('kn:token', data.token);
    return data;
  },
  async logout() { sessionStorage.removeItem('kn:token'); return true; },
  async getCurrentUser() {
    if (!sessionStorage.getItem('kn:token')) return null;
    try { const data = await request('/api/auth/me'); return data.user || data; }
    catch { return null; }
  },
  async getSubjectsTree() { return request('/api/exams/tree'); },
  async getTopicQuestions(topicId) { return request(`/api/questions?topicId=${encodeURIComponent(topicId)}`); },
  async getSubjectQuestions(subjectId) { return request(`/api/questions?subjectId=${encodeURIComponent(subjectId)}`); },
  async getMockTests() { return request('/api/exams/mock-tests'); },
  async getMockTest(id) { return request(`/api/exams/mock-tests/${encodeURIComponent(id)}`); },
  async submitAttempt(_userId, payload) { return request('/api/attempts', { method: 'POST', body: payload }); },
  async getAttempts() { return request('/api/attempts'); },
  async getAttempt(_userId, id) { return request(`/api/attempts/${encodeURIComponent(id)}`); },
  async getBookmarks() { return request('/api/attempts/bookmarks'); },
  async toggleBookmark(_userId, questionId) { const data = await request('/api/attempts/bookmarks/toggle', { method: 'POST', body: { questionId } }); return !!data.bookmarked; },
  async isBookmarked(_userId, questionId) {
    try { const list = await request('/api/attempts/bookmarks'); return list.some(q => q.id === questionId); }
    catch { return false; }
  },
  async getProgressSummary() { return request('/api/attempts/progress'); },
  async adminListQuestions() { return request('/api/questions/all'); },
  async adminCreateQuestion(topicId, data) { return request('/api/questions', { method: 'POST', body: { topicId, ...data } }); },
  async adminUpdateQuestion(id, data) { return request(`/api/questions/${id}`, { method: 'PATCH', body: data }); },
  async adminDeleteQuestion(id) { return request(`/api/questions/${id}`, { method: 'DELETE' }); },
  async adminListUsers() { return request('/api/auth/users'); },
};

/* --------------------------------------------------------------------- *
 * PUBLIC UNIFIED API
 * --------------------------------------------------------------------- */
let mode = 'local'; // 'local' | 'remote'
let detected = false;

export async function detectBackend() {
  if (detected) return mode;
  detected = true;
  if (!API_BASE) { mode = 'local'; return mode; }
  const cached = sessionStorage.getItem('kn:connMode');
  if (cached === 'remote' || cached === 'local') { mode = cached; return mode; }
  const ok = await remote.health();
  mode = ok ? 'remote' : 'local';
  sessionStorage.setItem('kn:connMode', mode);
  return mode;
}

export function getMode() { return mode; }
export function forceMode(next) { mode = next; sessionStorage.setItem('kn:connMode', next); }

function adapter() { return mode === 'remote' ? remote : local; }

export const api = {
  async init() { await detectBackend(); return mode; },
  ping: () => adapter().health(),

  register: (payload) => adapter().register(payload),
  login: (payload) => adapter().login(payload),
  logout: () => adapter().logout(),
  getCurrentUser: () => adapter().getCurrentUser(),

  getSubjectsTree: () => adapter().getSubjectsTree(),
  getTopicQuestions: (topicId) => adapter().getTopicQuestions(topicId),
  getSubjectQuestions: (subjectId) => adapter().getSubjectQuestions(subjectId),
  getMockTests: () => adapter().getMockTests(),
  getMockTest: (id) => adapter().getMockTest(id),

  submitAttempt: (userId, payload) => adapter().submitAttempt(userId, payload),
  getAttempts: (userId) => adapter().getAttempts(userId),
  getAttempt: (userId, id) => adapter().getAttempt(userId, id),

  getBookmarks: (userId) => adapter().getBookmarks(userId),
  toggleBookmark: (userId, qid) => adapter().toggleBookmark(userId, qid),
  isBookmarked: (userId, qid) => adapter().isBookmarked(userId, qid),

  getProgressSummary: (userId) => adapter().getProgressSummary(userId),

  adminListQuestions: () => adapter().adminListQuestions(),
  adminCreateQuestion: (topicId, data) => adapter().adminCreateQuestion(topicId, data),
  adminUpdateQuestion: (id, data) => adapter().adminUpdateQuestion(id, data),
  adminDeleteQuestion: (id) => adapter().adminDeleteQuestion(id),
  adminListUsers: () => adapter().adminListUsers(),
};

export { ApiError };

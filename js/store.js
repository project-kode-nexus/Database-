// ==========================================================================
// STORE — tiny reactive state container + localStorage persistence
// ==========================================================================

const NS = 'kn'; // localStorage key namespace for Kode Nexus

const keys = {
  users: `${NS}:users`,
  session: `${NS}:session`,
  attempts: uid => `${NS}:attempts:${uid}`,
  bookmarks: uid => `${NS}:bookmarks:${uid}`,
  progress: uid => `${NS}:progress:${uid}`,
  connMode: `${NS}:connMode`,
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full/blocked — degrade silently */ }
}

// ---- Minimal pub/sub state container ----
class Store {
  constructor(initial) {
    this._state = initial;
    this._listeners = new Set();
  }
  get state() { return this._state; }
  set(patch) {
    this._state = typeof patch === 'function' ? patch(this._state) : { ...this._state, ...patch };
    this._listeners.forEach(fn => fn(this._state));
  }
  subscribe(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }
}

export const store = new Store({
  user: null,          // { id, name, email, role, joinedAt }
  connMode: 'local',    // 'local' | 'remote'
  quizSession: null,    // active quiz/mock-test runtime state
  route: '#/',
});

export const db = { keys, readJSON, writeJSON };

// ---- Seed a couple of demo accounts on first run (local mode) ----
export function ensureSeedUsers() {
  const users = readJSON(keys.users, null);
  if (users) return users;
  const seeded = [
    { id: 'u_demo', name: 'Nox', email: 'demo@kodenexus.dev', password: 'demo1234', role: 'student', joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 21 },
    { id: 'u_admin', name: 'Admin', email: 'admin@kodenexus.dev', password: 'admin1234', role: 'admin', joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 60 },
  ];
  writeJSON(keys.users, seeded);
  return seeded;
}

export function getSession() {
  return readJSON(keys.session, null);
}
export function setSession(userId) {
  writeJSON(keys.session, userId ? { userId, at: Date.now() } : null);
}

// ==========================================================================
// MAIN — app bootstrap, route table, auth guards
// ==========================================================================

import { register, start, navigate, notFound } from './router.js';
import { store, ensureSeedUsers } from './store.js';
import { api } from './api.js';
import { icon } from './ui.js';

import { renderLanding } from './views/landing.js';
import { renderLogin, renderSignup } from './views/auth.js';
import { renderDashboard } from './views/dashboard.js';
import { renderPractice } from './views/practice.js';
import { renderQuiz } from './views/quiz.js';
import { renderMockTestList, renderMockTestRunner } from './views/mocktest.js';
import { renderResults } from './views/results.js';
import { renderBookmarks } from './views/bookmarks.js';
import { renderHistory } from './views/history.js';
import { renderProgress } from './views/progress.js';
import { renderProfile } from './views/profile.js';
import { renderAdmin } from './views/admin.js';

const appRoot = document.getElementById('app-root');

async function requireGuest() {
  if (store.state.user) { navigate('#/dashboard'); return false; }
  return true;
}
async function requireAuth() {
  if (!store.state.user) { navigate('#/login'); return false; }
  return true;
}
async function requireAdmin() {
  if (!store.state.user) { navigate('#/login'); return false; }
  if (store.state.user.role !== 'admin') { navigate('#/dashboard'); return false; }
  return true;
}

function wireRoutes() {
  register('/', async () => {
    if (store.state.user) { navigate('#/dashboard'); return; }
    renderLanding(appRoot);
  });
  register('/login', (p, q) => renderLogin(appRoot, p, q), requireGuest);
  register('/signup', (p, q) => renderSignup(appRoot, p, q), requireGuest);

  register('/dashboard', (p, q) => renderDashboard(appRoot, p, q), requireAuth);
  register('/practice', (p, q) => renderPractice(appRoot, p, q), requireAuth);
  register('/quiz', (p, q) => renderQuiz(appRoot, p, q), requireAuth);
  register('/mock-tests', (p, q) => renderMockTestList(appRoot, p, q), requireAuth);
  register('/mock-test', (p, q) => renderMockTestRunner(appRoot, p, q), requireAuth);
  register('/results', (p, q) => renderResults(appRoot, p, q), requireAuth);
  register('/bookmarks', (p, q) => renderBookmarks(appRoot, p, q), requireAuth);
  register('/history', (p, q) => renderHistory(appRoot, p, q), requireAuth);
  register('/progress', (p, q) => renderProgress(appRoot, p, q), requireAuth);
  register('/profile', (p, q) => renderProfile(appRoot, p, q), requireAuth);
  register('/admin', (p, q) => renderAdmin(appRoot, p, q), requireAdmin);

  notFound(() => {
    appRoot.innerHTML = `
      <div style="min-height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:16px; text-align:center; padding:24px;">
        <div class="mono" style="font-size:5rem; font-weight:700; background:var(--grad-text); -webkit-background-clip:text; background-clip:text; color:transparent;">404</div>
        <p style="color:var(--text-secondary);">That page doesn't exist.</p>
        <a href="#/" class="btn btn-primary">${icon('arrowLeft', { size: 15 })}Back home</a>
      </div>`;
  });
}

async function bootstrap() {
  ensureSeedUsers();
  await api.init();

  try {
    const user = await api.getCurrentUser();
    if (user) store.set({ user });
  } catch { /* no valid session — proceed logged out */ }

  wireRoutes();
  start();
}

bootstrap();

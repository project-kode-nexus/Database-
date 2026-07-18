// ==========================================================================
// PRACTICE VIEW — subject -> chapter -> topic browser
// ==========================================================================

import { icon } from '../ui.js';
import { api } from '../api.js';
import { store } from '../store.js';
import { mountAppShell } from './shell.js';
import { navigate } from '../router.js';

function accentColor(accent) {
  if (accent === 'violet') return 'var(--violet-500)';
  if (accent === 'success') return 'var(--success)';
  return 'var(--amber-500)';
}

export async function renderPractice(root, params, query) {
  const inner = mountAppShell('practice', { title: 'Practice', crumb: 'Browse by subject' });
  inner.innerHTML = `<div class="skeleton" style="height:400px;"></div>`;

  const [subjects, attempts] = await Promise.all([
    api.getSubjectsTree(),
    api.getAttempts(store.state.user.id),
  ]);

  const activeSubjectId = query.s || subjects[0]?.id;
  const activeSubject = subjects.find(s => s.id === activeSubjectId) || subjects[0];
  const activeChapterId = query.c || null;
  const activeChapter = activeChapterId ? activeSubject?.chapters.find(c => c.id === activeChapterId) : null;

  // topic accuracy lookup from attempts
  const topicStats = {};
  attempts.forEach(a => {
    if (!a.topicId) return;
    topicStats[a.topicId] = topicStats[a.topicId] || { correct: 0, total: 0, attempts: 0 };
    topicStats[a.topicId].correct += a.correctCount;
    topicStats[a.topicId].total += a.totalCount;
    topicStats[a.topicId].attempts += 1;
  });

  const tabsHTML = subjects.map(s => `
    <button class="subject-tab ${s.id === activeSubject.id ? 'is-active' : ''}" data-subject="${s.id}">
      ${icon(s.icon, { size: 15 })}${s.name}
    </button>`).join('');

  let bodyHTML;
  if (!activeChapter) {
    bodyHTML = `
      <p style="color:var(--text-secondary); max-width:60ch; margin-bottom:24px;">${activeSubject.description}</p>
      <div class="chapter-list">
        ${activeSubject.chapters.map((c, i) => {
          const topicCount = c.topics.length;
          const qCount = c.topics.reduce((n, t) => n + t.questions.length, 0);
          return `
          <div class="card card-hover chapter-item" data-chapter="${c.id}">
            <div class="chapter-num mono">${String(i + 1).padStart(2, '0')}</div>
            <div class="chapter-info">
              <div class="chapter-name">${c.name}</div>
              <div class="chapter-meta">${topicCount} topics · ${qCount} questions</div>
            </div>
            <div class="chapter-chevron">${icon('chevronRight', { size: 20 })}</div>
          </div>`;
        }).join('')}
      </div>`;
  } else {
    bodyHTML = `
      <button class="btn btn-ghost btn-sm" id="back-to-chapters" style="margin-bottom:20px;">${icon('arrowLeft', { size: 15 })}${activeSubject.name}</button>
      <h2 style="font-size:var(--fs-display-sm); margin-bottom:20px;">${activeChapter.name}</h2>
      <div class="topic-grid">
        ${activeChapter.topics.map(t => {
          const stat = topicStats[t.id];
          const pct = stat && stat.total ? Math.round((stat.correct / stat.total) * 100) : null;
          return `
          <div class="card topic-card">
            <div class="topic-card-top">
              <div>
                <div class="topic-name">${t.name}</div>
                <div class="topic-meta">${t.questions.length} questions</div>
              </div>
              ${pct !== null ? `<span class="badge ${pct >= 70 ? 'badge-success' : pct >= 40 ? 'badge-amber' : 'badge-danger'}">${pct}%</span>` : `<span class="badge">New</span>`}
            </div>
            <div class="topic-actions">
              <a href="#/quiz?topic=${t.id}" class="btn btn-primary btn-sm">${icon('play', { size: 14 })}Practice</a>
            </div>
          </div>`;
        }).join('')}
      </div>`;
  }

  inner.innerHTML = `
    <div class="subject-tabs" id="subject-tabs">${tabsHTML}</div>
    <div id="practice-body">${bodyHTML}</div>`;

  inner.querySelectorAll('[data-subject]').forEach(btn => {
    btn.addEventListener('click', () => navigate(`#/practice?s=${btn.dataset.subject}`));
  });
  inner.querySelectorAll('[data-chapter]').forEach(row => {
    row.addEventListener('click', () => navigate(`#/practice?s=${activeSubject.id}&c=${row.dataset.chapter}`));
  });
  inner.querySelector('#back-to-chapters')?.addEventListener('click', () => navigate(`#/practice?s=${activeSubject.id}`));
}

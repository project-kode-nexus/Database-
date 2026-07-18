// ==========================================================================
// RESULTS VIEW — score summary + per-question review
// ==========================================================================

import { icon, formatDuration, escapeHTML } from '../ui.js';
import { api } from '../api.js';
import { store } from '../store.js';
import { mountAppShell, setTopbar } from './shell.js';
import { donutChart } from '../charts.js';
import { navigate } from '../router.js';
import { qById } from '../content-data.js';

function verdict(pct) {
  if (pct >= 90) return { label: 'Outstanding work.', color: 'var(--success)' };
  if (pct >= 70) return { label: 'Solid performance.', color: 'var(--success)' };
  if (pct >= 50) return { label: 'Good effort — a few gaps to close.', color: 'var(--amber-300)' };
  return { label: 'Worth another pass on this topic.', color: 'var(--danger)' };
}

export async function renderResults(root, params, query) {
  const attemptId = query.attempt;
  const inner = mountAppShell('practice', { title: 'Results', crumb: 'Session summary' });
  inner.innerHTML = `<div class="skeleton" style="height:500px;"></div>`;

  const user = store.state.user;
  const attempt = await api.getAttempt(user.id, attemptId);
  setTopbar('Results', attempt.topic || attempt.testName || 'Session summary');

  const v = verdict(attempt.accuracy);
  const timeTaken = attempt.finishedAt && attempt.startedAt ? Math.round((attempt.finishedAt - attempt.startedAt) / 1000) : null;

  inner.innerHTML = `
    <div class="card result-hero reveal is-visible">
      <div class="result-ring-wrap">
        ${donutChart({ percent: attempt.accuracy, color: attempt.accuracy >= 70 ? 'var(--success)' : attempt.accuracy >= 40 ? 'var(--amber-500)' : 'var(--danger)' })}
        <div style="position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center;">
          <div class="result-score-big">${attempt.accuracy}%</div>
          <div class="result-score-sub">accuracy</div>
        </div>
      </div>
      <div class="result-verdict" style="color:${v.color};">${v.label}</div>
      <p style="color:var(--text-muted);">${attempt.topic || attempt.testName || attempt.subject || 'Practice session'}</p>
      <div class="result-stats-row">
        <div class="result-stat"><div class="result-stat-num" style="color:var(--success);">${attempt.correctCount}</div><div class="result-stat-label">Correct</div></div>
        <div class="result-stat"><div class="result-stat-num" style="color:var(--danger);">${attempt.totalCount - attempt.correctCount}</div><div class="result-stat-label">Incorrect</div></div>
        <div class="result-stat"><div class="result-stat-num">${attempt.totalCount}</div><div class="result-stat-label">Total</div></div>
        ${timeTaken !== null ? `<div class="result-stat"><div class="result-stat-num mono">${formatDuration(timeTaken)}</div><div class="result-stat-label">Time taken</div></div>` : ''}
      </div>
      <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
        <a href="#/practice" class="btn btn-secondary">${icon('book', { size: 15 })}Practice more</a>
        <a href="#/dashboard" class="btn btn-primary">${icon('dashboard', { size: 15 })}Back to dashboard</a>
      </div>
    </div>

    <div class="card panel" style="margin-top:20px;">
      <div class="panel-head"><div class="panel-title">Answer review</div></div>
      <div id="review-list"></div>
    </div>`;

  const list = document.getElementById('review-list');
  list.innerHTML = attempt.answers.map((a, i) => {
    const q = qById(a.questionId);
    if (!q) return '';
    const status = a.selectedIndex === null || a.selectedIndex === undefined ? 'skipped' : a.correct ? 'correct' : 'incorrect';
    const statusIcon = status === 'correct' ? 'check' : status === 'incorrect' ? 'x' : 'info';
    return `
      <div class="review-item" style="border-bottom:1px solid var(--bg-hairline);">
        <div class="review-status-icon ${status}">${icon(statusIcon, { size: 14 })}</div>
        <div class="review-body">
          <div class="review-q">${i + 1}. ${escapeHTML(q.q)}</div>
          ${status !== 'skipped' ? `<div class="review-answer-line">Your answer: <strong style="color:${a.correct ? 'var(--success)' : 'var(--danger)'}">${escapeHTML(q.options[a.selectedIndex])}</strong></div>` : `<div class="review-answer-line">Not answered</div>`}
          ${status !== 'correct' ? `<div class="review-answer-line">Correct answer: <strong style="color:var(--success)">${escapeHTML(q.options[q.correct])}</strong></div>` : ''}
          <div class="review-answer-line" style="margin-top:6px; color:var(--text-secondary);">${escapeHTML(q.explanation)}</div>
        </div>
      </div>`;
  }).join('');
}

// ==========================================================================
// HISTORY VIEW — past sessions table
// ==========================================================================

import { icon, formatDateTime } from '../ui.js';
import { api } from '../api.js';
import { store } from '../store.js';
import { mountAppShell } from './shell.js';

export async function renderHistory(root) {
  const inner = mountAppShell('history', { title: 'History', crumb: 'Every session you have run' });
  inner.innerHTML = `<div class="skeleton" style="height:400px;"></div>`;

  const user = store.state.user;
  const attempts = await api.getAttempts(user.id);

  if (!attempts.length) {
    inner.innerHTML = `
      <div class="empty-state">
        ${icon('history', { size: 36 })}
        <p>No sessions yet. Your practice and mock test history will show up here.</p>
        <a href="#/practice" class="btn btn-primary btn-sm" style="margin-top:12px;">Start practicing</a>
      </div>`;
    return;
  }

  inner.innerHTML = `
    <div class="card" style="overflow-x:auto;">
      <table class="data-table">
        <thead><tr>
          <th>Session</th><th>Type</th><th>Score</th><th>Accuracy</th><th>Date</th><th></th>
        </tr></thead>
        <tbody>
          ${attempts.map(a => `
            <tr>
              <td>${a.topic || a.testName || a.subject || 'Practice session'}</td>
              <td><span class="badge ${a.mode === 'mocktest' ? 'badge-violet' : 'badge-amber'}">${a.mode === 'mocktest' ? 'Mock test' : 'Practice'}</span></td>
              <td class="mono">${a.correctCount}/${a.totalCount}</td>
              <td style="color:${a.accuracy >= 70 ? 'var(--success)' : a.accuracy >= 40 ? 'var(--amber-300)' : 'var(--danger)'}; font-weight:600;">${a.accuracy}%</td>
              <td style="color:var(--text-muted);">${formatDateTime(a.submittedAt)}</td>
              <td><a href="#/results?attempt=${a.id}" class="btn btn-ghost btn-sm">Review${icon('chevronRight', { size: 14 })}</a></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

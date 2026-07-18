// ==========================================================================
// PROGRESS VIEW — analytics: trend, subject breakdown, streak
// ==========================================================================

import { icon } from '../ui.js';
import { api } from '../api.js';
import { store } from '../store.js';
import { mountAppShell } from './shell.js';
import { sparkline, barChart, heatCells } from '../charts.js';

export async function renderProgress(root) {
  const inner = mountAppShell('progress', { title: 'Progress', crumb: 'Your mastery over time' });
  inner.innerHTML = `<div class="skeleton" style="height:500px;"></div>`;

  const user = store.state.user;
  const [progress, subjects] = await Promise.all([api.getProgressSummary(user.id), api.getSubjectsTree()]);

  const trendValues = (progress.activityByDay || []).map(d => d.count);
  const bySubjectArr = Object.values(progress.bySubject || {}).map(s => {
    const subj = subjects.find(x => x.id === s.subjectId);
    return { label: subj?.id?.slice(0, 4).toUpperCase() || 'MIX', value: s.total ? Math.round((s.correct / s.total) * 100) : 0, name: subj?.name || 'Mixed', color: subj?.accent === 'violet' ? 'var(--violet-500)' : subj?.accent === 'success' ? 'var(--success)' : 'var(--amber-500)' };
  });

  inner.innerHTML = `
    <div class="dash-grid">
      <div class="card kpi-card"><div class="kpi-value">${progress.accuracy}%</div><div class="kpi-label">Overall accuracy</div></div>
      <div class="card kpi-card"><div class="kpi-value">${progress.totalAttempts}</div><div class="kpi-label">Total sessions</div></div>
      <div class="card kpi-card"><div class="kpi-value">${progress.streak}</div><div class="kpi-label">Current streak (days)</div></div>
      <div class="card kpi-card"><div class="kpi-value">${progress.totalAnswered}</div><div class="kpi-label">Questions answered</div></div>
    </div>

    <div class="dash-2col">
      <div class="card panel">
        <div class="panel-head"><div class="panel-title">Activity — last 28 days</div></div>
        <div class="chart-wrap">${sparkline({ values: trendValues, width: 560, height: 90 })}</div>
      </div>
      <div class="card panel">
        <div class="panel-head"><div class="panel-title">Streak calendar</div></div>
        <div class="streak-cal">${heatCells({ values: progress.activityByDay || [] })}</div>
      </div>
    </div>

    <div class="card panel">
      <div class="panel-head"><div class="panel-title">Accuracy by subject</div></div>
      ${bySubjectArr.length ? `
        <div class="chart-wrap">${barChart({ data: bySubjectArr })}</div>
        <div class="chart-legend">${bySubjectArr.map(s => `<div class="legend-item"><span class="legend-dot" style="background:${s.color}"></span>${s.name}</div>`).join('')}</div>
      ` : `<div class="empty-state">${icon('chart', { size: 32 })}<p>Complete a few sessions to unlock analytics.</p></div>`}
    </div>`;
}

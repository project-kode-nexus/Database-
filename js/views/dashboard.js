// ==========================================================================
// DASHBOARD VIEW
// ==========================================================================

import { icon, timeAgo, formatDuration } from '../ui.js';
import { api } from '../api.js';
import { store } from '../store.js';
import { mountAppShell } from './shell.js';
import { heatCells, sparkline } from '../charts.js';

function kpiCard({ iconName, value, label, accent = '' }) {
  return `
    <div class="card kpi-card card-hover">
      <div class="kpi-top">
        <div class="kpi-icon" style="${accent ? `color:var(--${accent}-500)` : ''}">${icon(iconName, { size: 18 })}</div>
      </div>
      <div class="kpi-value">${value}</div>
      <div class="kpi-label">${label}</div>
    </div>`;
}

function activityIcon(mode) {
  if (mode === 'mocktest') return 'clock';
  if (mode === 'topic') return 'target';
  return 'book';
}

export async function renderDashboard(root) {
  const inner = mountAppShell('dashboard', { title: 'Dashboard', crumb: 'Your command center' });
  const user = store.state.user;

  inner.innerHTML = `
    <div class="skeleton" style="height:120px; margin-bottom:20px;"></div>
    <div class="skeleton" style="height:320px;"></div>`;

  const [progress, subjects] = await Promise.all([
    api.getProgressSummary(user.id),
    api.getSubjectsTree(),
  ]);

  const bySubjectArr = Object.values(progress.bySubject || {});
  const topicsSeen = new Set();
  (progress.recentActivity || []).forEach(a => a.topicId && topicsSeen.add(a.topicId));

  // naive recommendation: weakest attempted topic, else first unattempted topic
  let recommendation = null;
  const allTopicsFlat = subjects.flatMap(s => s.chapters.flatMap(c => c.topics.map(t => ({ ...t, subjectId: s.id, subjectName: s.name, chapterName: c.name }))));
  if (allTopicsFlat.length) {
    recommendation = allTopicsFlat.find(t => !topicsSeen.has(t.id)) || allTopicsFlat[0];
  }

  const activityValues = (progress.activityByDay || []).slice(-14).map(d => d.count);

  inner.innerHTML = `
    <div class="reveal is-visible">
      <div class="dash-grid">
        ${kpiCard({ iconName: 'target', value: progress.accuracy + '%', label: 'Overall accuracy', accent: 'amber' })}
        ${kpiCard({ iconName: 'book', value: progress.totalAnswered, label: 'Questions answered', accent: 'violet' })}
        ${kpiCard({ iconName: 'flame', value: progress.streak, label: 'Day streak', accent: 'amber' })}
        ${kpiCard({ iconName: 'trophy', value: progress.totalAttempts, label: 'Sessions completed', accent: 'violet' })}
      </div>

      <div class="dash-2col">
        <div class="card panel">
          <div class="panel-head">
            <div class="panel-title">Recent activity</div>
            <a href="#/history" class="btn btn-ghost btn-sm">View all ${icon('arrowRight', { size: 14 })}</a>
          </div>
          ${progress.recentActivity?.length ? progress.recentActivity.map(a => `
            <div class="activity-row">
              <div class="activity-icon">${icon(activityIcon(a.mode), { size: 16 })}</div>
              <div class="activity-body">
                <div class="activity-title">${a.topic || a.testName || a.subject || 'Practice session'}</div>
                <div class="activity-meta">${timeAgo(a.submittedAt)} · ${a.totalCount} questions</div>
              </div>
              <div class="activity-score" style="color:${a.accuracy >= 70 ? 'var(--success)' : a.accuracy >= 40 ? 'var(--amber-300)' : 'var(--danger)'}">${a.accuracy}%</div>
            </div>`).join('') : `
            <div class="empty-state">
              ${icon('sparkle', { size: 32 })}
              <p>No sessions yet — start your first practice run.</p>
              <a href="#/practice" class="btn btn-primary btn-sm" style="margin-top:12px;">Start practicing</a>
            </div>`}
        </div>

        <div class="card panel">
          <div class="panel-head"><div class="panel-title">Last 28 days</div></div>
          <div class="streak-cal">${heatCells({ values: progress.activityByDay || [] })}</div>
          <div class="chart-legend">
            <div class="legend-item"><span class="legend-dot" style="background:var(--bg-elevated); border:1px solid var(--bg-hairline);"></span>None</div>
            <div class="legend-item"><span class="legend-dot" style="background:var(--amber-500);"></span>Active</div>
          </div>
          ${recommendation ? `
          <div class="sidebar-divider"></div>
          <div class="panel-title" style="margin-bottom:14px;">Recommended next</div>
          <a href="#/quiz?topic=${recommendation.id}" class="recommend-card" style="text-decoration:none;">
            <div class="recommend-icon">${icon('bolt', { size: 18 })}</div>
            <div>
              <div style="font-weight:600; font-size:var(--fs-body-sm); margin-bottom:2px;">${recommendation.name}</div>
              <div style="font-size:var(--fs-caption); color:var(--text-muted);">${recommendation.subjectName} · ${recommendation.chapterName}</div>
            </div>
          </a>` : ''}
        </div>
      </div>

      <div class="dash-2col" style="grid-template-columns: 1fr;">
        <div class="card panel">
          <div class="panel-head">
            <div class="panel-title">Accuracy by subject</div>
          </div>
          ${bySubjectArr.length ? `
          <div style="display:flex; flex-direction:column; gap:16px;">
            ${bySubjectArr.map(s => {
              const subj = subjects.find(x => x.id === s.subjectId);
              const pct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
              return `
              <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:var(--fs-body-sm);">
                  <span>${subj?.name || 'Mixed practice'}</span>
                  <span class="mono" style="color:var(--text-muted);">${pct}%</span>
                </div>
                <div class="progress-track"><div class="progress-fill ${subj?.accent === 'violet' ? 'violet' : ''}" style="width:${pct}%"></div></div>
              </div>`;
            }).join('')}
          </div>` : `<div class="empty-state">${icon('chart', { size: 32 })}<p>Complete a session to see your subject breakdown.</p></div>`}
        </div>
      </div>
    </div>`;
}

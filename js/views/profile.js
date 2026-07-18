// ==========================================================================
// PROFILE VIEW
// ==========================================================================

import { icon, initials, formatDate, toast, confirmDialog } from '../ui.js';
import { api, getMode, API_BASE } from '../api.js';
import { store } from '../store.js';
import { mountAppShell } from './shell.js';
import { navigate } from '../router.js';
import { db } from '../store.js';

export async function renderProfile(root) {
  const inner = mountAppShell('profile', { title: 'Profile', crumb: 'Account & preferences' });
  const user = store.state.user;
  const mode = getMode();

  inner.innerHTML = `
    <div class="app-content-narrow">
      <div class="card panel" style="margin-bottom:20px;">
        <div style="display:flex; align-items:center; gap:18px; margin-bottom:8px;">
          <div class="avatar" style="width:64px; height:64px; font-size:1.4rem;">${initials(user.name)}</div>
          <div>
            <div style="font-family:var(--font-display); font-size:1.3rem; font-weight:700;">${user.name}</div>
            <div style="color:var(--text-muted); font-size:var(--fs-body-sm);">${user.email}</div>
          </div>
          <span class="badge ${user.role === 'admin' ? 'badge-violet' : 'badge-amber'}" style="margin-left:auto;">${user.role === 'admin' ? 'Administrator' : 'Student'}</span>
        </div>
        <div style="color:var(--text-muted); font-size:var(--fs-caption); margin-top:10px;">Member since ${user.joinedAt ? formatDate(user.joinedAt) : '—'}</div>
      </div>

      <div class="card panel" style="margin-bottom:20px;">
        <div class="panel-head"><div class="panel-title">Connection</div></div>
        <div style="display:flex; align-items:center; justify-content:space-between; padding:14px; border-radius:var(--r-md); background:var(--bg-elevated); border:1px solid var(--bg-hairline-2);">
          <div style="display:flex; align-items:center; gap:12px;">
            ${icon(mode === 'remote' ? 'server' : 'wifi', { size: 20 })}
            <div>
              <div style="font-weight:600; font-size:var(--fs-body-sm);">${mode === 'remote' ? 'Connected to live server' : 'Offline demo mode'}</div>
              <div style="font-size:var(--fs-caption); color:var(--text-muted);">${mode === 'remote' ? 'Your data is stored on the Kode Nexus API and syncs across devices.' : 'All progress is stored in this browser only (localStorage). Nothing leaves your device.'}</div>
            </div>
          </div>
          <div class="conn-pill ${mode === 'remote' ? 'is-live' : 'is-local'}"><span class="conn-dot"></span>${mode === 'remote' ? 'Live' : 'Local'}</div>
        </div>
        ${!API_BASE ? `<p style="font-size:var(--fs-caption); color:var(--text-faint); margin-top:12px;">No backend URL is configured for this deployment, so Kode Nexus runs fully offline. See the README to connect the real API.</p>`
                     : `<button class="btn btn-secondary btn-sm" id="btn-recheck" style="margin-top:14px;">${icon('wifi', { size: 14 })}Recheck server connection</button>`}
      </div>

      <div class="card panel">
        <div class="panel-head"><div class="panel-title" style="color:#ff8595;">Danger zone</div></div>
        <p style="font-size:var(--fs-body-sm); color:var(--text-muted); margin-bottom:16px;">Clear all local progress, attempt history and bookmarks stored in this browser for your account. This cannot be undone.</p>
        <button class="btn btn-danger" id="btn-reset">${icon('trash', { size: 15 })}Reset my local data</button>
      </div>
    </div>`;

  document.getElementById('btn-recheck')?.addEventListener('click', () => {
    sessionStorage.removeItem('kn:connMode');
    toast('Rechecking connection…', 'default', 1500);
    setTimeout(() => location.reload(), 400);
  });

  document.getElementById('btn-reset').addEventListener('click', async () => {
    const ok = await confirmDialog('This permanently clears your attempts, bookmarks and progress on this device.', { confirmLabel: 'Erase everything' });
    if (!ok) return;
    db.writeJSON(db.keys.attempts(user.id), []);
    db.writeJSON(db.keys.bookmarks(user.id), []);
    toast('Local data cleared.', 'success');
    navigate('#/dashboard');
  });
}

// ==========================================================================
// APP SHELL — sidebar + topbar wrapper for all authenticated views
// ==========================================================================

import { icon, initials } from '../ui.js';
import { store } from '../store.js';
import { getMode, api } from '../api.js';
import { navigate } from '../router.js';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', href: '#/dashboard', icon: 'dashboard' },
  { key: 'practice', label: 'Practice', href: '#/practice', icon: 'book' },
  { key: 'mocktests', label: 'Mock Tests', href: '#/mock-tests', icon: 'clock' },
  { key: 'bookmarks', label: 'Bookmarks', href: '#/bookmarks', icon: 'bookmark' },
  { key: 'history', label: 'History', href: '#/history', icon: 'history' },
  { key: 'progress', label: 'Progress', href: '#/progress', icon: 'chart' },
];

function brandMarkSVG(size = 28) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" fill="none">
    <defs><linearGradient id="bmg" x1="0" y1="0" x2="40" y2="40"><stop offset="0" stop-color="#f5b942"/><stop offset="1" stop-color="#8b7cf6"/></linearGradient></defs>
    <path d="M20 2 L36 11 V29 L20 38 L4 29 V11 Z" stroke="url(#bmg)" stroke-width="2" fill="rgba(245,185,66,0.06)"/>
    <path d="M20 2 V38 M4 11 L36 29 M36 11 L4 29" stroke="url(#bmg)" stroke-width="1" opacity="0.55"/>
  </svg>`;
}
export { brandMarkSVG };

function sidebarHTML(user, activeKey) {
  const navHTML = NAV_ITEMS.map(item => `
    <a class="sidebar-link ${item.key === activeKey ? 'is-active' : ''}" href="${item.href}" data-nav="${item.key}">
      ${icon(item.icon, { size: 19 })}<span>${item.label}</span>
    </a>`).join('');

  const adminLink = user?.role === 'admin' ? `
    <a class="sidebar-link ${activeKey === 'admin' ? 'is-active' : ''}" href="#/admin" data-nav="admin">
      ${icon('shield', { size: 19 })}<span>Admin</span>
    </a>` : '';

  return `
    <aside class="sidebar" id="app-sidebar">
      <div class="sidebar-brand">${brandMarkSVG(28)}<span>Kode Nexus</span></div>
      <nav class="sidebar-nav">
        ${navHTML}
        <div class="sidebar-divider"></div>
        <a class="sidebar-link ${activeKey === 'profile' ? 'is-active' : ''}" href="#/profile" data-nav="profile">
          ${icon('user', { size: 19 })}<span>Profile</span>
        </a>
        ${adminLink}
      </nav>
      <div class="sidebar-foot">
        <div class="conn-pill ${getMode() === 'remote' ? 'is-live' : 'is-local'}" data-tip="${getMode() === 'remote' ? 'Connected to live server' : 'Running in offline demo mode — data stays in this browser'}">
          <span class="conn-dot"></span>${getMode() === 'remote' ? 'Live server' : 'Local mode'}
        </div>
        <a class="sidebar-user" href="#/profile">
          <div class="avatar">${initials(user?.name)}</div>
          <div class="sidebar-user-info">
            <div class="sidebar-user-name">${user?.name || 'Guest'}</div>
            <div class="sidebar-user-role">${user?.role === 'admin' ? 'Administrator' : 'Student'}</div>
          </div>
        </a>
        <button class="btn btn-ghost btn-sm btn-block" id="btn-logout" style="justify-content:flex-start;">
          ${icon('logout', { size: 17 })}<span>Sign out</span>
        </button>
      </div>
    </aside>`;
}

export function mountAppShell(activeKey, { title = '', crumb = '' } = {}) {
  const root = document.getElementById('app-root');
  const user = store.state.user;
  let shell = document.getElementById('app-shell-wrap');

  if (!shell) {
    root.innerHTML = `
      <div class="app-shell" id="app-shell-wrap">
        ${sidebarHTML(user, activeKey)}
        <div class="app-main">
          <div class="mobile-topbar">
            <button class="btn btn-icon btn-ghost" id="btn-mobile-menu">${icon('menu', { size: 20 })}</button>
            <div class="brand">${brandMarkSVG(24)}<span>Kode Nexus</span></div>
            <div class="avatar" style="width:32px;height:32px;font-size:11px;">${initials(user?.name)}</div>
          </div>
          <div class="app-topbar">
            <div>
              <div class="topbar-title" id="topbar-title">${title}</div>
              <div class="topbar-crumb" id="topbar-crumb">${crumb}</div>
            </div>
            <div class="topbar-actions">
              <div class="conn-pill ${getMode() === 'remote' ? 'is-live' : 'is-local'}">
                <span class="conn-dot"></span>${getMode() === 'remote' ? 'Live' : 'Local'}
              </div>
            </div>
          </div>
          <div class="app-content" id="app-view-inner"></div>
        </div>
      </div>
      <div class="overlay" id="mobile-sidebar-scrim" style="display:none; background:rgba(5,6,9,0.6); z-index:89;"></div>
    `;
    bindShellEvents();
  } else {
    // update active states without a full rebuild
    document.querySelectorAll('.sidebar-link').forEach(a => a.classList.toggle('is-active', a.dataset.nav === activeKey));
    const titleEl = document.getElementById('topbar-title');
    const crumbEl = document.getElementById('topbar-crumb');
    if (titleEl) titleEl.textContent = title;
    if (crumbEl) crumbEl.textContent = crumb;
    closeMobileSidebar();
  }

  const inner = document.getElementById('app-view-inner');
  inner.innerHTML = '';
  return inner;
}

function closeMobileSidebar() {
  document.getElementById('app-sidebar')?.classList.remove('is-open');
  const scrim = document.getElementById('mobile-sidebar-scrim');
  if (scrim) scrim.style.display = 'none';
}

function bindShellEvents() {
  document.getElementById('btn-logout')?.addEventListener('click', async () => {
    await api.logout();
    store.set({ user: null });
    navigate('#/');
  });
  document.getElementById('btn-mobile-menu')?.addEventListener('click', () => {
    document.getElementById('app-sidebar')?.classList.add('is-open');
    const scrim = document.getElementById('mobile-sidebar-scrim');
    if (scrim) scrim.style.display = 'block';
  });
  document.getElementById('mobile-sidebar-scrim')?.addEventListener('click', closeMobileSidebar);
  document.querySelectorAll('.sidebar-link').forEach(a => a.addEventListener('click', closeMobileSidebar));
}

export function setTopbar(title, crumb) {
  const t = document.getElementById('topbar-title');
  const c = document.getElementById('topbar-crumb');
  if (t) t.textContent = title;
  if (c) c.textContent = crumb;
}

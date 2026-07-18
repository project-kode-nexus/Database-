// ==========================================================================
// BOOKMARKS VIEW
// ==========================================================================

import { icon, toast, escapeHTML } from '../ui.js';
import { api } from '../api.js';
import { store } from '../store.js';
import { mountAppShell } from './shell.js';

export async function renderBookmarks(root) {
  const inner = mountAppShell('bookmarks', { title: 'Bookmarks', crumb: 'Questions you saved for later' });
  inner.innerHTML = `<div class="skeleton" style="height:400px;"></div>`;

  const user = store.state.user;
  const bookmarks = await api.getBookmarks(user.id);

  if (!bookmarks.length) {
    inner.innerHTML = `
      <div class="empty-state">
        ${icon('bookmark', { size: 36 })}
        <p>No bookmarks yet. Tap the bookmark icon on any question during practice to save it here.</p>
        <a href="#/practice" class="btn btn-primary btn-sm" style="margin-top:12px;">Start practicing</a>
      </div>`;
    return;
  }

  inner.innerHTML = `<div class="card" id="bookmark-list"></div>`;
  const list = document.getElementById('bookmark-list');
  list.innerHTML = bookmarks.map(q => `
    <div class="qlist-item" style="border-bottom:1px solid var(--bg-hairline);" data-qid="${q.id}">
      <div class="qlist-body">
        <div class="qlist-q">${escapeHTML(q.q)}</div>
        <div class="qlist-meta">
          <span class="badge badge-amber">${q.subject}</span>
          <span class="badge">${q.topic}</span>
        </div>
      </div>
      <a href="#/quiz?topic=${q.topicId}" class="btn btn-secondary btn-sm">${icon('play', { size: 14 })}Practice</a>
      <button class="btn btn-icon btn-ghost btn-sm" data-remove="${q.id}">${icon('x', { size: 15 })}</button>
    </div>`).join('');

  list.querySelectorAll('[data-remove]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await api.toggleBookmark(user.id, btn.dataset.remove);
      toast('Bookmark removed.', 'default', 1600);
      renderBookmarks(root);
    });
  });
}

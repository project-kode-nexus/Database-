// ==========================================================================
// ADMIN VIEW — question bank management
// ==========================================================================

import { icon, toast, confirmDialog, debounce, escapeHTML, openModal, closeModal } from '../ui.js';
import { api } from '../api.js';
import { mountAppShell } from './shell.js';

let cachedSubjects = null;

function questionFormHTML(subjects, existing = null) {
  const topics = subjects.flatMap(s => s.chapters.flatMap(c => c.topics.map(t => ({ id: t.id, label: `${s.name} / ${c.name} / ${t.name}` }))));
  return `
    <h3 class="auth-title" style="margin-bottom:20px;">${existing ? 'Edit question' : 'New question'}</h3>
    <form id="q-form" style="display:flex; flex-direction:column; gap:16px;">
      ${!existing ? `
      <div class="field">
        <label class="field-label">Topic</label>
        <select class="select" name="topicId" required>
          ${topics.map(t => `<option value="${t.id}">${t.label}</option>`).join('')}
        </select>
      </div>` : ''}
      <div class="field">
        <label class="field-label">Question</label>
        <textarea class="input" name="q" rows="2" required>${existing ? escapeHTML(existing.q) : ''}</textarea>
      </div>
      <div class="field">
        <label class="field-label">Options (one per line, 4 total)</label>
        <textarea class="input" name="options" rows="4" required>${existing ? existing.options.join('\n') : ''}</textarea>
      </div>
      <div class="field">
        <label class="field-label">Correct option index (0-3)</label>
        <input class="input" name="correct" type="number" min="0" max="3" value="${existing ? existing.correct : 0}" required />
      </div>
      <div class="field">
        <label class="field-label">Explanation</label>
        <textarea class="input" name="explanation" rows="2" required>${existing ? escapeHTML(existing.explanation) : ''}</textarea>
      </div>
      <div class="field">
        <label class="field-label">Difficulty</label>
        <select class="select" name="difficulty">
          <option value="easy" ${existing?.difficulty === 'easy' ? 'selected' : ''}>Easy</option>
          <option value="medium" ${!existing || existing?.difficulty === 'medium' ? 'selected' : ''}>Medium</option>
          <option value="hard" ${existing?.difficulty === 'hard' ? 'selected' : ''}>Hard</option>
        </select>
      </div>
      <div style="display:flex; gap:12px; margin-top:8px;">
        <button type="button" class="btn btn-secondary btn-block" id="q-cancel">Cancel</button>
        <button type="submit" class="btn btn-primary btn-block">${existing ? 'Save changes' : 'Add question'}</button>
      </div>
    </form>`;
}

function bindQuestionForm(refresh, existing = null) {
  document.getElementById('q-cancel').addEventListener('click', closeModal);
  document.getElementById('q-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const options = String(fd.get('options')).split('\n').map(s => s.trim()).filter(Boolean);
    if (options.length < 2) { toast('Add at least two options.', 'error'); return; }
    const data = {
      q: fd.get('q').trim(),
      options,
      correct: Number(fd.get('correct')),
      explanation: fd.get('explanation').trim(),
      difficulty: fd.get('difficulty'),
    };
    try {
      if (existing) await api.adminUpdateQuestion(existing.id, data);
      else await api.adminCreateQuestion(fd.get('topicId'), data);
      toast(existing ? 'Question updated.' : 'Question added.', 'success');
      closeModal();
      refresh();
    } catch (err) {
      toast(err.message || 'Something went wrong.', 'error');
    }
  });
}

export async function renderAdmin(root) {
  const inner = mountAppShell('admin', { title: 'Admin', crumb: 'Question bank management' });
  inner.innerHTML = `<div class="skeleton" style="height:500px;"></div>`;

  const [questions, subjects] = await Promise.all([api.adminListQuestions(), api.getSubjectsTree()]);
  cachedSubjects = subjects;

  let filterSubject = 'all';
  let searchTerm = '';

  function renderTable() {
    const filtered = questions
      .filter(q => filterSubject === 'all' || q.subjectId === filterSubject)
      .filter(q => !searchTerm || q.q.toLowerCase().includes(searchTerm.toLowerCase()));

    document.getElementById('admin-table-wrap').innerHTML = `
      <table class="data-table">
        <thead><tr><th>Question</th><th>Subject</th><th>Topic</th><th>Difficulty</th><th></th></tr></thead>
        <tbody>
          ${filtered.map(q => `
            <tr>
              <td style="max-width:360px;">${escapeHTML(q.q)}</td>
              <td><span class="badge badge-amber">${q.subject}</span></td>
              <td style="color:var(--text-muted);">${q.topic}</td>
              <td><span class="badge">${q.difficulty}</span></td>
              <td style="white-space:nowrap;">
                <button class="btn btn-icon btn-ghost btn-sm" data-edit="${q.id}">${icon('edit', { size: 15 })}</button>
                <button class="btn btn-icon btn-ghost btn-sm" data-del="${q.id}">${icon('trash', { size: 15 })}</button>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
      ${!filtered.length ? `<div class="empty-state">${icon('search', { size: 28 })}<p>No questions match your filters.</p></div>` : ''}
    `;
    bindRowActions();
  }

  function bindRowActions() {
    document.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = questions.find(x => x.id === btn.dataset.edit);
        openModal(questionFormHTML(cachedSubjects, q));
        bindQuestionForm(() => renderAdmin(root), q);
      });
    });
    document.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const ok = await confirmDialog('Delete this question permanently?', { confirmLabel: 'Delete' });
        if (!ok) return;
        await api.adminDeleteQuestion(btn.dataset.del);
        toast('Question deleted.', 'success');
        renderAdmin(root);
      });
    });
  }

  inner.innerHTML = `
    <div class="dash-grid" style="grid-template-columns: repeat(3,1fr); margin-bottom:24px;">
      <div class="card kpi-card"><div class="kpi-value">${questions.length}</div><div class="kpi-label">Total questions</div></div>
      <div class="card kpi-card"><div class="kpi-value">${subjects.length}</div><div class="kpi-label">Subjects</div></div>
      <div class="card kpi-card"><div class="kpi-value">${subjects.reduce((n, s) => n + s.chapters.reduce((m, c) => m + c.topics.length, 0), 0)}</div><div class="kpi-label">Topics</div></div>
    </div>

    <div class="card panel">
      <div class="admin-toolbar">
        <div style="display:flex; gap:10px; flex:1;">
          <input class="input admin-search" id="admin-search" placeholder="Search questions…" />
          <select class="select" id="admin-filter" style="max-width:200px;">
            <option value="all">All subjects</option>
            ${subjects.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
          </select>
        </div>
        <button class="btn btn-primary" id="btn-add-q">${icon('plus', { size: 15 })}Add question</button>
      </div>
      <div id="admin-table-wrap" style="overflow-x:auto;"></div>
    </div>`;

  renderTable();

  document.getElementById('admin-search').addEventListener('input', debounce((e) => { searchTerm = e.target.value; renderTable(); }, 200));
  document.getElementById('admin-filter').addEventListener('change', (e) => { filterSubject = e.target.value; renderTable(); });
  document.getElementById('btn-add-q').addEventListener('click', () => {
    openModal(questionFormHTML(cachedSubjects));
    bindQuestionForm(() => renderAdmin(root));
  });
}

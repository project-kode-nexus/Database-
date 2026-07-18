// ==========================================================================
// MOCK TEST VIEWS — list + timed runner
// ==========================================================================

import { icon, toast, formatDuration, confirmDialog } from '../ui.js';
import { api } from '../api.js';
import { store } from '../store.js';
import { mountAppShell, setTopbar } from './shell.js';
import { navigate } from '../router.js';

export async function renderMockTestList(root) {
  const inner = mountAppShell('mocktests', { title: 'Mock Tests', crumb: 'Timed, exam-style simulations' });
  inner.innerHTML = `<div class="skeleton" style="height:400px;"></div>`;

  const [tests, subjects] = await Promise.all([api.getMockTests(), api.getSubjectsTree()]);

  inner.innerHTML = `
    <div class="topic-grid" style="grid-template-columns: repeat(2, 1fr);">
      ${tests.map(t => {
        const subject = subjects.find(s => s.id === t.subjectId);
        return `
        <div class="card panel">
          <div style="display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:14px;">
            <div class="feature-icon" style="margin-bottom:0;">${icon(subject ? subject.icon : 'layers', { size: 22 })}</div>
            <span class="badge badge-amber">${icon('clock', { size: 12 })}${Math.round(t.duration / 60)} min</span>
          </div>
          <div class="topic-name" style="font-size:1.15rem; margin-bottom:6px;">${t.name}</div>
          <div class="topic-meta" style="margin-bottom:16px;">${t.description}</div>
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <span class="mono" style="font-size:var(--fs-caption); color:var(--text-muted);">${t.questionIds.length} questions</span>
            <a href="#/mock-test?test=${t.id}" class="btn btn-primary btn-sm">${icon('play', { size: 14 })}Start test</a>
          </div>
        </div>`;
      }).join('')}
    </div>`;
}

export async function renderMockTestRunner(root, params, query) {
  const testId = query.test;
  if (!testId) { navigate('#/mock-tests'); return; }

  const inner = mountAppShell('mocktests', { title: 'Mock Test', crumb: 'Loading…' });
  inner.innerHTML = `<div class="skeleton" style="height:500px;"></div>`;

  const user = store.state.user;
  const test = await api.getMockTest(testId);
  setTopbar(test.name, `${test.questions.length} questions · ${Math.round(test.duration / 60)} minutes`);

  const state = {
    idx: 0,
    answers: new Array(test.questions.length).fill(null),
    remaining: test.duration,
    startedAt: Date.now(),
    submitted: false,
  };

  function renderShell() {
    inner.innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-progress-bar">
          <div class="quiz-timer mono" id="countdown">${formatDuration(state.remaining)}</div>
          <div class="quiz-dots" id="quiz-dots"></div>
        </div>
        <div id="question-slot"></div>
        <div class="quiz-nav-row">
          <button class="btn btn-ghost" id="btn-prev">${icon('arrowLeft', { size: 15 })}Previous</button>
          <div style="font-size:var(--fs-caption); color:var(--text-muted);" class="mono" id="progress-label"></div>
          <button class="btn btn-secondary" id="btn-next">Next${icon('arrowRight', { size: 15 })}</button>
        </div>
        <div style="text-align:center; margin-top:24px;">
          <button class="btn btn-primary btn-lg" id="btn-submit">${icon('checkCircle', { size: 16 })}Submit test</button>
        </div>
      </div>`;
    renderDots();
    renderQuestion();
    bindNav();
  }

  let interval;
  function startCountdown() {
    interval = setInterval(() => {
      state.remaining--;
      const el = document.getElementById('countdown');
      if (el) {
        el.textContent = formatDuration(Math.max(state.remaining, 0));
        el.classList.toggle('is-low', state.remaining <= 60);
      }
      if (state.remaining <= 0) {
        clearInterval(interval);
        toast('Time is up — submitting your test.', 'default');
        submitTest(true);
      }
    }, 1000);
  }

  function renderDots() {
    const dotsEl = document.getElementById('quiz-dots');
    if (!dotsEl) return;
    dotsEl.innerHTML = test.questions.map((q, i) => {
      let cls = 'quiz-dot';
      if (i === state.idx) cls += ' is-current';
      else if (state.answers[i] !== null) cls += ' is-answered';
      return `<div class="${cls}" data-idx="${i}" data-tip="Question ${i + 1}">${i + 1}</div>`;
    }).join('');
    dotsEl.querySelectorAll('[data-idx]').forEach(d => d.addEventListener('click', () => { state.idx = Number(d.dataset.idx); renderDots(); renderQuestion(); }));
  }

  function renderQuestion() {
    const q = test.questions[state.idx];
    const selected = state.answers[state.idx];
    document.getElementById('progress-label').textContent = `${state.idx + 1} / ${test.questions.length}`;

    const slot = document.getElementById('question-slot');
    slot.innerHTML = `
      <div class="card question-card">
        <div class="question-meta-row">
          <span class="question-num mono">QUESTION ${state.idx + 1}</span>
          <span class="badge badge-violet">${q.subject}</span>
        </div>
        <div class="question-text">${escapeHTML(q.q)}</div>
        ${q.code ? `<pre class="question-code">${escapeHTML(q.code)}</pre>` : ''}
        <div class="options-list" id="options-list">
          ${q.options.map((opt, i) => `
            <div class="option-item ${selected === i ? 'is-selected' : ''}" data-opt="${i}">
              <div class="option-marker">${String.fromCharCode(65 + i)}</div>
              <div>${escapeHTML(opt)}</div>
            </div>`).join('')}
        </div>
      </div>`;

    slot.querySelectorAll('[data-opt]').forEach(el => {
      el.addEventListener('click', () => {
        state.answers[state.idx] = Number(el.dataset.opt);
        renderDots(); renderQuestion();
      });
    });
    document.getElementById('btn-prev').disabled = state.idx === 0;
    document.getElementById('btn-next').disabled = state.idx === test.questions.length - 1;
  }

  function bindNav() {
    document.getElementById('btn-prev').addEventListener('click', () => { if (state.idx > 0) { state.idx--; renderDots(); renderQuestion(); } });
    document.getElementById('btn-next').addEventListener('click', () => { if (state.idx < test.questions.length - 1) { state.idx++; renderDots(); renderQuestion(); } });
    document.getElementById('btn-submit').addEventListener('click', async () => {
      const unanswered = state.answers.filter(a => a === null).length;
      const ok = await confirmDialog(
        unanswered > 0 ? `You still have ${unanswered} unanswered question${unanswered === 1 ? '' : 's'}. Submit anyway?` : 'Submit this test for grading?',
        { confirmLabel: 'Submit test', danger: false }
      );
      if (ok) submitTest(false);
    });
  }

  async function submitTest(auto) {
    if (state.submitted) return;
    state.submitted = true;
    clearInterval(interval);
    window.removeEventListener('beforeunload', beforeUnloadHandler);

    const answers = test.questions.map((q, i) => ({
      questionId: q.id,
      selectedIndex: state.answers[i],
      correct: state.answers[i] === q.correct,
      timeSpent: null,
    }));
    const payload = {
      mode: 'mocktest',
      testId: test.id,
      testName: test.name,
      subjectId: test.subjectId,
      answers,
      startedAt: state.startedAt,
      finishedAt: Date.now(),
      autoSubmitted: auto,
    };
    const attempt = await api.submitAttempt(store.state.user.id, payload);
    navigate(`#/results?attempt=${attempt.id}`);
  }

  function beforeUnloadHandler(e) {
    if (!state.submitted) { e.preventDefault(); e.returnValue = ''; }
  }
  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  window.addEventListener('beforeunload', beforeUnloadHandler);
  renderShell();
  startCountdown();
}

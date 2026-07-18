// ==========================================================================
// QUIZ VIEW — topic practice mode (untimed, instant feedback)
// ==========================================================================

import { icon, toast, formatDuration } from '../ui.js';
import { api } from '../api.js';
import { store } from '../store.js';
import { mountAppShell, setTopbar } from './shell.js';
import { navigate } from '../router.js';

export async function renderQuiz(root, params, query) {
  const topicId = query.topic;
  if (!topicId) { navigate('#/practice'); return; }

  const inner = mountAppShell('practice', { title: 'Practice', crumb: 'Loading question set…' });
  inner.innerHTML = `<div class="skeleton" style="height:60px; margin-bottom:16px;"></div><div class="skeleton" style="height:420px;"></div>`;

  const user = store.state.user;
  const questions = await api.getTopicQuestions(topicId);
  if (!questions.length) {
    inner.innerHTML = `<div class="empty-state">${icon('info', { size: 32 })}<p>No questions found for this topic.</p><a href="#/practice" class="btn btn-secondary btn-sm" style="margin-top:12px;">Back to practice</a></div>`;
    return;
  }

  const meta = questions[0];
  setTopbar(meta.topic, `${meta.subject} · ${meta.chapter}`);

  const state = {
    idx: 0,
    answers: new Array(questions.length).fill(null), // { selectedIndex, correct, timeSpent }
    bookmarked: new Set(),
    qStartedAt: Date.now(),
    sessionStartedAt: Date.now(),
  };

  // preload bookmark state
  await Promise.all(questions.map(async q => {
    if (await api.isBookmarked(user.id, q.id)) state.bookmarked.add(q.id);
  }));

  function renderShell() {
    inner.innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-progress-bar">
          <div class="quiz-timer mono" id="elapsed-timer">00:00</div>
          <div class="quiz-dots" id="quiz-dots"></div>
        </div>
        <div id="question-slot"></div>
        <div class="quiz-nav-row">
          <button class="btn btn-ghost" id="btn-prev">${icon('arrowLeft', { size: 15 })}Previous</button>
          <div style="font-size:var(--fs-caption); color:var(--text-muted);" class="mono" id="progress-label"></div>
          <button class="btn btn-primary" id="btn-next">Next${icon('arrowRight', { size: 15 })}</button>
        </div>
      </div>`;
    renderDots();
    renderQuestion();
    bindNav();
    startTimer();
  }

  let timerInterval;
  function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      const el = document.getElementById('elapsed-timer');
      if (el) el.textContent = formatDuration((Date.now() - state.sessionStartedAt) / 1000);
    }, 1000);
  }

  function renderDots() {
    const dotsEl = document.getElementById('quiz-dots');
    if (!dotsEl) return;
    dotsEl.innerHTML = questions.map((q, i) => {
      const ans = state.answers[i];
      let cls = 'quiz-dot';
      if (i === state.idx) cls += ' is-current';
      else if (ans) cls += ans.correct ? ' is-correct' : ' is-incorrect';
      return `<div class="${cls}" data-idx="${i}" data-tip="Question ${i + 1}">${i + 1}</div>`;
    }).join('');
    dotsEl.querySelectorAll('[data-idx]').forEach(d => d.addEventListener('click', () => { state.idx = Number(d.dataset.idx); renderDots(); renderQuestion(); }));
  }

  function renderQuestion() {
    const q = questions[state.idx];
    const ans = state.answers[state.idx];
    const isBookmarked = state.bookmarked.has(q.id);
    document.getElementById('progress-label').textContent = `${state.idx + 1} / ${questions.length}`;

    const slot = document.getElementById('question-slot');
    slot.innerHTML = `
      <div class="card question-card">
        <div class="question-meta-row">
          <span class="question-num mono">QUESTION ${state.idx + 1}</span>
          <div style="display:flex; gap:8px; align-items:center;">
            <span class="badge badge-${q.difficulty === 'hard' ? 'danger' : q.difficulty === 'easy' ? 'success' : 'amber'}">${q.difficulty}</span>
            <button class="btn btn-icon btn-ghost btn-sm" id="btn-bookmark" data-tip="${isBookmarked ? 'Remove bookmark' : 'Bookmark this question'}">${icon(isBookmarked ? 'bookmarkFilled' : 'bookmark', { size: 16 })}</button>
          </div>
        </div>
        <div class="question-text">${escapeHTML(q.q)}</div>
        ${q.code ? `<pre class="question-code">${escapeHTML(q.code)}</pre>` : ''}
        <div class="options-list" id="options-list">
          ${q.options.map((opt, i) => {
            let cls = 'option-item';
            if (ans) {
              cls += ' is-disabled';
              if (i === q.correct) cls += ' is-correct';
              else if (i === ans.selectedIndex) cls += ' is-incorrect';
            }
            return `<div class="${cls}" data-opt="${i}">
              <div class="option-marker">${ans && i === q.correct ? icon('check', { size: 14 }) : ans && i === ans.selectedIndex ? icon('x', { size: 14 }) : String.fromCharCode(65 + i)}</div>
              <div>${escapeHTML(opt)}</div>
            </div>`;
          }).join('')}
        </div>
        ${ans ? `<div class="explain-box"><strong>${ans.correct ? 'Correct — ' : 'Not quite — '}</strong>${escapeHTML(q.explanation)}</div>` : ''}
      </div>`;

    if (!ans) {
      slot.querySelectorAll('[data-opt]').forEach(el => {
        el.addEventListener('click', () => selectOption(Number(el.dataset.opt)));
      });
    }
    slot.querySelector('#btn-bookmark').addEventListener('click', async () => {
      const nowBookmarked = await api.toggleBookmark(user.id, q.id);
      if (nowBookmarked) state.bookmarked.add(q.id); else state.bookmarked.delete(q.id);
      toast(nowBookmarked ? 'Bookmarked.' : 'Bookmark removed.', 'default', 1600);
      renderQuestion();
    });

    if (state.idx === questions.length - 1) {
      document.getElementById('btn-next').innerHTML = `Finish${icon('checkCircle', { size: 15 })}`;
    } else {
      document.getElementById('btn-next').innerHTML = `Next${icon('arrowRight', { size: 15 })}`;
    }
    document.getElementById('btn-prev').disabled = state.idx === 0;
  }

  function selectOption(i) {
    const q = questions[state.idx];
    const correct = i === q.correct;
    state.answers[state.idx] = { questionId: q.id, selectedIndex: i, correct, timeSpent: Math.round((Date.now() - state.qStartedAt) / 1000) };
    renderDots();
    renderQuestion();
  }

  function bindNav() {
    document.getElementById('btn-prev').addEventListener('click', () => {
      if (state.idx > 0) { state.idx--; state.qStartedAt = Date.now(); renderDots(); renderQuestion(); }
    });
    document.getElementById('btn-next').addEventListener('click', async () => {
      if (state.idx < questions.length - 1) {
        state.idx++; state.qStartedAt = Date.now(); renderDots(); renderQuestion();
      } else {
        await finishSession();
      }
    });
  }

  async function finishSession() {
    const answered = state.answers.filter(Boolean);
    if (answered.length < questions.length) {
      const ok = confirm(`You've answered ${answered.length} of ${questions.length} questions. Finish anyway?`);
      if (!ok) return;
    }
    clearInterval(timerInterval);
    const payload = {
      mode: 'topic',
      subjectId: meta.subjectId,
      subject: meta.subject,
      topicId: meta.topicId,
      topic: meta.topic,
      chapterId: meta.chapterId,
      answers: state.answers.filter(Boolean),
      startedAt: state.sessionStartedAt,
      finishedAt: Date.now(),
    };
    const attempt = await api.submitAttempt(user.id, payload);
    navigate(`#/results?attempt=${attempt.id}`);
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  renderShell();
}

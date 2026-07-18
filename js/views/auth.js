// ==========================================================================
// AUTH VIEWS — login & signup
// ==========================================================================

import { icon } from '../ui.js';
import { toast } from '../ui.js';
import { api } from '../api.js';
import { store } from '../store.js';
import { navigate } from '../router.js';
import { mountNetworkBg } from '../three/particles-bg.js';
import { brandMarkSVG } from './shell.js';

function authShellHTML(mode) {
  const isLogin = mode === 'login';
  return `
    <div class="auth-shell bg-grid">
      <canvas id="auth-bg" style="position:absolute; inset:0; z-index:0; opacity:0.5;"></canvas>
      <a href="#/" class="back-to-site btn btn-ghost btn-sm">${icon('arrowLeft', { size: 16 })}Back to site</a>
      <div class="card card-glass auth-card">
        <div class="auth-head">
          <a href="#/" class="brand" style="justify-content:center; margin-bottom: var(--sp-5);">${brandMarkSVG(30)}<span>Kode Nexus</span></a>
          <h1 class="auth-title">${isLogin ? 'Welcome back' : 'Create your account'}</h1>
          <p class="auth-sub">${isLogin ? 'Sign in to pick up where you left off.' : 'Start tracking mastery across every subject.'}</p>
        </div>
        <form class="auth-form" id="auth-form" novalidate>
          ${!isLogin ? `
          <div class="field">
            <label class="field-label" for="f-name">Full name</label>
            <input class="input" id="f-name" name="name" type="text" placeholder="Ada Lovelace" autocomplete="name" required />
          </div>` : ''}
          <div class="field">
            <label class="field-label" for="f-email">Email</label>
            <input class="input" id="f-email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required />
          </div>
          <div class="field">
            <label class="field-label" for="f-password">Password</label>
            <div style="position:relative;">
              <input class="input" id="f-password" name="password" type="password" placeholder="${isLogin ? 'Your password' : 'At least 6 characters'}" autocomplete="${isLogin ? 'current-password' : 'new-password'}" minlength="6" required style="padding-right:2.75rem;" />
              <button type="button" id="toggle-pw" class="btn btn-icon btn-ghost" style="position:absolute; right:2px; top:2px; padding:0.5rem;">${icon('eye', { size: 16 })}</button>
            </div>
            <div class="field-error" id="err-password" style="display:none;"></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-lg" id="auth-submit">
            <span id="auth-submit-label">${isLogin ? 'Sign in' : 'Create account'}</span>
          </button>
        </form>
        <div class="auth-foot">
          ${isLogin ? `New to Kode Nexus? <a href="#/signup" class="text-gradient" style="font-weight:600;">Create an account</a>`
                     : `Already have an account? <a href="#/login" class="text-gradient" style="font-weight:600;">Sign in</a>`}
        </div>
        ${isLogin ? `<div class="demo-creds">demo@kodenexus.dev / demo1234<br/>admin@kodenexus.dev / admin1234</div>` : ''}
      </div>
    </div>`;
}

function bindAuthForm(mode) {
  const form = document.getElementById('auth-form');
  const submitBtn = document.getElementById('auth-submit');
  const submitLabel = document.getElementById('auth-submit-label');
  const pwField = document.getElementById('f-password');

  document.getElementById('toggle-pw')?.addEventListener('click', () => {
    const isPw = pwField.type === 'password';
    pwField.type = isPw ? 'text' : 'password';
    document.getElementById('toggle-pw').innerHTML = icon(isPw ? 'eyeOff' : 'eye', { size: 16 });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const payload = {
      name: fd.get('name')?.trim(),
      email: fd.get('email')?.trim(),
      password: fd.get('password'),
    };
    if (mode === 'signup' && payload.password.length < 6) {
      document.getElementById('err-password').textContent = 'Password must be at least 6 characters.';
      document.getElementById('err-password').style.display = 'block';
      return;
    }
    submitBtn.disabled = true;
    submitLabel.innerHTML = `<span class="spinner" style="display:inline-block; vertical-align:-3px;"></span>`;
    try {
      const result = mode === 'login' ? await api.login(payload) : await api.register(payload);
      store.set({ user: result.user });
      toast(mode === 'login' ? `Welcome back, ${result.user.name.split(' ')[0]}.` : `Account created — let's go.`, 'success');
      navigate('#/dashboard');
    } catch (err) {
      toast(err.message || 'Something went wrong.', 'error');
      submitBtn.disabled = false;
      submitLabel.textContent = mode === 'login' ? 'Sign in' : 'Create account';
    }
  });
}

export async function renderLogin(root) {
  root.innerHTML = authShellHTML('login');
  mountNetworkBg(document.getElementById('auth-bg'));
  bindAuthForm('login');
}

export async function renderSignup(root) {
  root.innerHTML = authShellHTML('signup');
  mountNetworkBg(document.getElementById('auth-bg'));
  bindAuthForm('signup');
}

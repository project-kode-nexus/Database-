// ==========================================================================
// LANDING VIEW — public marketing page with 3D geode hero
// ==========================================================================

import { icon } from '../ui.js';
import { initReveal, initTilt } from '../ui.js';
import { brandMarkSVG } from './shell.js';
import { totalQuestionCount, totalTopicCount, SUBJECTS } from '../content-data.js';

let geodeInstance = null;

const FEATURES = [
  { icon: 'bolt', title: 'Instant feedback', desc: 'Every answer is graded the moment you submit it, with a clear explanation of why — not just what.', span: false },
  { icon: 'clock', title: 'Timed mock simulations', desc: 'Full exam-length mock tests with a real countdown clock, section navigation, and auto-submit — so test day feels familiar.', span: true },
  { icon: 'chart', title: 'Analytics that mean something', desc: 'Accuracy trends, subject breakdowns, and streaks that show exactly where to focus next.', span: false },
  { icon: 'bookmark', title: 'Bookmark & revisit', desc: 'Flag any question mid-session and build a personal revision queue automatically.', span: false },
  { icon: 'shield', title: 'Curated question bank', desc: 'Every question is reviewed for accuracy and paired with a real explanation, not an auto-generated guess.', span: false },
  { icon: 'layers', title: 'Three subjects, one system', desc: 'Physics, Chemistry and Maths — structured the same way so switching subjects never breaks your rhythm.', span: false },
];

const STEPS = [
  { title: 'Pick a subject', desc: 'Choose Physics, Chemistry or Maths, then drill into the exact chapter you need.' },
  { title: 'Practice with feedback', desc: 'Answer at your own pace — every question explains itself the moment you commit.' },
  { title: 'Simulate the real thing', desc: 'Run a full timed mock test when you are ready to check readiness under pressure.' },
  { title: 'Track the climb', desc: 'Watch accuracy, streaks and weak spots surface automatically on your dashboard.' },
];

const TESTIMONIALS = [
  { name: 'Riya S.', role: 'Physics track, 340 questions', quote: 'The instant explanations are what did it for me — I stopped repeating the same mistakes because I actually understood them.' },
  { name: 'Arjun K.', role: 'Chemistry track, 3-week streak', quote: 'Mock tests with a real clock made the actual exam feel like practice. That alone was worth switching to this.' },
  { name: 'Meera P.', role: 'Maths track', quote: "The dashboard telling me exactly which chapter was dragging my accuracy down saved me hours of guessing what to revise." },
];

function subjectIconGradient(accent) {
  if (accent === 'violet') return 'linear-gradient(135deg, rgba(139,124,246,0.22), rgba(139,124,246,0.02))';
  if (accent === 'success') return 'linear-gradient(135deg, rgba(61,220,132,0.2), rgba(61,220,132,0.02))';
  return 'linear-gradient(135deg, rgba(245,185,66,0.22), rgba(245,185,66,0.02))';
}

function navHTML() {
  return `
    <header class="nav" id="site-nav">
      <div class="nav-inner">
        <a href="#/" class="brand">${brandMarkSVG(32)}<span>Kode Nexus</span></a>
        <nav class="nav-links">
          <a href="#features" class="nav-link">Features</a>
          <a href="#subjects" class="nav-link">Subjects</a>
          <a href="#how-it-works" class="nav-link">How it works</a>
          <a href="#faq" class="nav-link">FAQ</a>
        </nav>
        <div class="nav-actions">
          <a href="#/login" class="btn btn-ghost btn-sm">Sign in</a>
          <a href="#/signup" class="btn btn-primary btn-sm">Get started ${icon('arrowRight', { size: 14 })}</a>
        </div>
      </div>
    </header>`;
}

function heroHTML() {
  return `
    <section class="hero bg-grid">
      <div class="hero-bg-glow"></div>
      <div class="hero-bg-glow-2"></div>
      <div class="hero-inner">
        <div class="hero-copy">
          <div class="hero-eyebrow">
            <span class="badge badge-amber">${icon('sparkle', { size: 12 })}Built for JEE aspirants</span>
          </div>
          <h1 class="hero-title">Master JEE prep<br/>like it's <span class="text-gradient">muscle memory.</span></h1>
          <p class="hero-sub">Kode Nexus turns Physics, Chemistry and Maths into a structured practice system — instant feedback, timed mock tests, and analytics that actually tell you what to fix next.</p>
          <div class="hero-cta-row">
            <a href="#/signup" class="btn btn-primary btn-lg">Start practicing free ${icon('arrowRight', { size: 16 })}</a>
            <a href="#how-it-works" class="btn btn-secondary btn-lg">See how it works</a>
          </div>
          <div class="hero-stats">
            <div><div class="hero-stat-num text-gradient">${totalQuestionCount}+</div><div class="hero-stat-label">Practice questions</div></div>
            <div><div class="hero-stat-num text-gradient">${totalTopicCount}</div><div class="hero-stat-label">Focused topics</div></div>
            <div><div class="hero-stat-num text-gradient">3</div><div class="hero-stat-label">Full subjects</div></div>
          </div>
        </div>
        <div class="hero-visual">
          <canvas id="geode-canvas"></canvas>
          <div class="floating-chip chip-1 card card-glass">${icon('checkCircle', { size: 16, className: 'mono' })}<span>Explanation unlocked</span></div>
          <div class="floating-chip chip-2 card card-glass">${icon('flame', { size: 16 })}<span>12-day streak</span></div>
          <div class="floating-chip chip-3 card card-glass">${icon('target', { size: 16 })}<span>92% accuracy</span></div>
        </div>
      </div>
      <div class="scroll-cue"><span>Scroll</span><div class="scroll-cue-line"></div></div>
    </section>`;
}

function marqueeHTML() {
  const items = ['Kinematics', 'Projectiles', "Newton's Laws", 'Friction', 'Work & Energy', 'Bohr Model', 'Hybridisation', 'Mole Concept', 'Equilibrium', 'Sets', 'Quadratic Equations', 'Complex Numbers', 'Limits', 'Differentiation'];
  const doubled = [...items, ...items];
  return `
    <div class="marquee">
      <div class="marquee-track">
        ${doubled.map(i => `<span class="marquee-item">${icon('bolt', { size: 12 })}${i}</span>`).join('')}
      </div>
    </div>`;
}

function featuresHTML() {
  return `
    <section class="section" id="features">
      <div class="container">
        <div class="section-head reveal">
          <span class="section-kicker">Why Kode Nexus</span>
          <h2 class="section-title">Everything a serious practice system needs — nothing it doesn't.</h2>
          <p class="section-desc">No fluff, no ads, no dark patterns. Just a clean loop of practice, feedback, and measurable progress.</p>
        </div>
        <div class="feature-grid">
          ${FEATURES.map(f => `
            <div class="card card-hover feature-card reveal ${f.span ? 'span-2' : ''}">
              <div class="feature-icon">${icon(f.icon, { size: 24 })}</div>
              <div class="feature-title">${f.title}</div>
              <div class="feature-desc">${f.desc}</div>
            </div>`).join('')}
        </div>
      </div>
    </section>`;
}

function subjectsHTML() {
  return `
    <section class="section section-tight" id="subjects">
      <div class="container">
        <div class="section-head reveal">
          <span class="section-kicker">Three subjects</span>
          <h2 class="section-title">Pick one. Or master all three.</h2>
        </div>
        <div class="subject-grid">
          ${SUBJECTS.map(s => `
            <div class="card card-hover subject-card reveal tilt-card" data-tilt-strength="6">
              <div class="subject-card-bg" style="background:${subjectIconGradient(s.accent)};"></div>
              <div class="subject-card-content">
                <div class="subject-card-icon mono">${icon(s.icon, { size: 22 })}</div>
                <div class="subject-card-title">${s.name}</div>
                <div class="subject-card-meta">${s.chapters.length} chapters · ${s.chapters.reduce((n, c) => n + c.topics.length, 0)} topics</div>
              </div>
            </div>`).join('')}
        </div>
      </div>
    </section>`;
}

function howItWorksHTML() {
  return `
    <section class="section" id="how-it-works">
      <div class="container">
        <div class="section-head reveal">
          <span class="section-kicker">The loop</span>
          <h2 class="section-title">Four steps. Repeat until it sticks.</h2>
        </div>
        <div class="steps">
          ${STEPS.map((s, i) => `
            <div class="card step-card reveal">
              <div class="step-num">${String(i + 1).padStart(2, '0')}</div>
              <div class="step-title">${s.title}</div>
              <div class="step-desc">${s.desc}</div>
            </div>`).join('')}
        </div>
      </div>
    </section>`;
}

function statsHTML() {
  return `
    <section class="section section-tight">
      <div class="container">
        <div class="stats-band reveal reveal-scale bg-grid">
          <div class="stat-block"><div class="stat-num" data-count="${totalQuestionCount}">0</div><div class="stat-label">Questions in the bank</div></div>
          <div class="stat-block"><div class="stat-num" data-count="${totalTopicCount}">0</div><div class="stat-label">Focused topics</div></div>
          <div class="stat-block"><div class="stat-num" data-count="4">0</div><div class="stat-label">Full mock simulations</div></div>
          <div class="stat-block"><div class="stat-num" data-count="100">0</div><div class="stat-label">% free, always</div></div>
        </div>
      </div>
    </section>`;
}

function testimonialsHTML() {
  return `
    <section class="section">
      <div class="container">
        <div class="section-head center reveal">
          <span class="section-kicker">From the club</span>
          <h2 class="section-title">Built with the people who use it every night.</h2>
        </div>
        <div class="testi-grid">
          ${TESTIMONIALS.map(t => `
            <div class="card testi-card reveal">
              <p class="testi-quote">"${t.quote}"</p>
              <div class="testi-person">
                <div class="avatar" style="width:34px;height:34px;font-size:0.7rem;">${t.name.split(' ').map(w => w[0]).join('')}</div>
                <div><div class="testi-name">${t.name}</div><div class="testi-role">${t.role}</div></div>
              </div>
            </div>`).join('')}
        </div>
      </div>
    </section>`;
}

function faqHTML() {
  const faqs = [
    { q: 'Is Kode Nexus really free?', a: 'Yes — the entire practice system, mock tests and analytics are free. There are no paywalled question sets.' },
    { q: 'Do I need an account to try it?', a: 'You need a free account so your progress, bookmarks and streaks can be tracked between sessions — signup takes under a minute.' },
    { q: 'Is my data safe?', a: 'By default everything is stored locally in your browser. If a live server is connected for this deployment, standard authentication and hashed passwords protect your account.' },
    { q: 'Can I suggest or contribute questions?', a: 'Admins can add, edit and retire questions directly from the admin panel — ask a club organizer for access.' },
  ];
  return `
    <section class="section section-tight" id="faq">
      <div class="container" style="max-width:760px;">
        <div class="section-head center reveal">
          <span class="section-kicker">FAQ</span>
          <h2 class="section-title">Good to know</h2>
        </div>
        <div style="display:flex; flex-direction:column; gap:12px;">
          ${faqs.map(f => `
            <details class="card reveal" style="padding: var(--sp-5) var(--sp-6);">
              <summary style="cursor:pointer; font-weight:600; list-style:none;">${f.q}</summary>
              <p style="margin-top:10px; color:var(--text-secondary); font-size:var(--fs-body-sm);">${f.a}</p>
            </details>`).join('')}
        </div>
      </div>
    </section>`;
}

function ctaHTML() {
  return `
    <section class="section">
      <div class="container">
        <div class="cta-band bg-grid reveal reveal-scale">
          <h2 class="cta-band-title">Your next study session could actually move the needle.</h2>
          <p class="cta-band-desc">Create a free account and get your first recommended topic in under a minute.</p>
          <a href="#/signup" class="btn btn-primary btn-lg">Create free account ${icon('arrowRight', { size: 16 })}</a>
        </div>
      </div>
    </section>`;
}

function footerHTML() {
  return `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="#/" class="brand">${brandMarkSVG(28)}<span>Kode Nexus</span></a>
            <p class="footer-brand-desc">A free practice platform for JEE Physics, Chemistry and Maths — built to make mastery measurable.</p>
          </div>
          <div>
            <div class="footer-col-title">Product</div>
            <a href="#features" class="footer-link">Features</a>
            <a href="#subjects" class="footer-link">Subjects</a>
            <a href="#how-it-works" class="footer-link">How it works</a>
          </div>
          <div>
            <div class="footer-col-title">Account</div>
            <a href="#/login" class="footer-link">Sign in</a>
            <a href="#/signup" class="footer-link">Create account</a>
          </div>
          <div>
            <div class="footer-col-title">Resources</div>
            <a href="#faq" class="footer-link">FAQ</a>
            <a href="https://github.com" class="footer-link" target="_blank" rel="noopener">Source</a>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} Kode Nexus. Built for the club, by the club.</span>
          <div class="footer-socials">
            <a href="#" class="footer-social-btn" aria-label="GitHub">${icon('git', { size: 16 })}</a>
            <a href="#" class="footer-social-btn" aria-label="Mail">${icon('mail', { size: 16 })}</a>
          </div>
        </div>
      </div>
    </footer>`;
}

function animateCounters(root) {
  const els = root.querySelectorAll('[data-count]');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count);
      const dur = 1200;
      const start = performance.now();
      function step(now) {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(step); else el.textContent = target;
      }
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  els.forEach(el => obs.observe(el));
}

export async function renderLanding(root) {
  geodeInstance?.destroy();
  root.innerHTML = `
    ${navHTML()}
    ${heroHTML()}
    ${marqueeHTML()}
    ${featuresHTML()}
    ${subjectsHTML()}
    ${howItWorksHTML()}
    ${statsHTML()}
    ${testimonialsHTML()}
    ${faqHTML()}
    ${ctaHTML()}
    ${footerHTML()}
  `;

  // nav scroll state
  const nav = document.getElementById('site-nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  initReveal(root);
  initTilt(root);
  animateCounters(root);

  // mount 3D geode hero (lazy import so non-landing routes never pay this cost)
  try {
    const { GeodeScene } = await import('../three/geode.js');
    const canvas = document.getElementById('geode-canvas');
    if (canvas) geodeInstance = new GeodeScene(canvas);
  } catch (err) {
    console.warn('[landing] geode scene failed to load', err);
  }
}

// ==========================================================================
// BG NETWORK — lightweight Canvas2D ambient particle-network background
// Used on auth screens / section backdrops where a full WebGL scene
// would be overkill. Cheap, dependency-free, respects reduced motion.
// ==========================================================================

export function mountNetworkBg(canvas, { density = 0.00009, maxLinkDist = 130, colorA = '245,185,66', colorB = '139,124,246' } = {}) {
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let w, h, dpr, points = [], raf = null, destroyed = false;

  function resize() {
    const parent = canvas.parentElement;
    w = parent.clientWidth; h = parent.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(120, Math.max(24, Math.floor(w * h * density)));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      c: Math.random() > 0.5 ? colorA : colorB,
    }));
  }

  function frame() {
    if (destroyed) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of points) {
      if (!reducedMotion) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
    }
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const a = points[i], b = points[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxLinkDist) {
          const alpha = (1 - dist / maxLinkDist) * 0.16;
          ctx.strokeStyle = `rgba(${a.c},${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const p of points) {
      ctx.fillStyle = `rgba(${p.c},0.55)`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    if (!reducedMotion) raf = requestAnimationFrame(frame);
  }

  resize();
  frame();
  const onResize = () => resize();
  window.addEventListener('resize', onResize);

  return {
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    },
  };
}

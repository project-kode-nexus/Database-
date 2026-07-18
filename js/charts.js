// ==========================================================================
// CHARTS — dependency-free SVG chart renderers
// ==========================================================================

export function donutChart({ percent, size = 200, stroke = 16, color = 'var(--amber-500)', trackColor = 'var(--bg-elevated)' }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  const cx = size / 2, cy = size / 2;
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${trackColor}" stroke-width="${stroke}"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
        stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}"
        transform="rotate(-90 ${cx} ${cy})" style="transition: stroke-dashoffset 1s cubic-bezier(0.16,1,0.3,1);">
        <animate attributeName="stroke-dashoffset" from="${c}" to="${offset}" dur="1s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1"/>
      </circle>
    </svg>`;
}

export function sparkline({ values, width = 260, height = 64, color = 'var(--amber-500)', fill = true }) {
  if (!values.length) return '';
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const stepX = width / Math.max(values.length - 1, 1);
  const pts = values.map((v, i) => {
    const x = i * stepX;
    const y = height - ((v - min) / range) * (height - 8) - 4;
    return [x, y];
  });
  const path = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  const areaPath = `${path} L${width},${height} L0,${height} Z`;
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      ${fill ? `<defs><linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
      </linearGradient></defs>
      <path d="${areaPath}" fill="url(#sparkFill)" stroke="none"/>` : ''}
      <path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
}

export function barChart({ data, width = 480, height = 220, color = 'var(--amber-500)', labelFormatter = (d) => d.label }) {
  if (!data.length) return '';
  const max = Math.max(...data.map(d => d.value), 1);
  const gap = 14;
  const barW = (width - gap * (data.length - 1)) / data.length;
  const bars = data.map((d, i) => {
    const h = Math.max((d.value / max) * (height - 32), 2);
    const x = i * (barW + gap);
    const y = height - 24 - h;
    return `
      <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="6" fill="${d.color || color}" opacity="0.9">
        <animate attributeName="height" from="0" to="${h}" dur="0.6s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1"/>
        <animate attributeName="y" from="${height - 24}" to="${y}" dur="0.6s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1"/>
      </rect>
      <text x="${x + barW / 2}" y="${height - 6}" text-anchor="middle" font-size="10" fill="var(--text-faint)" font-family="var(--font-mono)">${labelFormatter(d)}</text>
      <text x="${x + barW / 2}" y="${y - 8}" text-anchor="middle" font-size="11" fill="var(--text-secondary)" font-family="var(--font-mono)" font-weight="600">${d.value}%</text>
    `;
  }).join('');
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${bars}</svg>`;
}

export function heatCells({ values, columns = 7 }) {
  // values: array of {date, count}; returns level 0-3 per cell based on count
  const max = Math.max(...values.map(v => v.count), 1);
  return values.map(v => {
    let level = 0;
    if (v.count > 0) level = 1;
    if (v.count >= Math.ceil(max * 0.5)) level = 2;
    if (v.count >= max && max > 0) level = 3;
    return `<div class="streak-day" data-level="${level}" data-tip="${new Date(v.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}: ${v.count} session${v.count===1?'':'s'}"></div>`;
  }).join('');
}

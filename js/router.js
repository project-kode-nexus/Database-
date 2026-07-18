// ==========================================================================
// ROUTER — tiny hash-based client router
// ==========================================================================

const routes = []; // { pattern: RegExp, keys: string[], handler: fn, guard?: fn }

function compile(path) {
  const keys = [];
  const pattern = path
    .replace(/\/:([^/]+)/g, (_, key) => { keys.push(key); return '/([^/]+)'; })
    .replace(/\*/g, '.*');
  return { regex: new RegExp(`^${pattern}$`), keys };
}

export function register(path, handler, guard = null) {
  const { regex, keys } = compile(path);
  routes.push({ regex, keys, handler, guard });
}

export function navigate(hash) {
  if (!hash.startsWith('#')) hash = '#' + hash;
  if (location.hash === hash) { handleRoute(); } else { location.hash = hash; }
}

function currentPath() {
  const hash = location.hash || '#/';
  return hash.slice(1) || '/';
}

async function handleRoute() {
  const path = currentPath().split('?')[0];
  const search = currentPath().includes('?') ? currentPath().split('?')[1] : '';
  const query = Object.fromEntries(new URLSearchParams(search));

  for (const r of routes) {
    const m = path.match(r.regex);
    if (m) {
      const params = {};
      r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
      if (r.guard) {
        const allowed = await r.guard(params, query);
        if (allowed === false) return;
      }
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
      await r.handler(params, query);
      return;
    }
  }
  // fallback
  const notFound = routes.find(r => r.__notFound);
  if (notFound) notFound.handler({}, {});
}

export function notFound(handler) {
  routes.push({ regex: /$^/, keys: [], handler, __notFound: true });
}

export function start() {
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

export function getQuery() {
  const raw = currentPath().includes('?') ? currentPath().split('?')[1] : '';
  return Object.fromEntries(new URLSearchParams(raw));
}

// Minimal hash router.
//   #/                                     -> home
//   #/course/<courseId>                    -> course
//   #/lesson/<courseId>/<chapterId>/<slug> -> lesson
//   #/profile                              -> profile
//   #/practice                             -> practice intro / summary
//   #/practice/<n>                         -> practice item n (1-based) of the running session
//   #/playground                           -> free Python playground
//   #/playground?code=<base64url(utf8)>    -> same, and opens the shared code as a new snippet (params.code)
// Handlers may return a cleanup function (or a promise of one) that runs before the next navigation.

export const hrefs = {
  home: () => '#/',
  course: (id) => `#/course/${encodeURIComponent(id)}`,
  lesson: (course, chapter, slug) => `#/lesson/${[course, chapter, slug].map(encodeURIComponent).join('/')}`,
  lessonKey: (key) => `#/lesson/${key.split('/').map(encodeURIComponent).join('/')}`,
  profile: () => '#/profile',
  practice: (item) => (item ? `#/practice/${Number(item)}` : '#/practice'),
  playground: () => '#/playground',
};

/** Parse a location hash into { name, params }. */
export function parseRoute(hash = location.hash) {
  const path = (hash || '').replace(/^#\/?/, '').split('?')[0];
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts.length === 0) return { name: 'home', params: {} };
  if (parts[0] === 'course' && parts[1]) return { name: 'course', params: { courseId: parts[1] } };
  if (parts[0] === 'lesson' && parts.length >= 4) return { name: 'lesson', params: { courseId: parts[1], chapterId: parts[2], slug: parts[3], key: parts.slice(1, 4).join('/') } };
  if (parts[0] === 'profile') return { name: 'profile', params: {} };
  if (parts[0] === 'playground' && parts.length === 1) {
    const code = new URLSearchParams((hash || '').split('?')[1] || '').get('code');
    return { name: 'playground', params: { code: code || null } };
  }
  if (parts[0] === 'practice') {
    const n = parts[1] === undefined ? null : Number(parts[1]);
    if (parts.length > 2 || (n !== null && !(Number.isInteger(n) && n >= 1))) return { name: 'notFound', params: { path } };
    return { name: 'practice', params: { item: n } };
  }
  return { name: 'notFound', params: { path } };
}

export function navigate(hash) {
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = hash;
}

/**
 * startRouter({ home, course, lesson, profile, practice, playground, notFound }, { onRoute })
 * Each handler gets (params, route). Returns { stop(), refresh() }.
 */
export function startRouter(handlers, { onRoute } = {}) {
  let cleanup = null;
  let token = 0;

  async function run() {
    const my = ++token;
    const route = parseRoute();
    if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { console.error(e); } }
    cleanup = null;
    if (onRoute) onRoute(route);
    const handler = handlers[route.name] || handlers.notFound;
    if (!handler) return;
    try {
      const result = await handler(route.params, route);
      if (my !== token) { if (typeof result === 'function') result(); return; }
      cleanup = result;
    } catch (e) {
      console.error('[PyQuest] route failed', e);
      if (handlers.error) handlers.error(e, route);
    }
  }

  window.addEventListener('hashchange', run);
  run();
  return { stop() { window.removeEventListener('hashchange', run); }, refresh: run };
}

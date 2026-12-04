// Output console: live stdout/stderr, error with line, test results, matplotlib figures.
import { h, icon, clear, button, mascot } from './components.js';

/**
 * createConsole() -> {
 *   el, appendOutput(stream, text), clear(), setStatus(text), setRunning(bool),
 *   showResult(result, { mode: 'run'|'check', expected?: string, code?: string })
 * }
 */
export function createConsole() {
  const statusEl = h('span', { class: 'console-status', 'aria-live': 'polite' });
  const clearBtn = button({ icon: 'trash', kind: 'ghost', cls: 'btn-icon btn-sm', title: 'Clear output', onClick: () => api.clear() });
  clearBtn.setAttribute('aria-label', 'Clear output');
  const head = h('div', { class: 'console-head' },
    h('span', { class: 'console-title' }, icon('terminal'), 'Output'), statusEl, clearBtn);
  const empty = h('div', { class: 'console-empty' }, mascot({ mood: 'idle', size: 56 }),
    h('p', null, 'Run your code to see what it prints.'));
  const out = h('pre', { class: 'console-out', 'aria-label': 'Program output' });
  const result = h('div', { class: 'console-result' });
  const body = h('div', { class: 'console-body', tabindex: '0' }, empty, out, result);
  const el = h('div', { class: 'console' }, head, body);

  let hasContent = false;
  const sync = () => { empty.hidden = hasContent; };
  const scrollDown = () => { body.scrollTop = body.scrollHeight; };

  const api = {
    el,
    appendOutput(stream, text) {
      if (!text) return;
      hasContent = true;
      sync();
      const span = h('span', { class: stream === 'stderr' ? 'out-err' : 'out-std' }, text);
      out.append(span);
      scrollDown();
    },
    clear() {
      clear(out);
      clear(result);
      hasContent = false;
      sync();
      statusEl.textContent = '';
    },
    setStatus(text) { statusEl.textContent = text || ''; },
    setRunning(on) { el.classList.toggle('is-running', !!on); },
    showResult(res, opts = {}) {
      clear(result);
      if (!res) return;
      const { mode = 'run', expected = null, code = '' } = opts;
      hasContent = true;
      sync();
      // If output was not streamed, fill it from the result.
      if (!out.childNodes.length) {
        if (res.stdout) out.append(h('span', { class: 'out-std' }, res.stdout));
        if (res.stderr) out.append(h('span', { class: 'out-err' }, res.stderr));
      }
      if (res.error) result.append(errorCard(res.error, code));
      const tests = res.tests || [];
      if (tests.length) result.append(testList(tests));
      if (mode === 'check' && !res.ok && !res.error && !tests.length && expected != null) {
        result.append(expectedDiff(expected, res.stdout || ''));
      }
      if (res.figures && res.figures.length) {
        const wrap = h('div', { class: 'figures' });
        res.figures.forEach((b64, i) => wrap.append(h('figure', { class: 'figure' },
          h('img', { src: 'data:image/png;base64,' + b64, alt: `Figure ${i + 1}` }))));
        result.append(wrap);
      }
      if (mode === 'check') result.append(verdict(res, tests));
      else if (res.ok && !res.error) {
        result.append(h('div', { class: 'run-done' }, icon('check'), `Finished${res.duration_ms != null ? ' in ' + fmtMs(res.duration_ms) : ''}`));
      }
      scrollDown();
    },
  };
  sync();
  return api;
}

const fmtMs = (ms) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);

function verdict(res, tests) {
  const passed = tests.filter((t) => t.passed).length;
  const ok = !!res.ok;
  let msg;
  if (ok) msg = tests.length ? `All ${tests.length} test${tests.length === 1 ? '' : 's'} passed` : 'Output matches. Well cast!';
  else if (res.error) msg = 'Your code crashed before the check could finish';
  else if (tests.length) msg = `${passed} of ${tests.length} tests passed`;
  else msg = 'Output does not match yet';
  return h('div', { class: `verdict ${ok ? 'is-pass' : 'is-fail'}`, role: 'status' },
    h('span', { class: 'verdict-icon' }, icon(ok ? 'shield' : 'x')), h('span', null, msg));
}

function errorCard(error, code) {
  const lines = String(code || '').split('\n');
  const line = error.line;
  const src = line && lines[line - 1] != null ? lines[line - 1] : null;
  const card = h('div', { class: 'errcard', role: 'alert' },
    h('div', { class: 'errcard-head' },
      h('span', { class: 'errcard-type' }, error.type || 'Error'),
      line ? h('span', { class: 'errcard-line' }, `line ${line}`) : null),
    h('p', { class: 'errcard-msg' }, error.message || ''));
  if (src !== null) {
    card.append(h('pre', { class: 'errcard-src' },
      h('span', { class: 'errcard-no' }, String(line)), h('span', null, src || ' ')));
  }
  if (error.traceback) {
    card.append(h('details', { class: 'errcard-tb' }, h('summary', null, 'Full traceback'), h('pre', null, error.traceback)));
  }
  return card;
}

function testList(tests) {
  return h('ul', { class: 'tests' }, tests.map((t) =>
    h('li', { class: `test ${t.passed ? 'is-pass' : 'is-fail'}` },
      h('span', { class: 'test-icon' }, icon(t.passed ? 'check' : 'x')),
      h('span', { class: 'test-name' }, String(t.name || '').replace(/^test_/, '').replace(/_/g, ' ')),
      !t.passed && t.message ? h('code', { class: 'test-msg' }, t.message) : null)));
}

function expectedDiff(expected, got) {
  const show = (s) => (s === '' ? '(nothing)' : s.replace(/\s+$/, ''));
  return h('div', { class: 'out-diff' },
    h('div', { class: 'diff-col is-got' }, h('h4', null, 'Your output'), h('pre', null, show(got))),
    h('div', { class: 'diff-col is-want' }, h('h4', null, 'Expected output'), h('pre', null, show(expected))));
}

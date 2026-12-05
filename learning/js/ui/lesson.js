// Lesson view: lesson text + task + hints on one side, editor / console on the other.
// Wide screens: split view. iPad portrait and narrow widths: tabs (Lesson / Code / Output).
// Presentation only. Grading, saving and XP are done by the integrator via callbacks.
import { h, icon, clear, button, mascot, platformBadge, confirmDialog, prettify, lessonTypeIcon, lessonTypeLabel } from './components.js';
import { createConsole } from './console.js';
import { renderQuiz } from './quiz.js';
import { createKeybar } from './keybar.js';
import { practiceDots } from './practice.js';
import { createOraclePanel } from './oracle.js';
import { burst } from './fx.js';

/** Must match the media query in css/app.css that switches to the tabbed layout. */
export const TABBED_QUERY = '(max-width: 899px), (max-width: 1100px) and (orientation: portrait)';

/* ------------------------------------------------------- editor loading */

async function loadEditorFactory() {
  try {
    const mod = await import('./editor.js');
    if (mod && typeof mod.createEditor === 'function') return mod.createEditor;
  } catch (e) { /* editor.js not available: fall back to a textarea */ }
  return null;
}

/** Same API as editor.js, built on a plain <textarea>. */
function createTextareaEditor(parent, { doc = '', readOnly = false, onChange, fontSize = 15 } = {}) {
  const ta = h('textarea', {
    class: 'fallback-editor', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off',
    'aria-label': readOnly ? 'Code (read only)' : 'Code editor', wrap: 'off',
  });
  ta.value = doc;
  ta.readOnly = !!readOnly;
  ta.style.fontSize = fontSize + 'px';
  const fire = () => { if (onChange) onChange(ta.value); };
  ta.addEventListener('input', fire);
  ta.addEventListener('keydown', (e) => {
    if (readOnly) return;
    if (e.key === 'Tab') { e.preventDefault(); api.indent(e.shiftKey); }
    else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      // keep the indentation of the current line
      const v = ta.value, s = ta.selectionStart;
      const lineStart = v.lastIndexOf('\n', s - 1) + 1;
      const m = /^[ \t]*/.exec(v.slice(lineStart, s))[0];
      const extra = /:\s*$/.test(v.slice(lineStart, s)) ? '    ' : '';
      e.preventDefault();
      api.insertText('\n' + m + extra);
    }
  });
  parent.append(ta);
  const api = {
    getValue: () => ta.value,
    setValue(s) { ta.value = s; fire(); },
    insertText(s) {
      ta.focus();
      const a = ta.selectionStart, b = ta.selectionEnd;
      ta.setRangeText(s, a, b, 'end');
      fire();
    },
    indent(outdent = false) {
      ta.focus();
      const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
      if (a === b && !outdent) { api.insertText('    '); return; }
      const ls = v.lastIndexOf('\n', a - 1) + 1;
      const block = v.slice(ls, b);
      const out = block.split('\n').map((l) => (outdent ? l.replace(/^( {1,4}|\t)/, '') : '    ' + l)).join('\n');
      ta.setRangeText(out, ls, b, 'preserve');
      ta.setSelectionRange(ls, ls + out.length);
      fire();
    },
    focus() { ta.focus(); },
    setErrorLine() { /* no line decoration in the plain textarea fallback */ },
    revealLine(line) {
      const lines = ta.value.split('\n');
      const n = Math.min(Math.max(1, Math.floor(Number(line)) || 1), lines.length);
      const pos = lines.slice(0, n - 1).reduce((a, l) => a + l.length + 1, 0);
      ta.focus();
      ta.setSelectionRange(pos, pos + lines[n - 1].length);
    },
    destroy() { ta.remove(); },
  };
  return api;
}

export async function makeEditor(parent, opts) {   // also used by the playground (js/ui/playground.js)
  const factory = await loadEditorFactory();
  if (factory) {
    try { return factory(parent, opts); } catch (e) { console.warn('[PyQuest] editor.js failed, using textarea fallback', e); clear(parent); }
  }
  return createTextareaEditor(parent, opts);
}

/* ---------------------------------------------------------------- view */

/**
 * renderLesson(el, {
 *   lesson, mode, canRun, savedCode, done, fontSize,
 *   onRun(code, stdin), onSubmit(code, stdin), onStop(), onCodeChange(code),
 *   onComplete(), onQuizWrong?() (a wrong quiz pick), onRevealHint(i), onRevealSolution(), onNext(), onPrev?(),
 *   practice?: { index, total, isLast, statuses, onSkip() }   // practice replay: "Practice 2/5" header, no prev/next lesson links,
 *                                         // onNext() = next practice item, no "completed" state
 * }) -> controller {
 *   setRunning(bool), setStatus(text), appendOutput(stream, text), clearOutput(),
 *   setInteractive(on, send(text))   // PC-mode Run: input line under the output (see console.js)
 *   gotoLine(line)                   // show the Code tab, scroll the editor to the line and focus it
 *   showResult(harnessResult, { mode?: 'run'|'check' }), markComplete({ xpGained }),   // also the Oracle's "last result"
 *   setCanRun(bool), getCode(), setCode(s), showTab('lesson'|'code'|'output'), ready: Promise, destroy()
 * }
 * For type "output" lessons, onSubmit receives the learner's typed answer as its first argument.
 */
export function renderLesson(el, opts = {}) {
  const {
    lesson, mode = 'pyodide', savedCode = null, done: wasDone = false, fontSize = 15,
    onRun, onSubmit, onStop, onCodeChange, onComplete, onRevealHint, onRevealSolution, onNext, onPrev, practice = null, onOracleUse, onQuizWrong,
  } = opts;
  let canRun = opts.canRun !== false;
  const type = lesson.type || 'code';
  const isCode = type === 'code';
  const isOutput = type === 'output';
  const hasWork = isCode || isOutput;
  const check = lesson.check || 'none';
  const manual = isCode && (check === 'manual' || check === 'none');
  const needsServer = lesson.runtime === 'pc';

  clear(el);
  const root = h('div', { class: `lesson type-${type} ${hasWork ? 'has-work' : 'no-work'}${lesson.boss ? ' is-boss' : ''}`, 'data-tab': 'lesson' });
  el.append(root);

  let editor = null;
  let answerEditor = null; // read-only `show` code for output lessons
  let pendingCode = savedCode != null ? savedCode : (lesson.starter || '');
  let running = false;
  let ranOnce = false;
  let completed = false;
  let lastCheckMode = 'run';
  let hintsShown = 0;
  let mountEditorHost = null;

  // iOS Safari zooms the page when an editable has a font-size below 16px.
  const touchFontSize = window.matchMedia('(pointer: coarse)').matches ? Math.max(16, fontSize) : fontSize;
  const tabbedMQ = window.matchMedia(TABBED_QUERY);
  const isTabbed = () => tabbedMQ.matches;

  /* ---- lesson pane ---- */
  const crumbs = h('a', { class: 'crumb', href: `#/course/${lesson.courseId}` }, icon('chevronLeft'), lesson.courseTitle || prettify(lesson.courseId));
  const badges = h('div', { class: 'lesson-badges' },
    h('span', { class: `chip chip-type is-${type}` }, icon(lessonTypeIcon(type)), lessonTypeLabel(type)),
    lesson.xp ? h('span', { class: 'chip chip-xp' }, icon('star'), `${lesson.xp} XP`) : null,
    lesson.boss ? h('span', { class: 'chip chip-boss' }, icon('skull'), 'Boss') : null,
    needsServer ? platformBadge('pc') : null,
    h('span', { class: 'chip chip-done', hidden: !wasDone }, icon('check'), 'Completed'));
  const lockBanner = h('div', { class: 'lockbanner', role: 'note' },
    h('span', { class: 'lockbanner-icon' }, icon('lock')),
    h('div', null,
      h('strong', null, 'This lesson needs the PyQuest PC server. '),
      'Start it on your PC and open ', h('code', null, 'http://<your-pc>:8765'), '.',
      lesson.next ? ' You can skip it for now: the lessons after it stay unlocked.' : null));

  const practiceBar = practice
    ? h('div', { class: 'practice-bar', role: 'status' },
      h('span', { class: 'practice-bar-title' }, h('span', { 'aria-hidden': 'true' }, '\u2694\uFE0F'), `Practice ${practice.index}/${practice.total}`),
      practiceDots(practice.statuses || [], practice.index - 1),
      h('span', { class: 'practice-bar-note' }, 'Fresh start from the starter code. Your saved work is untouched.'),
      h('span', { class: 'practice-bar-actions' },
        practice.onSkip ? h('button', { class: 'practice-bar-link', type: 'button', onClick: () => practice.onSkip() }, 'Skip') : null,
        h('a', { class: 'practice-bar-link', href: '#/practice' }, 'Leave')))
    : null;
  const lessonHead = h('header', { class: 'lesson-head' }, practiceBar, crumbs, badges, h('h1', { class: 'lesson-title' }, lesson.title));
  if (lesson.boss) crumbs.after(h('div', { class: 'boss-banner', 'aria-hidden': 'true' }, icon('skull'), 'Chapter boss'));
  const body = h('div', { class: 'prose lesson-body', html: lesson.bodyHtml || '' });
  const task = lesson.taskHtml
    ? h('section', { class: 'taskbox', 'aria-label': 'Your task' },
      h('h2', { class: 'taskbox-title' }, icon('sword'), 'Your task'),
      h('div', { class: 'prose', html: lesson.taskHtml }))
    : null;

  /* data files (`<lang> file:<name>` fences): read-only, collapsible, they exist in the program's folder when it runs */
  const fileNames = Object.keys(lesson.files || {});
  const filesEl = fileNames.length && hasWork
    ? h('section', { class: 'datafiles', 'aria-label': 'Data files' },
      fileNames.map((name) => h('details', { class: 'datafile' },
        h('summary', null, h('span', { class: 'datafile-icon', 'aria-hidden': 'true' }, '\u{1F4C4}'), h('span', { class: 'datafile-name' }, name), h('span', { class: 'datafile-note' }, 'read-only')),
        h('pre', { class: 'datafile-body', tabindex: '0', 'aria-label': `Contents of ${name}` }, h('code', null, lesson.files[name])))))
    : null;

  /* hints */
  const hints = lesson.hintsHtml || [];
  let hintsEl = null;
  if (hints.length && type !== 'reading') {
    const list = h('ol', { class: 'hint-list' });
    const counter = h('span', { class: 'hint-count' }, `0 of ${hints.length}`);
    const revealBtn = button({
      label: 'Reveal hint', icon: 'bulb', kind: 'secondary', cls: 'btn-sm',
      onClick: () => {
        const i = hintsShown++;
        list.append(h('li', { class: 'hint is-new' }, h('div', { class: 'prose', html: hints[i] })));
        counter.textContent = `${hintsShown} of ${hints.length}`;
        if (hintsShown >= hints.length) revealBtn.hidden = true;
        else revealBtn.querySelector('.btn-label').textContent = 'Reveal next hint';
        if (onRevealHint) onRevealHint(i);
      },
    });
    hintsEl = h('section', { class: 'hints', 'aria-label': 'Hints' },
      h('div', { class: 'hints-head' }, h('h2', null, icon('bulb'), 'Hints'), counter), list, revealBtn);
  }

  /* solution */
  let solutionEl = null;
  if (hasWork && lesson.solution) {
    const holder = h('div', { class: 'solution-body', hidden: true });
    const revealBtn = button({
      label: 'Reveal solution', icon: 'scroll', kind: 'ghost', cls: 'btn-sm',
      onClick: async () => {
        const ok = await confirmDialog({
          title: 'Reveal the solution?',
          message: 'Trying a bit longer is the best way to learn. If you reveal it, you can still finish the lesson.',
          confirmText: 'Show solution', cancelText: 'Keep trying', mascotMood: 'think',
        });
        if (!ok) return;
        revealBtn.hidden = true;
        holder.hidden = false;
        holder.append(h('pre', { class: 'solution-code' }, lesson.solutionHtml ? h('code', { class: 'language-python', html: lesson.solutionHtml }) : h('code', null, lesson.solution)));
        if (isCode) {
          holder.append(button({
            label: 'Copy into editor', icon: 'copy', kind: 'secondary', cls: 'btn-sm',
            onClick: () => { api.setCode(lesson.solution); api.showTab('code'); },
          }));
        }
        if (onRevealSolution) onRevealSolution();
        if (practice) { revealedInPractice = true; revealNote.hidden = false; nextBtn.hidden = false; }
      },
    });
    solutionEl = h('section', { class: 'solution' }, revealBtn, holder);
  }

  // The Oracle (AI tutor). It reads the lesson, the current code and the last Run/Submit result when a question is sent.
  let lastResult = null;
  const oracle = createOraclePanel({
    getContext: () => ({ lesson, get code() { return api.getCode(); }, lastResult }),   // `code` is read lazily (api is defined below)
    onUse: onOracleUse,
  });

  /* quiz / reading */
  let quizCtl = null;
  let quizMount = null;
  if (type === 'quiz') {
    quizMount = h('div', { class: 'quiz-mount' });
  }
  let continueBtn = null;
  if (type === 'reading') {
    continueBtn = button({ label: 'Continue', icon: 'chevronRight', kind: 'gold', cls: 'btn-lg', onClick: () => onComplete && onComplete() });
  }

  const completeCard = h('section', { class: 'complete-card', hidden: true, 'aria-live': 'polite' });
  const prevLink = lesson.prev ? h('a', { class: 'btn btn-ghost btn-sm', href: `#/lesson/${lesson.prev.key}`, onClick: (e) => { if (onPrev) { e.preventDefault(); onPrev(); } } }, icon('chevronLeft'), h('span', { class: 'btn-label' }, lesson.prev.title)) : h('span');
  const nextLink = lesson.next
    ? button({ label: lesson.next.title, icon: 'chevronRight', kind: 'ghost', cls: 'btn-sm btn-next', onClick: () => onNext && onNext() })
    : h('span');
  nextLink.classList && nextLink.classList.add('is-next');
  const lessonFoot = h('nav', { class: 'lesson-foot', 'aria-label': 'Lesson navigation', hidden: !!practice }, prevLink, nextLink);

  const paneLesson = h('section', { class: 'pane pane-lesson', 'aria-label': 'Lesson' },
    h('div', { class: 'pane-scroll' },
      h('div', { class: 'pane-inner' },
        lessonHead, needsServer ? lockBanner : null, body, task, filesEl, quizMount,
        continueBtn ? h('div', { class: 'continue-row' }, continueBtn) : null,
        hintsEl, solutionEl, hasWork || type === 'quiz' ? oracle : null,
        completeCard, lessonFoot)));

  /* ---- work column (editor + actions + console) ---- */
  let paneWork = null;
  let stdinEl = null;
  let answerEl = null;
  let feedbackEl = null;
  const consoleCtl = isCode ? createConsole({ onGotoLine: (line) => api.gotoLine(line) }) : null;

  const runBtn = button({ label: 'Run', icon: 'play', kind: 'primary', cls: 'act-run', title: 'Run (Ctrl+Enter)', onClick: () => doRun(false) });
  const stopBtn = button({ label: 'Stop', icon: 'stop', kind: 'danger', cls: 'act-stop', onClick: () => onStop && onStop() });
  stopBtn.hidden = true;
  const submitBtn = button({ label: isOutput ? 'Check answer' : 'Submit', icon: 'shield', kind: 'gold', cls: 'act-submit', onClick: () => doRun(true) });
  const manualBtn = button({ label: check === 'none' ? 'Mark as done' : 'It works!', icon: 'check', kind: 'gold', cls: 'act-manual', onClick: () => onComplete && onComplete() });
  manualBtn.hidden = true;
  const nextBtn = button({
    label: practice ? (practice.isLast ? 'See summary' : 'Next item') : lesson.next ? 'Next lesson' : 'Back to the map', icon: 'chevronRight', kind: 'gold', cls: 'act-next',
    // Practice, solution revealed but not submitted: "Next item" = Skip (marks the item missed, then advances).
    onClick: () => (practice && revealedInPractice && !completed && practice.onSkip ? practice.onSkip()
      : practice || lesson.next ? (onNext && onNext()) : (location.hash = `#/course/${lesson.courseId}`)),
  });
  nextBtn.hidden = true;
  let revealedInPractice = false;
  const revealNote = h('span', { class: 'act-note', hidden: true }, 'Solution revealed: this item earns no XP.');
  const statusEl = h('span', { class: 'act-status', 'aria-live': 'polite' });
  const lockNote = h('span', { class: 'act-lock', hidden: canRun || !needsServer }, icon('lock'), 'Needs PC server');
  const resetBtn = button({ icon: 'reset', kind: 'ghost', cls: 'btn-icon act-reset', title: 'Reset to starter code', onClick: resetCode });
  resetBtn.setAttribute('aria-label', 'Reset to starter code');

  const actionbar = h('div', { class: 'actionbar' },
    h('div', { class: 'act-main' },
      isCode ? [runBtn, stopBtn] : null,
      !manual || isOutput ? submitBtn : null,
      isCode && manual ? manualBtn : null,
      nextBtn),
    h('div', { class: 'act-side' }, revealNote, lockNote, statusEl, isCode ? resetBtn : null));
  if (isCode && manual) { /* no submit for manual/none */ }

  if (hasWork) {
    const keybar = createKeybar({ getEditor: () => editor });
    const keyToggle = h('button', { class: 'btn btn-ghost btn-icon key-toggle', type: 'button', title: 'Show or hide code keys', 'aria-pressed': 'false', 'aria-label': 'Toggle code keys' },
      h('span', { class: 'key-toggle-glyph', 'aria-hidden': 'true' }, '{ }'));
    keyToggle.addEventListener('click', () => {
      const on = root.classList.toggle('force-keys');
      keyToggle.setAttribute('aria-pressed', String(on));
    });
    const editorHost = h('div', { class: 'editor-host', 'aria-busy': 'true' }, h('div', { class: 'editor-skel' }, 'Opening the spellbook...'));
    const toolbar = h('div', { class: 'work-toolbar' },
      h('span', { class: 'file-chip' }, icon('code'), isOutput ? 'predict.py' : 'main.py'),
      isOutput ? h('span', { class: 'toolbar-note' }, 'Read-only') : null,
      h('span', { class: 'grow' }), isCode ? keyToggle : null);

    const paneCode = h('section', { class: 'pane pane-code', 'aria-label': 'Code' }, toolbar, isCode ? keybar : null, editorHost);

    if (isCode) {
      stdinEl = h('details', { class: 'stdin', open: !!(lesson.stdin && lesson.stdin.trim()) },
        h('summary', null, icon('chevronRight', 'stdin-caret'), 'Program input (stdin)', lesson.stdin ? h('span', { class: 'chip chip-mini' }, 'pre-filled') : null),
        h('textarea', { class: 'stdin-box', rows: '3', spellcheck: 'false', 'aria-label': 'Program input, one line per input() call', placeholder: 'One line per input() call' }));
      stdinEl.querySelector('textarea').value = lesson.stdin || '';
      paneCode.append(stdinEl);
    } else {
      // output lesson: answer box under the read-only code
      answerEl = h('textarea', { class: 'answer-box', rows: '5', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', 'aria-label': 'What will this print?', placeholder: 'Type exactly what the program prints...' });
      answerEl.value = savedCode || '';
      answerEl.addEventListener('input', () => onCodeChange && onCodeChange(answerEl.value));
      feedbackEl = h('div', { class: 'answer-feedback', 'aria-live': 'polite' });
      paneCode.classList.add('pane-predict');
      paneCode.append(h('div', { class: 'answer' },
        h('label', { class: 'answer-label', for: 'answer-box' }, h('span', { class: 'answer-q' }, 'What will this print?')),
        answerEl, feedbackEl));
      answerEl.id = 'answer-box';
    }

    paneWork = h('div', { class: 'work' }, paneCode, actionbar);
    if (isCode) {
      const paneOut = h('section', { class: 'pane pane-output', 'aria-label': 'Output' }, consoleCtl.el);
      paneWork.append(paneOut);
    }

    mountEditorHost = editorHost;
  }

  /* ---- tabs ---- */
  let tabs = null;
  if (hasWork) {
    const defs = isCode
      ? [['lesson', 'Lesson', 'scroll'], ['code', 'Code', 'code'], ['output', 'Output', 'terminal']]
      : [['lesson', 'Lesson', 'scroll'], ['code', 'Predict', 'output']];
    tabs = h('div', { class: 'lesson-tabs', role: 'tablist', 'aria-label': 'Lesson sections' },
      defs.map(([key, label, ic]) => {
        const b = h('button', { class: 'tab', role: 'tab', type: 'button', 'data-tab': key, 'aria-selected': key === 'lesson' ? 'true' : 'false' }, icon(ic), h('span', null, label));
        b.addEventListener('click', () => api.showTab(key));
        return b;
      }));
    root.append(tabs);
  }
  root.append(paneLesson);
  if (paneWork) root.append(paneWork);

  /* ---- behaviours ---- */
  function mountEditors(editorHost) {
    const codeDoc = isOutput ? (lesson.show || '') : pendingCode;
    api.ready = makeEditor(editorHost, {
      doc: codeDoc, readOnly: isOutput, fontSize: touchFontSize,
      onChange: isOutput ? undefined : (v) => { pendingCode = v; if (onCodeChange) onCodeChange(v); },
    }).then((ed) => {
      editorHost.querySelectorAll('.editor-skel').forEach((n) => n.remove());
      editorHost.removeAttribute('aria-busy');
      if (isOutput) answerEditor = ed; else editor = ed;
      return ed;
    });
  }

  function doRun(isSubmit) {
    if (running || !canRun && needsServer) return;
    lastCheckMode = isSubmit ? 'check' : 'run';
    const stdin = stdinEl ? stdinEl.querySelector('textarea').value : '';
    if (isOutput) {
      feedbackEl.className = 'answer-feedback';
      clear(feedbackEl);
      if (onSubmit) onSubmit(answerEl.value, '');
      return;
    }
    if (consoleCtl) consoleCtl.clear();
    if (editor) editor.setErrorLine(null);
    ranOnce = true;
    if (isTabbed()) api.showTab('output');
    const code = api.getCode();
    if (isSubmit) { if (onSubmit) onSubmit(code, stdin); } else if (onRun) onRun(code, stdin);
  }

  async function resetCode() {
    const ok = await confirmDialog({ title: 'Reset your code?', message: 'Your current code will be replaced with the starter code.', confirmText: 'Reset code', cancelText: 'Cancel', danger: true });
    if (ok && editor) editor.setValue(lesson.starter || '');
  }

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && isCode) { e.preventDefault(); doRun(false); }
  });

  if (type === 'quiz') {
    quizCtl = renderQuiz(quizMount, { quizzes: lesson.quizzes || [], done: wasDone, onWrong: onQuizWrong, onAllCorrect: (optEl) => { burst(optEl || quizMount); if (onComplete) onComplete(); } });
  }

  function syncButtons() {
    const locked = needsServer && !canRun;
    runBtn.disabled = running || locked;
    submitBtn.disabled = running || locked;
    runBtn.hidden = running;
    stopBtn.hidden = !running;
    manualBtn.disabled = locked;
    manualBtn.hidden = !(manual && ranOnce && !running) || completed;
    lockNote.hidden = !locked;
    lockBanner.hidden = !locked;
    root.classList.toggle('is-locked', locked);
    root.classList.toggle('is-running', running);
  }

  function renderCompleteCard(xp, again, note) {
    clear(completeCard);
    if (practice) {
      completeCard.hidden = false;
      completeCard.classList.add('is-practice');
      completeCard.append(
        mascot({ mood: 'cheer', size: 72 }),
        h('div', { class: 'complete-text' },
          h('h2', null, 'Correct!'),
          xp ? h('p', { class: 'complete-xp' }, icon('star'), `+${xp} XP`) : h('p', { class: 'complete-xp is-quiet' }, note || 'No XP this time.')),
        button({ label: practice.isLast ? 'See summary' : 'Next item', icon: 'chevronRight', kind: 'gold', cls: 'btn-lg', onClick: () => onNext && onNext() }));
      return;
    }
    completeCard.hidden = false;
    completeCard.classList.toggle('is-replay', !!again);
    const target = lesson.next ? 'Next lesson' : 'Back to the map';
    completeCard.append(
      mascot({ mood: 'cheer', size: 72 }),
      h('div', { class: 'complete-text' },
        h('h2', null, again ? 'Lesson completed' : lesson.boss ? 'Boss defeated!' : 'Lesson complete!'),
        xp ? h('p', { class: 'complete-xp' }, icon('star'), `+${xp} XP`) : h('p', { class: 'complete-xp is-quiet' }, 'Already in your logbook.')),
      button({ label: target, icon: 'chevronRight', kind: 'gold', cls: 'btn-lg', onClick: () => (lesson.next ? (onNext && onNext()) : (location.hash = `#/course/${lesson.courseId}`)) }));
  }

  const api = {
    ready: Promise.resolve(),
    setRunning(on) {
      running = !!on;
      if (on) ranOnce = true;
      if (consoleCtl) consoleCtl.setRunning(on);
      syncButtons();
    },
    setStatus(text) { statusEl.textContent = text || ''; },
    appendOutput(stream, text) { if (consoleCtl) consoleCtl.appendOutput(stream, text); },
    clearOutput() {
      if (consoleCtl) consoleCtl.clear();
      if (editor) editor.setErrorLine(null);
      if (feedbackEl) { clear(feedbackEl); feedbackEl.className = 'answer-feedback'; }
    },
    showResult(res, o = {}) {
      const mode2 = o.mode || lastCheckMode;
      lastResult = { ...(res || {}), mode: mode2 };
      if (oracle.refresh) oracle.refresh();
      if (isOutput) {
        clear(feedbackEl);
        const ok = !!(res && res.ok);
        feedbackEl.className = 'answer-feedback ' + (ok ? 'is-good' : 'is-bad');
        if (ok && mode2 === 'check') burst(feedbackEl);   // correct-answer burst
        feedbackEl.append(h('span', { class: 'fb-icon' }, icon(ok ? 'shield' : 'x')),
          h('span', null, ok ? 'Correct. Your prediction matches.' : 'Not quite. Trace the code line by line and try again.'));
        return;
      }
      if (consoleCtl) consoleCtl.showResult(res, { mode: mode2, expected: lesson.expected, code: api.getCode() });
      if (res && res.ok && mode2 === 'check') burst(submitBtn);   // correct-answer burst around the Submit button
      // `error.line` is a line of the learner's main.py: mark it in the editor (cleared by the next edit or run).
      if (editor && res && res.error && Number.isInteger(res.error.line) && res.error.line > 0) editor.setErrorLine(res.error.line);
      if (isTabbed()) api.showTab('output');
    },
    markComplete({ xpGained = 0, note = '' } = {}) {
      completed = true;
      root.classList.add('is-done');
      if (!practice) badges.querySelector('.chip-done').hidden = false;
      renderCompleteCard(xpGained, false, note);
      if (continueBtn) continueBtn.closest('.continue-row').hidden = true;
      nextBtn.hidden = false;
      submitBtn.hidden = true;
      manualBtn.hidden = true;
      completeCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },
    setCanRun(v) { canRun = !!v; syncButtons(); },
    setInteractive(on, send) { if (consoleCtl) consoleCtl.setInteractive(on, send); },
    gotoLine(line) {
      if (!editor || !isCode) return;
      api.showTab('code');
      editor.revealLine(line);
    },
    getCode() { return isOutput ? (answerEl ? answerEl.value : '') : (editor ? editor.getValue() : pendingCode); },
    setCode(s) { pendingCode = s; if (editor) editor.setValue(s); },
    showTab(name) {
      if (!tabs) return;
      if (!isCode && name === 'output') name = 'code';
      root.dataset.tab = name;
      tabs.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    },
    destroy() {
      try { if (editor) editor.destroy(); if (answerEditor) answerEditor.destroy(); } catch (e) { /* ignore */ }
      clear(el);
    },
  };

  syncButtons();
  if (mountEditorHost) mountEditors(mountEditorHost);
  if (wasDone) {
    root.classList.add('is-done');
    renderCompleteCard(0, true);
    nextBtn.hidden = false;
    submitBtn.hidden = true;
    if (continueBtn) continueBtn.closest('.continue-row').hidden = true;
  }
  return api;
}

// Multiple-choice quiz blocks. Presentation only: it tells the caller when every
// question has been answered correctly; the caller decides what that earns.
import { h, icon, clear } from './components.js';
import { playSound } from '../sound.js';

const LETTERS = 'ABCDEFGH';

function looksLikeCode(text) {
  let t = String(text).trim();
  if (t.includes('\n')) return false; // an option with a code block renders as blocks, not as one code line
  if (/^`[^`]+`$/.test(t)) return true; // the whole option is inline code
  t = t.replace(/`/g, '');
  if (/^(None|True|False)$/.test(t)) return true;
  const words = t.split(/\s+/).length;
  return words <= 4 && /[()[\]{}"'=.:_+*/%<>\d]/.test(t);
}

/**
 * renderQuiz(el, { quizzes, done, onAllCorrect(), onProgress?(correct, total), onWrong?() })
 * quizzes: [{ questionHtml, options: [String], optionsHtml?: [String] (inline HTML, preferred), answer: Number, explanationHtml }]
 * done: render already solved (no callbacks fire).
 * Returns { reset(), isComplete() }.
 */
export function renderQuiz(el, { quizzes = [], done = false, onAllCorrect, onProgress, onWrong } = {}) {
  clear(el);
  el.classList.add('quiz');
  const total = quizzes.length;
  let correct = 0;
  let fired = false;

  const meter = h('div', { class: 'quiz-meter', 'aria-live': 'polite' });
  const list = h('div', { class: 'quiz-list' });
  el.append(meter, list);

  function paintMeter() {
    clear(meter);
    const pips = h('span', { class: 'quiz-pips' });
    for (let i = 0; i < total; i++) pips.append(h('span', { class: 'pip' + (i < correct ? ' is-on' : '') }));
    meter.append(pips, h('span', { class: 'quiz-count' }, correct === total && total > 0
      ? 'All answered correctly'
      : `${correct} of ${total} answered correctly`));
  }

  function buildBlock(q, qi) {
    const wrongSet = new Set();
    let solved = false;
    const feedback = h('div', { class: 'quiz-feedback', 'aria-live': 'polite' });
    const optsEl = h('div', { class: 'quiz-options', role: 'radiogroup' });
    const card = h('section', { class: 'quiz-card' },
      h('div', { class: 'quiz-q' }, h('span', { class: 'quiz-no' }, String(qi + 1)), h('div', { class: 'quiz-qtext prose', html: q.questionHtml })),
      optsEl, feedback);

    const optBtns = q.options.map((text, oi) => {
      const b = h('button', { class: 'quiz-opt' + (looksLikeCode(text) ? ' is-code' : ''), type: 'button', role: 'radio', 'aria-checked': 'false' },
        h('span', { class: 'quiz-letter' }, LETTERS[oi] || String(oi + 1)),
        q.optionsHtml ? h('span', { class: 'quiz-opt-text', html: q.optionsHtml[oi] }) : h('span', { class: 'quiz-opt-text' }, text),
        h('span', { class: 'quiz-mark' }));
      b.addEventListener('click', () => choose(oi));
      optsEl.append(b);
      return b;
    });

    function markSolved(silent) {
      solved = true;
      card.classList.add('is-solved');
      optBtns.forEach((b, i) => {
        b.disabled = true;
        b.classList.toggle('is-correct', i === q.answer);
        b.classList.toggle('is-dim', i !== q.answer);
        b.setAttribute('aria-checked', i === q.answer ? 'true' : 'false');
        if (i === q.answer) { clear(b.querySelector('.quiz-mark')).append(icon('check')); }
      });
      clear(feedback);
      feedback.className = 'quiz-feedback is-good' + (silent ? '' : ' is-new');
      feedback.append(h('strong', null, 'Correct. '));
      if (q.explanationHtml) feedback.append(h('span', { class: 'prose', html: q.explanationHtml }));
    }

    function choose(oi) {
      if (solved || wrongSet.has(oi)) return;
      if (oi === q.answer) {
        markSolved(false);
        playSound('correct');
        correct++;
        paintMeter();
        if (onProgress) onProgress(correct, total);
        if (correct === total && !fired) { fired = true; if (onAllCorrect) onAllCorrect(optBtns[oi]); }
      } else {
        wrongSet.add(oi);
        playSound('wrong');
        if (onWrong) onWrong();
        const b = optBtns[oi];
        b.classList.add('is-wrong');
        b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
        b.disabled = true;
        clear(b.querySelector('.quiz-mark')).append(icon('x'));
        clear(feedback);
        feedback.className = 'quiz-feedback is-bad';
        feedback.append(h('strong', null, 'Not quite. '), 'Pick another answer.');
      }
    }

    if (done) { markSolved(true); }
    return { card, solved: () => solved };
  }

  function build() {
    clear(list);
    correct = done ? total : 0;
    fired = !!done;
    quizzes.forEach((q, i) => list.append(buildBlock(q, i).card));
    paintMeter();
  }
  build();

  return {
    reset() { fired = false; done = false; build(); },
    isComplete() { return correct === total; },
  };
}

// Sound effects, synthesized with the Web Audio API (no audio files).
//
//   initSound()            -> installs the gesture unlock + the subtle "tap" on primary buttons (call once at boot)
//   playSound(name, opts?) -> 'correct' | 'wrong' | 'xp' | 'levelUp' | 'achievement' | 'tap' | 'practiceDone'
//                             plays only when settings.sound is on (opts.force: the "Test sound" button plays anyway)
//   primeSound()           -> create / resume the shared AudioContext; call it from a user gesture (the sound toggle does)
//   soundEnabled()         -> settings.sound
//   soundLog()             -> names of the last sounds that were really played (for tests)
//
// Sound is OFF by default (settings.sound, settings.volume 0..1 in the save). Nothing touches Web Audio until the learner turns
// it on: the one shared AudioContext is created or resumed only inside a user gesture, because iOS keeps it suspended otherwise.
import { getState } from './state.js';

const DEFAULT_VOLUME = 0.6;
let ctx = null;
let master = null;
const log = [];
const lastAt = {};

const settings = () => { try { return getState().settings || {}; } catch { return {}; } };
export const soundEnabled = () => settings().sound === true;
const volume = () => {
  const v = Number(settings().volume);
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : DEFAULT_VOLUME;
};

/** Creates (once) or resumes the shared AudioContext. Returns it, or null when Web Audio is not available. */
function ensureContext() {
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  if (!ctx) {
    try {
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();   // keeps chords from clipping
      master = ctx.createGain();
      master.connect(comp);
      comp.connect(ctx.destination);
    } catch { ctx = null; return null; }
  }
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch { /* ignore */ } }
  return ctx;
}

/** Call from a click/key/touch handler. Does nothing while sound is off. */
export function primeSound() {
  if (!soundEnabled()) return null;
  return ensureContext();
}

/* ------------------------------------------------------------ synthesis */

const NOTE = { C4: 261.63, G4: 392, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760, C7: 2093, E7: 2637.02, G7: 3135.96 };

/** One enveloped oscillator. t = start (s, ctx time), peak = gain (0..1 of the master volume). */
function tone(t, { freq, dur = 0.3, type = 'sine', peak = 0.3, attack = 0.006, to = null, detune = 0 }) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  if (detune) osc.detune.value = detune;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

/** A bell-like note: a sine with a quiet octave overtone. */
const bell = (t, freq, dur = 0.5, peak = 0.28) => {
  tone(t, { freq, dur, peak });
  tone(t, { freq: freq * 2, dur: dur * 0.6, peak: peak * 0.22 });
};

const SOUNDS = {
  // bright two-note chime, rising
  correct: (t) => { bell(t, NOTE.C6, 0.42, 0.26); bell(t + 0.11, NOTE.G6, 0.6, 0.26); },
  // soft low thud: a sine that drops in pitch, no harsh edge
  wrong: (t) => { tone(t, { freq: 190, to: 62, dur: 0.24, peak: 0.55, attack: 0.012 }); tone(t, { freq: 95, to: 50, dur: 0.2, peak: 0.25, attack: 0.012, type: 'triangle' }); },
  // tiny tick
  xp: (t) => { tone(t, { freq: 1900, to: 1500, dur: 0.05, peak: 0.12, attack: 0.002 }); },
  // short rising fanfare arpeggio with a held chord
  levelUp: (t) => {
    [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((f, i) => tone(t + i * 0.085, { freq: f, dur: 0.22, type: 'triangle', peak: 0.26 }));
    const end = t + 0.34;
    [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.E6].forEach((f) => tone(end, { freq: f, dur: 0.75, type: 'triangle', peak: 0.13 }));
    bell(end, NOTE.G6, 0.8, 0.12);
  },
  // sparkle: quick rising glints and a soft bell on top
  achievement: (t) => {
    [NOTE.E6, NOTE.A6, NOTE.C7, NOTE.E7, NOTE.G7].forEach((f, i) => tone(t + i * 0.06, { freq: f, dur: 0.28, peak: 0.13 }));
    bell(t + 0.3, NOTE.C6, 0.9, 0.2);
    bell(t + 0.3, NOTE.G6, 0.9, 0.12);
  },
  // very subtle click
  tap: (t) => { tone(t, { freq: 1100, to: 640, dur: 0.028, peak: 0.07, attack: 0.002, type: 'triangle' }); },
  // "ta-da": a quick pickup note, then a warm major chord
  practiceDone: (t) => {
    tone(t, { freq: NOTE.G4, dur: 0.14, type: 'triangle', peak: 0.22 });
    tone(t + 0.1, { freq: NOTE.C5, dur: 0.16, type: 'triangle', peak: 0.22 });
    [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((f) => tone(t + 0.22, { freq: f, dur: 0.7, type: 'triangle', peak: 0.14 }));
    bell(t + 0.22, NOTE.E6, 0.7, 0.1);
  },
};
export const SOUND_NAMES = Object.keys(SOUNDS);

/** Plays one effect (if sound is on). Never throws. */
export function playSound(name, { force = false } = {}) {
  const build = SOUNDS[name];
  if (!build) return false;
  if (!force && !soundEnabled()) return false;
  try {
    if (typeof document !== 'undefined' && document.hidden) return false;
    const now = Date.now();
    if (lastAt[name] && now - lastAt[name] < 35) return false;   // never stack the same effect
    const c = ensureContext();
    if (!c) return false;
    lastAt[name] = now;
    master.gain.value = Math.pow(volume(), 1.6) * 0.9;   // a gentle curve: the slider feels even
    build(c.currentTime + 0.012);
    log.push(name);
    if (log.length > 60) log.shift();
    return true;
  } catch (e) {
    console.warn('[PyQuest] sound failed', e);
    return false;
  }
}

export const soundLog = () => log.slice();

/* ----------------------------------------------------------------- boot */

let inited = false;
export function initSound() {
  if (inited || typeof document === 'undefined') return;
  inited = true;
  // Any gesture while sound is on creates / resumes the context, so effects that fire later (after a run finishes) are audible on iOS.
  const unlock = () => { if (soundEnabled()) ensureContext(); };
  for (const type of ['pointerdown', 'touchend', 'keydown']) document.addEventListener(type, unlock, { capture: true, passive: true });
  // The subtle tap on primary (purple/gold) buttons only.
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('.btn-primary, .btn-gold');
    if (b && !b.disabled) playSound('tap');
  }, true);
}

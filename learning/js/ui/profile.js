// Hero profile: level, stats, title ladder, achievements, settings, export/import/reset.
import { h, icon, clear, mascot, levelEmblem, flame, progressBar, button, confirmDialog } from './components.js';
import { createOracleSettings, focusOracleSettingsIfRequested } from './oracle-settings.js';
import { practiceCard } from './practice.js';
import { playSound, primeSound } from '../sound.js';

const RARITY_ORDER = ['legendary', 'epic', 'rare', 'common'];
const RARITY_LABEL = { legendary: 'Legendary', epic: 'Epic', rare: 'Rare', common: 'Common' };

function fmtDate(iso) {
  try { return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); } catch (e) { return ''; }
}

/**
 * renderProfile(el, { stats, achievements, onExport(), onImport(code), onReset(), settings, onSettings(s) })
 * stats: { level, title, xp, xpInLevel, xpForLevel, streak:{current,best,activeToday}, lessonsDone, lessonsTotal?, bossesDone,
 *          ladder?: [{ level, title, minXp }] }
 * achievements: [{ id, title, description, icon, rarity, hint, unlockedAt: ISO | null }]   (grouped by rarity; locked ones are dimmed and show their hint)
 * onExport(): string | Promise<string>      onImport(code): void | {ok:false,error} | Promise of those (throw = error)
 */
export function renderProfile(el, { stats, achievements = [], onExport, onImport, onReset, settings = {}, onSettings, practice = null } = {}) {
  clear(el);
  el.classList.add('profile-view');
  const s = stats;
  const st = { fontSize: 15, sound: false, volume: 0.6, ...settings };
  const streak = s.streak || { current: 0, best: 0 };

  /* ---- hero ---- */
  const hero = h('section', { class: 'hero-card' },
    levelEmblem({ level: s.level, progress: s.xpForLevel ? s.xpInLevel / s.xpForLevel : 1, size: 112 }),
    h('div', { class: 'hero-card-main' },
      h('h1', { class: 'hero-card-title' }, s.title),
      h('p', { class: 'hero-card-sub' }, `Level ${s.level}`),
      progressBar({ value: s.xpInLevel, max: s.xpForLevel, cls: 'bar-xp bar-lg', label: 'XP to next level' }),
      h('p', { class: 'hero-card-xp' }, `${s.xpInLevel} of ${s.xpForLevel} XP to level ${s.level + 1}`)),
    h('div', { class: 'hero-card-art', 'aria-hidden': 'true' }, mascot({ mood: 'cheer', size: 110 })));

  /* ---- stats ---- */
  const tile = (iconEl, value, label, cls = '') => h('div', { class: `stat ${cls}` }, h('span', { class: 'stat-icon' }, iconEl), h('span', { class: 'stat-value' }, String(value)), h('span', { class: 'stat-label' }, label));
  const lit = streak.current > 0 && streak.activeToday !== false;
  const statsRow = h('section', { class: 'stats', 'aria-label': 'Your stats' },
    tile(flame({ active: lit, size: 30 }), streak.current, streak.current === 1 ? 'day streak' : 'day streak', 'is-streak'),
    tile(icon('trophy'), streak.best, 'best streak'),
    tile(icon('star'), s.xp, 'total XP', 'is-xp'),
    tile(icon('check'), s.lessonsTotal ? `${s.lessonsDone}/${s.lessonsTotal}` : s.lessonsDone, 'lessons done'),
    tile(icon('skull'), s.bossesDone || 0, 'bosses defeated', 'is-boss'));

  /* ---- ladder ---- */
  let ladder = null;
  if (s.ladder && s.ladder.length) {
    const list = h('ol', { class: 'ladder' });
    s.ladder.forEach((r) => {
      const state = r.level < s.level ? 'is-past' : r.level === s.level ? 'is-now' : 'is-future';
      list.append(h('li', { class: `rung ${state}` },
        h('span', { class: 'rung-lvl' }, String(r.level)),
        h('span', { class: 'rung-title' }, r.title),
        h('span', { class: 'rung-xp' }, `${r.minXp} XP`)));
    });
    ladder = h('section', { class: 'panel' }, h('h2', { class: 'panel-title' }, 'Path of titles'), list);
  }

  /* ---- achievements ---- */
  const unlocked = achievements.filter((a) => a.unlockedAt).length;
  const groups = h('div', { class: 'ach-groups' });
  RARITY_ORDER.forEach((rarity) => {
    const list = achievements.filter((a) => (RARITY_ORDER.includes(a.rarity) ? a.rarity : 'common') === rarity)
      .sort((x, y) => (y.unlockedAt ? 1 : 0) - (x.unlockedAt ? 1 : 0) || (x.unlockedAt && y.unlockedAt ? String(x.unlockedAt).localeCompare(String(y.unlockedAt)) : 0));
    if (!list.length) return;
    const got = list.filter((a) => a.unlockedAt).length;
    const grid = h('div', { class: 'ach-grid' });
    list.forEach((a) => {
      const on = !!a.unlockedAt;
      grid.append(h('div', { class: `ach rarity-${rarity}${on ? ' is-on' : ' is-locked'}`, 'data-id': a.id, 'data-rarity': rarity },
        h('span', { class: 'ach-badge', 'aria-hidden': 'true' }, on ? (a.icon || '🏆') : icon('lock')),
        h('div', { class: 'ach-text' },
          h('strong', null, a.title),
          h('span', null, on ? a.description : (a.hint || a.description)),
          h('div', { class: 'ach-meta' },
            h('span', { class: `rarity-tag is-${rarity}` }, RARITY_LABEL[rarity]),
            on ? h('em', null, `Unlocked ${fmtDate(a.unlockedAt)}`) : h('em', { class: 'ach-hint' }, 'Locked')))));
    });
    groups.append(h('section', { class: `ach-group is-${rarity}`, 'aria-label': `${RARITY_LABEL[rarity]} achievements` },
      h('h3', { class: 'ach-group-title' }, RARITY_LABEL[rarity], h('small', null, `${got} / ${list.length}`)), grid));
  });
  const achPanel = h('section', { class: 'panel panel-ach' },
    h('div', { class: 'panel-head' }, h('h2', { class: 'panel-title' }, 'Achievements'), h('span', { class: 'chip ach-count' }, `${unlocked} / ${achievements.length} unlocked`)),
    progressBar({ value: unlocked, max: achievements.length || 1, cls: 'bar-ach', label: 'Achievements unlocked' }), groups);

  /* ---- settings ---- */
  const preview = h('pre', { class: 'font-preview', style: { fontSize: st.fontSize + 'px' } }, 'for spell in grimoire:\n    print(spell)');
  const sizeVal = h('output', { class: 'range-val' }, `${st.fontSize}px`);
  const range = h('input', { type: 'range', min: '12', max: '22', step: '1', value: String(st.fontSize), id: 'set-font', 'aria-label': 'Editor font size' });
  range.addEventListener('input', () => {
    st.fontSize = Number(range.value);
    sizeVal.textContent = st.fontSize + 'px';
    preview.style.fontSize = st.fontSize + 'px';
    if (onSettings) onSettings({ ...st });
  });
  const sound = h('input', { type: 'checkbox', id: 'set-sound', class: 'switch-input' });
  sound.checked = !!st.sound;
  const volVal = h('output', { class: 'range-val' }, Math.round(st.volume * 100) + '%');
  const volume = h('input', { type: 'range', min: '0', max: '100', step: '5', value: String(Math.round(st.volume * 100)), id: 'set-volume', 'aria-label': 'Sound volume' });
  const testBtn = button({ label: 'Test sound', icon: 'play', kind: 'secondary', cls: 'btn-sm', onClick: () => { primeSound(); playSound('correct', { force: true }); } });
  const syncSoundUi = () => volumeRow.classList.toggle('is-off', !st.sound);   // dimmed while sound is off, still adjustable for "Test sound"
  sound.addEventListener('change', () => {
    st.sound = sound.checked;
    if (onSettings) onSettings({ ...st });
    syncSoundUi();
    if (st.sound) { primeSound(); playSound('correct'); }   // inside the click: this is the gesture iOS needs to allow audio
  });
  volume.addEventListener('input', () => {
    st.volume = Number(volume.value) / 100;
    volVal.textContent = volume.value + '%';
    if (onSettings) onSettings({ ...st });
  });
  volume.addEventListener('change', () => { playSound('xp'); playSound('correct'); });   // a short preview at the new volume (only when sound is on)
  const volumeRow = h('div', { class: 'setting setting-volume' }, h('label', { for: 'set-volume' }, 'Volume'), h('div', { class: 'range-row' }, volume, volVal));
  const settingsPanel = h('section', { class: 'panel' },
    h('h2', { class: 'panel-title' }, 'Settings'),
    h('div', { class: 'setting' }, h('label', { for: 'set-font' }, 'Editor font size'), h('div', { class: 'range-row' }, range, sizeVal)),
    preview,
    h('div', { class: 'setting' }, h('label', { for: 'set-sound' }, 'Sound effects', h('small', null, 'Chimes for answers, level-ups and achievements. Off by default.')),
      h('div', { class: 'setting-controls' }, testBtn,
        h('label', { class: 'switch', for: 'set-sound' }, sound, h('span', { class: 'switch-track' }, h('span', { class: 'switch-knob' }))))),
    volumeRow);
  syncSoundUi();

  /* ---- save data ---- */
  const msg = h('p', { class: 'save-msg', 'aria-live': 'polite' });
  const setMsg = (text, kind) => { msg.textContent = text; msg.className = 'save-msg' + (kind ? ' is-' + kind : ''); };
  const exportBox = h('textarea', { class: 'code-box', readonly: true, rows: '3', 'aria-label': 'Your save code', hidden: true });
  const copyBtn = button({ label: 'Copy', icon: 'copy', kind: 'secondary', cls: 'btn-sm', onClick: async () => {
    try { await navigator.clipboard.writeText(exportBox.value); setMsg('Save code copied.', 'good'); } catch (e) { exportBox.select(); setMsg('Press Ctrl+C or long-press to copy.', ''); }
  } });
  copyBtn.hidden = true;
  const exportBtn = button({ label: 'Export save code', icon: 'download', kind: 'secondary', onClick: async () => {
    try {
      const code = onExport ? await onExport() : '';
      exportBox.value = code || '';
      exportBox.hidden = !code; copyBtn.hidden = !code;
      setMsg(code ? 'Keep this code somewhere safe. Paste it into another browser to continue there.' : 'Nothing to export yet.', code ? 'good' : '');
      if (code) exportBox.select();
    } catch (e) { setMsg('Export failed: ' + (e.message || e), 'bad'); }
  } });
  const importBox = h('textarea', { class: 'code-box', rows: '3', placeholder: 'Paste a PYQ1:... save code', spellcheck: 'false', 'aria-label': 'Save code to import' });
  const importBtn = button({ label: 'Import', icon: 'upload', kind: 'secondary', onClick: async () => {
    const code = importBox.value.trim();
    if (!code) { setMsg('Paste a save code first.', 'bad'); return; }
    const ok = await confirmDialog({ title: 'Replace your progress?', message: 'Importing replaces everything saved in this browser with the contents of the code.', confirmText: 'Import', cancelText: 'Cancel', danger: true });
    if (!ok) return;
    try {
      const r = onImport ? await onImport(code) : null;
      if (r && r.ok === false) setMsg(r.error || 'That code did not work.', 'bad');
      else { setMsg('Progress imported.', 'good'); importBox.value = ''; }
    } catch (e) { setMsg(e.message || 'That code did not work.', 'bad'); }
  } });
  const savePanel = h('section', { class: 'panel' },
    h('h2', { class: 'panel-title' }, 'Save data'),
    h('p', { class: 'panel-text' }, 'Your progress lives in this browser. Export a code to back it up or move to another device.'),
    h('div', { class: 'save-row' }, exportBtn, copyBtn), exportBox,
    h('div', { class: 'save-import' }, importBox, importBtn), msg);

  const resetBtn = button({ label: 'Reset all progress', icon: 'trash', kind: 'danger', onClick: async () => {
    const ok = await confirmDialog({ title: 'Reset everything?', message: 'XP, streak, achievements and your saved code will be erased. This cannot be undone. Export a save code first if you might want it back.', confirmText: 'Erase progress', cancelText: 'Keep it', danger: true, mascotMood: 'oops' });
    if (ok && onReset) onReset();
  } });
  const oraclePanel = createOracleSettings();   // key + model live in js/oracle.js (localStorage), not in the save code
  const dangerPanel = h('section', { class: 'panel panel-danger' }, h('h2', { class: 'panel-title' }, 'Danger zone'), resetBtn);

  el.append(hero, statsRow, ...(practice ? [practiceCard({ ...practice, cls: 'practice-card-profile' })] : []), h('div', { class: 'profile-cols' },
    h('div', { class: 'col' }, achPanel),
    h('div', { class: 'col' }, ladder, settingsPanel, oraclePanel, savePanel, dangerPanel)));
  focusOracleSettingsIfRequested(oraclePanel);
  return { destroy() { clear(el); } };
}

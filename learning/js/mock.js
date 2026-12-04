// Mock data in the exact shapes that content.js / gamify.js / state.js will return.
// Used only while the UI is built and browsed on its own. Swap for the real modules in main.js.

/* ------------------------------------------------------------- helpers */

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const KW = new Set(['def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'import', 'from', 'as', 'class', 'and', 'or', 'not', 'with', 'try', 'except', 'pass', 'break', 'continue']);
const BI = new Set(['print', 'input', 'len', 'range', 'int', 'str', 'float', 'open', 'type', 'sum', 'list']);

/** Very small Python highlighter that emits CodeMirror-style tok-* classes. */
function hl(code) {
  const re = /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(\d+(?:\.\d+)?)\b|([A-Za-z_][A-Za-z0-9_]*)(\s*\()?|([=+\-*/%<>!:]+)/gm;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    if (m[1]) out += `<span class="tok-comment">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="tok-string">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span class="tok-number">${m[3]}</span>`;
    else if (m[4]) {
      const w = m[4];
      const cls = KW.has(w) ? 'tok-keyword' : (w === 'True' || w === 'False' || w === 'None') ? 'tok-bool' : BI.has(w) ? 'tok-variableName tok-standard' : m[5] ? 'tok-variableName tok-function' : 'tok-variableName';
      out += `<span class="${cls}">${w}</span>${m[5] ? esc(m[5]) : ''}`;
    } else out += `<span class="tok-operator">${esc(m[6])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}
const pre = (code) => `<pre><code class="language-python">${hl(code)}</code></pre>`;
const ic = (s) => `<code>${esc(s)}</code>`;

/* -------------------------------------------------------------- catalog */

export const mockCatalog = [
  { id: 'python-basics', title: 'Python Basics', tagline: 'From print() to your first real program', description: 'Nine chapters of spells, loops and functions. Defeat a boss at the end of every region.', icon: '🐍', accent: '#f6c453', platform: 'any', status: 'full', difficulty: 'beginner', order: 1 },
  { id: 'backend', title: 'Backend Development', tagline: 'HTTP, JSON, FastAPI and SQLite', description: 'Build APIs.', icon: '🛠', accent: '#5ccfff', platform: 'mixed', status: 'stub', difficulty: 'intermediate', order: 2 },
  { id: 'numpy', title: 'NumPy', tagline: 'Arrays that think in bulk', description: '', icon: '🧮', accent: '#7aa2ff', platform: 'any', status: 'stub', difficulty: 'intermediate', order: 3 },
  { id: 'data-science', title: 'Data Science', tagline: 'pandas and matplotlib', description: '', icon: '📊', accent: '#3fdc9a', platform: 'any', status: 'stub', difficulty: 'intermediate', order: 4 },
  { id: 'dsa', title: 'Data Structures & Algorithms', tagline: 'Stacks, trees and Big-O', description: '', icon: '🌲', accent: '#c79bff', platform: 'any', status: 'stub', difficulty: 'advanced', order: 5 },
  { id: 'automation', title: 'Automation & CLI', tagline: 'Scripts that do the chores', description: '', icon: '⚙️', accent: '#ff9d5c', platform: 'mixed', status: 'stub', difficulty: 'intermediate', order: 6 },
  { id: 'pygame', title: 'Pygame', tagline: 'Make real 2D games', description: '', icon: '🎮', accent: '#ff7da0', platform: 'pc', status: 'stub', difficulty: 'intermediate', order: 7 },
  { id: 'ursina', title: 'Ursina 3D Games', tagline: 'Step into the third dimension', description: '', icon: '🧊', accent: '#ffd166', platform: 'pc', status: 'soon', difficulty: 'advanced', order: 8 },
];

/* ---------------------------------------------------------------- course */

const COURSE = {
  id: 'python-basics',
  title: 'Python Basics',
  tagline: 'From print() to your first real program',
  icon: '🐍',
  accent: '#f6c453',
  status: 'full',
  chapters: [
    {
      id: '01-first-steps', title: 'First Steps', description: 'print(), quotes and reading error messages',
      lessons: [
        { slug: '01-welcome', title: 'Welcome, Apprentice', type: 'reading', runtime: 'any' },
        { slug: '02-hello', title: 'Hello, World', type: 'code', runtime: 'any' },
        { slug: '03-predict', title: 'Predict the Output', type: 'output', runtime: 'any' },
        { slug: '04-print-quiz', title: 'What does print() return?', type: 'quiz', runtime: 'any' },
        { slug: '05-boss', title: 'Boss: The Banner', type: 'code', runtime: 'any', boss: true },
      ],
    },
    {
      id: '02-variables', title: 'Variables & Types', description: 'Names, numbers, strings and input()',
      lessons: [
        { slug: '01-names', title: 'Naming Things', type: 'code', runtime: 'any' },
        { slug: '02-greeting', title: 'Ask and Greet', type: 'code', runtime: 'any' },
        { slug: '03-types', title: 'Know Your Types', type: 'quiz', runtime: 'any' },
        { slug: '04-boss', title: 'Boss: The Shop Receipt', type: 'code', runtime: 'any', boss: true },
      ],
    },
    {
      id: '03-loops', title: 'Loops', description: 'Repeat things without repeating yourself',
      lessons: [
        { slug: '01-for', title: 'The for Loop', type: 'code', runtime: 'any' },
        { slug: '02-trace', title: 'Trace the Loop', type: 'output', runtime: 'any' },
        { slug: '03-write-file', title: 'Write a Scroll to Disk', type: 'code', runtime: 'pc' },
        { slug: '04-window', title: 'Open a Window', type: 'code', runtime: 'pc' },
        { slug: '05-boss', title: 'Boss: The Countdown', type: 'code', runtime: 'any', boss: true },
      ],
    },
  ],
};

for (const ch of COURSE.chapters) for (const l of ch.lessons) l.key = `python-basics/${ch.id}/${l.slug}`;

/* --------------------------------------------------------------- lessons */

const BASE = { check: 'tests', xp: 10, gui: false, boss: false, bodyHtml: '', taskHtml: '', hintsHtml: [], starter: null, solution: null, tests: null, expected: null, stdin: null, show: null, quizzes: [] };

const LESSONS = {
  '01-first-steps/01-welcome': {
    type: 'reading', check: 'none', xp: 5,
    bodyHtml: `<p>Welcome to <strong>PyQuest</strong>. You are about to learn Python the way adventurers learn spells: by casting them.</p>
<h2>How the quest works</h2>
<ul><li>Every lesson gives you <strong>XP</strong>. Enough XP raises your level and your title.</li>
<li>Every region ends with a <strong>boss</strong>, a small project that uses everything you just learned.</li>
<li>Come back each day to keep your <strong>streak</strong> flame burning.</li></ul>
<blockquote><p>Python reads like English. Here is a complete program:</p></blockquote>
${pre('print("Hello, adventurer!")')}
<p>That one line is a whole program. Let's learn how to write it yourself.</p>`,
  },
  '01-first-steps/02-hello': {
    check: 'stdout', xp: 10,
    bodyHtml: `<p>The ${ic('print()')} function writes text to the screen. Whatever you put between the parentheses is what appears.</p>
${pre('print("Fire!")\nprint("Ice!")')}
<p>Text is wrapped in <strong>quotes</strong> so Python knows it is text and not a command. You can use single or double quotes, as long as both ends match.</p>`,
    taskHtml: '<p>Make the program print exactly <code>Hello, World!</code></p>',
    starter: 'print("")\n', solution: 'print("Hello, World!")\n', expected: 'Hello, World!',
    hintsHtml: ['<p>The text goes between the quotes inside the parentheses.</p>', '<p>Capital letters and the exclamation mark matter: <code>Hello, World!</code></p>'],
  },
  '01-first-steps/03-predict': {
    type: 'output', check: 'stdout', xp: 8,
    bodyHtml: `<p>Reading code is as important as writing it. Look at the program, then type exactly what it will print. No running allowed.</p>`,
    taskHtml: '<p>Each <code>print()</code> call ends with a new line.</p>',
    show: 'print("Fire")\nprint("and")\nprint("Ice")\n', expected: 'Fire\nand\nIce', solution: 'Fire\nand\nIce',
    hintsHtml: ['<p>Three calls, three lines.</p>'],
  },
  '01-first-steps/04-print-quiz': {
    type: 'quiz', check: 'none', xp: 8,
    bodyHtml: '<p>Three quick questions about what you have learned so far. All must be answered correctly.</p>',
    quizzes: [
      { questionHtml: '<p>What does <code>print()</code> return?</p>', options: ['"hello"', 'None', '0', 'An error'], answer: 1, explanationHtml: '<p><code>print()</code> writes to the screen and returns <code>None</code>.</p>' },
      { questionHtml: '<p>Which line prints the text <code>Hi</code>?</p>', options: ['print(Hi)', 'print "Hi"', 'print("Hi")', 'say("Hi")'], answer: 2, explanationHtml: '<p>Text needs quotes, and <code>print</code> needs parentheses.</p>' },
      { questionHtml: '<p>What happens when Python meets an error in your code?</p>', options: ['It guesses what you meant', 'It stops and shows a message with a line number', 'It deletes the file', 'Nothing, errors are ignored'], answer: 1, explanationHtml: '<p>Error messages are clues. Read the last line first: it tells you what went wrong.</p>' },
    ],
  },
  '01-first-steps/05-boss': {
    check: 'tests', xp: 40, boss: true,
    bodyHtml: `<p>Time to face the first boss. You know ${ic('print()')} and strings. Multiply a string by a number and Python repeats it:</p>
${pre('print("ab" * 3)   # ababab')}`,
    taskHtml: '<p>Print a banner: a line of 20 <code>=</code> characters, then <code>PYQUEST</code>, then another line of 20 <code>=</code> characters.</p>',
    starter: '# Print the banner\n', solution: 'print("=" * 20)\nprint("PYQUEST")\nprint("=" * 20)\n',
    tests: 'def test_top_line():\n    assert OUTPUT.splitlines()[0] == "=" * 20\n',
    hintsHtml: ['<p>Use <code>"=" * 20</code> so you do not have to type 20 signs.</p>', '<p>Three <code>print()</code> calls: line, title, line.</p>', '<p>The title line is just <code>PYQUEST</code>, no extra spaces.</p>'],
  },
  '02-variables/01-names': {
    check: 'tests', xp: 10,
    bodyHtml: `<p>A <strong>variable</strong> is a name for a value. Use ${ic('=')} to give it one:</p>${pre('hero = "Pip"\nlevel = 3\nprint(hero)\nprint(level)')}
<p>Names can contain letters, digits and underscores, but cannot start with a digit.</p>`,
    taskHtml: '<p>Create a variable <code>name</code> holding your hero name and a variable <code>age</code> holding a number. Then print both.</p>',
    starter: '# create name and age\n', solution: 'name = "Pip"\nage = 12\nprint(name)\nprint(age)\n',
    tests: 'def test_vars():\n    assert isinstance(name, str)\n    assert isinstance(age, int)\n',
    hintsHtml: ['<p><code>name = "..."</code> for text, <code>age = 12</code> for a number.</p>'],
  },
  '02-variables/02-greeting': {
    check: 'stdout', xp: 12, stdin: 'Pip\n',
    bodyHtml: `<p>${ic('input()')} pauses the program and reads a line the learner types.</p>${pre('name = input("Your name? ")\nprint("Welcome, " + name)')}
<p>On PyQuest, the lines for <code>input()</code> come from the <em>Program input</em> box under the editor.</p>`,
    taskHtml: '<p>Read a name with <code>input()</code> and print <code>Welcome, &lt;name&gt;!</code></p>',
    starter: 'name = input()\n', solution: 'name = input()\nprint("Welcome, " + name + "!")\n', expected: 'Pip\nWelcome, Pip!',
    hintsHtml: ['<p>Join strings with <code>+</code>.</p>', '<p>Do not forget the exclamation mark at the end.</p>'],
  },
  '02-variables/03-types': {
    type: 'quiz', check: 'none', xp: 8,
    bodyHtml: '<p>Every value has a <strong>type</strong>: <code>int</code>, <code>float</code>, <code>str</code>, <code>bool</code>.</p>',
    quizzes: [
      { questionHtml: '<p>What is the type of <code>"42"</code>?</p>', options: ['int', 'str', 'float'], answer: 1, explanationHtml: '<p>Quotes make it text, even when it looks like a number.</p>' },
      { questionHtml: '<p>What does <code>type(3.0)</code> report?</p>', options: ['int', 'float', 'str', 'bool'], answer: 1, explanationHtml: '<p>A decimal point makes it a <code>float</code>.</p>' },
    ],
  },
  '02-variables/04-boss': {
    check: 'tests', xp: 40, boss: true,
    bodyHtml: `<p>Variables and math together make a receipt.</p>${pre('price = 4\ncount = 3\nprint(price * count)')}`,
    taskHtml: '<p>An apple costs 3 gold, a potion 7 gold. Buy 4 apples and 2 potions, and print the total.</p>',
    starter: 'apples = 4\npotions = 2\n', solution: 'apples = 4\npotions = 2\nprint(apples * 3 + potions * 7)\n',
    tests: 'def test_total():\n    assert OUTPUT.strip() == "26"\n',
    hintsHtml: ['<p>total = apples * 3 + potions * 7</p>'],
  },
  '03-loops/01-for': {
    check: 'tests', xp: 12,
    bodyHtml: `<p>A ${ic('for')} loop repeats a block once for every item:</p>${pre('for i in range(3):\n    print("Swing", i)')}
<p>The indented lines are the loop body. Indentation is how Python knows what belongs inside.</p>`,
    taskHtml: '<p>Print the numbers 1 to 5, one per line.</p>',
    starter: 'for i in range(5):\n    pass\n', solution: 'for i in range(1, 6):\n    print(i)\n',
    tests: 'def test_numbers():\n    assert OUTPUT.split() == ["1","2","3","4","5"]\n',
    hintsHtml: ['<p><code>range(1, 6)</code> counts 1 through 5.</p>', '<p>Replace <code>pass</code> with a <code>print</code>.</p>'],
  },
  '03-loops/02-trace': {
    type: 'output', check: 'stdout', xp: 10,
    bodyHtml: '<p>Trace the loop in your head, one pass at a time.</p>',
    show: 'total = 0\nfor n in range(4):\n    total = total + n\n    print(total)\n', expected: '0\n1\n3\n6', solution: '0\n1\n3\n6',
    hintsHtml: ['<p>range(4) gives 0, 1, 2, 3.</p>'],
  },
  '03-loops/03-write-file': {
    runtime: 'pc', check: 'stdout', xp: 15,
    bodyHtml: `<p>With the PC server, your code runs with real Python and can touch real files.</p>${pre('with open("scroll.txt", "w") as f:\n    f.write("hello")')}`,
    taskHtml: '<p>Write three lines to <code>scroll.txt</code>, read them back and print them.</p>',
    starter: '# write and read scroll.txt\n', solution: 'with open("scroll.txt", "w") as f:\n    f.write("a\\nb\\nc\\n")\nprint(open("scroll.txt").read())\n', expected: 'a\nb\nc',
    hintsHtml: ['<p>Use <code>"w"</code> to write and <code>"r"</code> to read.</p>'],
  },
  '03-loops/04-window': {
    runtime: 'pc', check: 'manual', gui: true, xp: 20,
    bodyHtml: `<p>This lesson opens a real window on your PC. Run it, look at the window, close it, then confirm it worked.</p>${pre('import pygame\npygame.init()\nscreen = pygame.display.set_mode((320, 200))\nrunning = True\nwhile running:\n    for e in pygame.event.get():\n        if e.type == pygame.QUIT:\n            running = False')}`,
    taskHtml: '<p>Run the program. A 320 by 200 window should appear. Close it when you are done.</p>',
    starter: 'import pygame\npygame.init()\nscreen = pygame.display.set_mode((320, 200))\n', solution: null,
  },
  '03-loops/05-boss': {
    check: 'stdout', xp: 50, boss: true,
    bodyHtml: `<p>Final boss of the region. Combine a loop with ${ic('print()')}.</p>`,
    taskHtml: '<p>Print a countdown from 5 to 1, then <code>Liftoff!</code></p>',
    starter: '# countdown\n', solution: 'for i in range(5, 0, -1):\n    print(i)\nprint("Liftoff!")\n', expected: '5\n4\n3\n2\n1\nLiftoff!',
    hintsHtml: ['<p><code>range(5, 0, -1)</code> counts down.</p>', '<p>Print <code>Liftoff!</code> after the loop, not inside it.</p>'],
  },
};

/* ------------------------------------------------------------ public API */

const flatOrder = COURSE.chapters.flatMap((c) => c.lessons.map((l) => ({ key: l.key, title: l.title })));

export async function loadCatalog() { return [...mockCatalog].sort((a, b) => a.order - b.order); }

export async function loadCourse(id) {
  if (id === 'python-basics') return structuredClone(COURSE);
  const meta = mockCatalog.find((c) => c.id === id);
  if (!meta) throw new Error('Unknown course: ' + id);
  const mkLesson = (slug, title, type, runtime = 'any', boss = false) => ({ slug, title, type, runtime, boss, key: `${id}/01-start/${slug}` });
  const pcOnly = meta.platform === 'pc';
  return {
    id, title: meta.title, tagline: meta.tagline, icon: meta.icon, accent: meta.accent, status: meta.status,
    chapters: [{
      id: '01-start', title: 'The First Region', description: 'A taste of what this course will teach.',
      lessons: [
        mkLesson('01-intro', 'What you will build', 'reading', 'any'),
        mkLesson('02-first-spell', 'Your first spell', 'code', pcOnly || meta.platform === 'mixed' ? 'pc' : 'any'),
        mkLesson('03-check', 'Check your understanding', 'quiz', 'any'),
        mkLesson('04-boss', 'Boss: The Gatekeeper', 'code', pcOnly ? 'pc' : 'any', true),
      ],
    }],
  };
}

export async function loadLesson(courseId, chapterId, slug) {
  const key = `${courseId}/${chapterId}/${slug}`;
  const idx = flatOrder.findIndex((l) => l.key === key);
  const custom = LESSONS[`${chapterId}/${slug}`];
  if (courseId === 'python-basics' && custom) {
    const meta = COURSE.chapters.find((c) => c.id === chapterId).lessons.find((l) => l.slug === slug);
    return {
      ...BASE, key, courseId, chapterId, slug, title: meta.title, type: meta.type, runtime: meta.runtime, boss: !!meta.boss,
      courseTitle: COURSE.title, chapterTitle: COURSE.chapters.find((c) => c.id === chapterId).title,
      ...custom,
      prev: idx > 0 ? flatOrder[idx - 1] : null, next: idx >= 0 && idx < flatOrder.length - 1 ? flatOrder[idx + 1] : null,
    };
  }
  // generic stub lesson for the other courses
  const course = await loadCourse(courseId);
  const lessons = course.chapters.flatMap((c) => c.lessons);
  const i = lessons.findIndex((l) => l.slug === slug);
  if (i < 0) throw new Error('Unknown lesson: ' + key);
  const l = lessons[i];
  const base = { ...BASE, key, courseId, chapterId, slug, title: l.title, type: l.type, runtime: l.runtime, boss: !!l.boss, courseTitle: course.title, chapterTitle: course.chapters[0].title, xp: 10 };
  const lessonTexts = {
    reading: { check: 'none', bodyHtml: `<p>This course is still being written. Here is a preview of how its lessons will look.</p>` },
    code: { check: 'stdout', bodyHtml: `<p>A preview lesson for <strong>${esc(course.title)}</strong>.</p>${pre('print("coming soon")')}`, taskHtml: '<p>Print <code>ready</code>.</p>', starter: 'print("")\n', solution: 'print("ready")\n', expected: 'ready' },
    quiz: { check: 'none', bodyHtml: '<p>One question.</p>', quizzes: [{ questionHtml: '<p>Is this course finished?</p>', options: ['Yes', 'Not yet'], answer: 1, explanationHtml: '<p>More lessons are on the way.</p>' }] },
  }[l.type];
  return { ...base, ...lessonTexts, prev: i > 0 ? { key: `${courseId}/01-start/${lessons[i - 1].slug}`, title: lessons[i - 1].title } : null, next: i < lessons.length - 1 ? { key: `${courseId}/01-start/${lessons[i + 1].slug}`, title: lessons[i + 1].title } : null };
}

/* ---------------------------------------------------- mock state / stats */

/** Mock progress: chapter 1 done, chapter 2 half done. Current lesson = 02-variables/03-types. */
export function makeMockProgress() {
  const p = {};
  for (const l of COURSE.chapters[0].lessons) p[l.key] = { done: true };
  p['python-basics/02-variables/01-names'] = { done: true };
  p['python-basics/02-variables/02-greeting'] = { done: true };
  return p;
}

export const LEVEL_TITLES = ['Novice Scripter', 'Apprentice Coder', 'Rune Reader', 'Loop Walker', 'Function Smith', 'Class Knight', 'Module Mage', 'Code Warlock', 'Master of Modules', 'Archmage of Python'];
export const LEVEL_MIN_XP = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];

export function statsFor({ xp, streak, lessonsDone, lessonsTotal, bossesDone }) {
  let level = 1;
  for (let i = 0; i < LEVEL_MIN_XP.length; i++) if (xp >= LEVEL_MIN_XP[i]) level = i + 1;
  const min = LEVEL_MIN_XP[level - 1];
  const next = LEVEL_MIN_XP[level] != null ? LEVEL_MIN_XP[level] : min + 800;
  return {
    xp, level, title: LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length) - 1],
    xpInLevel: xp - min, xpForLevel: next - min,
    streak, lessonsDone, lessonsTotal, bossesDone,
    ladder: LEVEL_TITLES.map((title, i) => ({ level: i + 1, title, minXp: LEVEL_MIN_XP[i] })),
  };
}

const day = 86400000;
export function makeMockAchievements() {
  const t = (d) => new Date(Date.now() - d * day).toISOString();
  return [
    { id: 'first-spell', title: 'First Spell', description: 'Complete your first lesson.', icon: '✨', unlockedAt: t(9) },
    { id: 'boss-1', title: 'Boss Slayer', description: 'Defeat a chapter boss.', icon: '⚔️', unlockedAt: t(7) },
    { id: 'streak-3', title: 'Warm Hands', description: 'Keep a 3 day streak.', icon: '🔥', unlockedAt: t(5) },
    { id: 'quiz-ace', title: 'Quiz Ace', description: 'Answer a quiz without a mistake.', icon: '🎯', unlockedAt: t(4) },
    { id: 'xp-300', title: 'Gold Hoarder', description: 'Earn 300 XP.', icon: '💰', unlockedAt: t(1) },
    { id: 'streak-7', title: 'Seven Suns', description: 'Keep a 7 day streak.', icon: '☀️', unlockedAt: null },
    { id: 'no-hints', title: 'Pure Mind', description: 'Finish a boss without using a hint.', icon: '🧠', unlockedAt: null },
    { id: 'region-2', title: 'Region Walker', description: 'Clear two regions.', icon: '🗺️', unlockedAt: null },
    { id: 'night-owl', title: 'Night Owl', description: 'Complete a lesson after midnight.', icon: '🦉', unlockedAt: null },
    { id: 'pc-power', title: 'Real Python', description: 'Run a lesson on the PC server.', icon: '🖥', unlockedAt: null },
    { id: 'level-5', title: 'Function Smith', description: 'Reach level 5.', icon: '🛠', unlockedAt: null },
    { id: 'course-1', title: 'Python Graduate', description: 'Finish Python Basics.', icon: '🎓', unlockedAt: null },
  ];
}

/* ---------------------------------------------------------- mock running */

/** Fake "execution" for browsing the UI: echoes print("...") literals. Returns a harness-shaped result. */
export function mockExecute({ code, stdin = '', check, tests, expected, lesson }) {
  const lines = [];
  const re = /print\(\s*(?:(["'])(.*?)\1(?:\s*\*\s*(\d+))?)?\s*\)/g;
  let m;
  while ((m = re.exec(code))) lines.push(m[3] ? (m[2] || '').repeat(Number(m[3])) : (m[2] || ''));
  if (/input\(/.test(code) && stdin) lines.unshift(...stdin.split('\n').filter(Boolean));
  let stdout = lines.join('\n') + (lines.length ? '\n' : '');
  const res = { ok: true, stdout, stderr: '', error: null, tests: [], figures: [], duration_ms: 42 };
  if (/oops|undefined_name/.test(code)) {
    res.ok = false; res.stdout = '';
    res.error = { type: 'NameError', message: "name 'undefined_name' is not defined", line: Math.max(1, code.split('\n').findIndex((l) => /oops|undefined_name/.test(l)) + 1), traceback: 'Traceback (most recent call last):\n  File "main.py", line 1, in <module>\nNameError: …' };
    return res;
  }
  if (/matplotlib|plt\./.test(code)) res.figures.push(mockFigure());
  if (check === 'tests') {
    const done = code.trim().length > (lesson.starter || '').trim().length + 4;
    res.tests = [
      { name: 'test_runs', passed: true, message: '' },
      { name: 'test_output', passed: done, message: done ? '' : 'assert "" == "PYQUEST"' },
    ];
    res.ok = done;
  } else if (check === 'stdout' && expected != null) {
    res.ok = stdout.trim() === expected.trim();
  }
  return res;
}

export function checkAnswer(answer, expected) {
  const norm = (s) => String(s).replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').trim();
  return norm(answer) === norm(expected || '');
}

/** A tiny chart drawn on a canvas, returned as base64 PNG, so the figure renderer can be seen. */
function mockFigure() {
  const c = document.createElement('canvas');
  c.width = 480; c.height = 300;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 480, 300);
  g.strokeStyle = '#999'; g.lineWidth = 1.5; g.strokeRect(40, 20, 420, 240);
  g.strokeStyle = '#6a4ee0'; g.lineWidth = 3; g.beginPath();
  for (let i = 0; i <= 60; i++) { const x = 40 + i * 7, y = 140 - Math.sin(i / 6) * 90; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.stroke();
  return c.toDataURL('image/png').split(',')[1];
}

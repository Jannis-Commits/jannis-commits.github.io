// Content loader and lesson parser for PyQuest.
//
//   loadCatalog()                      -> catalog array sorted by `order`
//   loadCourse(id)                     -> course.json, lessons enriched with key/courseId/chapterId
//   loadLesson(courseId, chapterId, slug) -> parsed lesson (shape in docs/ARCHITECTURE.md)
//   renderMarkdown(md)                 -> HTML (marked + syntax highlighting for ```python fences)
//
// Extras: parseLessonText(text) (pure raw parser, twin of tools/lessonfmt.py), normalizeOutput(s),
//         lessonKey(), clearContentCache(), setContentBase(url).
//
// Code fences are highlighted with .syn-* classes (colours: --syn-* variables, rules in css/app.css).
//
// All URLs are relative to the page (the site lives at /learning/ on GitHub Pages and at / on the PC server).
import { Marked } from "../vendor/marked.esm.js";
import { highlightPythonHtml } from "../vendor/codemirror.js";

let CONTENT_BASE = "courses/";
export function setContentBase(base) {
  CONTENT_BASE = base.endsWith("/") ? base : base + "/";
  clearContentCache();
}

const cache = new Map(); // url -> Promise
export function clearContentCache() { cache.clear(); }

function fetchCached(url, kind) {
  if (!cache.has(url)) {
    const p = fetch(url, { cache: "no-cache" }).then(async (res) => {
      if (!res.ok) throw new Error(`Could not load ${url} (HTTP ${res.status})`);
      return kind === "json" ? res.json() : res.text();
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return cache.get(url);
}

const seg = (s) => encodeURIComponent(String(s));
export const lessonKey = (courseId, chapterId, slug) => `${courseId}/${chapterId}/${slug}`;

// ---------------------------------------------------------------------------- catalog / course

export async function loadCatalog() {
  const data = await fetchCached(`${CONTENT_BASE}catalog.json`, "json");
  return [...data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function loadCourse(id) {
  const raw = await fetchCached(`${CONTENT_BASE}${seg(id)}/course.json`, "json");
  // enrich a copy (cached raw stays pristine)
  return {
    ...raw,
    chapters: (raw.chapters || []).map((ch) => ({
      ...ch,
      lessons: (ch.lessons || []).map((l) => ({
        ...l,
        key: lessonKey(raw.id || id, ch.id, l.slug),
        courseId: raw.id || id,
        chapterId: ch.id,
      })),
    })),
  };
}

// ---------------------------------------------------------------------------- markdown

const escapeHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const md = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    code({ text, lang }) {
      const language = (lang || "").trim().split(/\s+/)[0].toLowerCase();
      if (language === "python" || language === "py") {
        return `<pre class="code-block" data-lang="python"><code class="language-python">${highlightPythonHtml(text)}</code></pre>\n`;
      }
      const cls = language ? ` class="language-${escapeHtml(language)}"` : "";
      return `<pre class="code-block"${language ? ` data-lang="${escapeHtml(language)}"` : ""}><code${cls}>${escapeHtml(text)}</code></pre>\n`;
    },
    link({ href, title, tokens }) {
      const inner = this.parser.parseInline(tokens);
      const t = title ? ` title="${escapeHtml(title)}"` : "";
      const external = /^https?:/i.test(href || "");
      return `<a href="${escapeHtml(href || "")}"${t}${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${inner}</a>`;
    },
  },
});

export function renderMarkdown(src) {
  if (src == null || String(src).trim() === "") return "";
  return md.parse(String(src), { async: false });
}

/** Inline Markdown (no wrapping <p>), used for quiz options. */
export function renderInline(src) {
  if (src == null || String(src).trim() === "") return "";
  return md.parseInline(String(src), { async: false });
}

/** Python source -> highlighted HTML (spans with .syn-* classes), for use inside <pre><code>. */
export const highlightCode = highlightPythonHtml;

/** Same normalisation as the harness uses for `check: stdout` (use it to compare `output` lessons). */
export function normalizeOutput(text) {
  if (text == null) return "";
  return String(text).replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").replace(/^\n+|\n+$/g, "");
}

// ---------------------------------------------------------------------------- lesson parser
// KEEP IN SYNC with tools/lessonfmt.py (tools/test_parser_parity.mjs compares both).

const KEY_RE = /^([A-Za-z_][A-Za-z0-9_-]*)[ \t]*:[ \t]*(.*)$/;
const INT_RE = /^-?\d+$/;
const FLOAT_RE = /^-?\d+\.\d+$/;
const FENCE_RE = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const HEADING_RE = /^##[ \t]+(.*?)[ \t]*$/;
const BULLET_RE = /^\s*[-*+][ \t]+(.*)$/;
const COMMENT_RE = /[ \t]+#.*$/;
const QFENCE_RE = /^( *)(~{3,})(.*)$/;
const FENCE_KINDS = {
  "python starter": "starter", "python solution": "solution", "python tests": "tests", "python show": "show",
  "text expected": "expected", "text stdin": "stdin",
};

function parseScalar(raw, lineno, errors) {
  raw = raw.trim();
  const q = raw.charAt(0);
  if (q === '"') {
    let out = "";
    for (let i = 1; i < raw.length; i++) {
      const c = raw[i];
      if (c === "\\" && i + 1 < raw.length) {
        const nxt = raw[i + 1];
        out += nxt === "n" ? "\n" : nxt === "t" ? "\t" : nxt;
        i++;
        continue;
      }
      if (c === '"') return out;
      out += c;
    }
    errors.push(`front matter line ${lineno}: unterminated quoted string`);
    return out;
  }
  if (q === "'") {
    let out = "";
    for (let i = 1; i < raw.length; i++) {
      const c = raw[i];
      if (c === "'") {
        if (raw.charAt(i + 1) === "'") { out += "'"; i++; continue; }
        return out;
      }
      out += c;
    }
    errors.push(`front matter line ${lineno}: unterminated quoted string`);
    return out;
  }
  raw = raw.replace(COMMENT_RE, "").trim();
  if (raw === "" || raw === "~" || raw.toLowerCase() === "null") return null;
  const low = raw.toLowerCase();
  if (low === "true") return true;
  if (low === "false") return false;
  if (INT_RE.test(raw)) return parseInt(raw, 10);
  if (FLOAT_RE.test(raw)) return parseFloat(raw);
  return raw;
}

function splitFrontMatter(text) {
  const errors = [];
  const lines = text.split("\n");
  if (!lines.length || lines[0].trimEnd() !== "---") {
    return { meta: {}, body: text, errors: ["missing front matter (file must start with '---')"] };
  }
  let end = null;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trimEnd() === "---") { end = i; break; }
  }
  if (end === null) return { meta: {}, body: "", errors: ["unterminated front matter (no closing '---')"] };
  const meta = {};
  for (let i = 1; i < end; i++) {
    const line = lines[i];
    if (line.trim() === "" || line.trimStart().startsWith("#")) continue;
    const m = KEY_RE.exec(line);
    if (!m) { errors.push(`front matter line ${i + 1}: cannot parse "${line.trim()}"`); continue; }
    const key = m[1];
    if (Object.prototype.hasOwnProperty.call(meta, key)) {
      errors.push(`front matter line ${i + 1}: duplicate key "${key}"`);
      continue;
    }
    meta[key] = parseScalar(m[2], i + 1, errors);
  }
  return { meta, body: lines.slice(end + 1).join("\n"), errors };
}

/** Remove up to n leading spaces (like CommonMark does for the content of an indented fence). */
function unindent(line, n) {
  let k = 0;
  while (k < n && k < line.length && line[k] === " ") k++;
  return line.slice(k);
}

// A tilde fence (~~~python ... ~~~) right after a `?` line or after an option adds a multi-line code block
// (indentation and blank lines kept exactly); it is appended to the question/option Markdown as a tilde fence.
function parseQuiz(contentLines, blockNo, errors) {
  const questions = [];
  let cur = null;
  let state = null;
  const finish = (q, qno) => {
    if (!q) return;
    const where = `quiz block ${blockNo}, question ${qno}`;
    if (q.question.trim() === "") errors.push(`${where}: empty question`);
    if (q.options.length < 2) errors.push(`${where}: needs at least 2 options`);
    const stars = q._n;
    if (stars !== 1) errors.push(`${where}: must have exactly one '*' option (found ${stars})`);
    questions.push({
      question: q.question.trim(),
      options: q.options,
      answer: q.answer,
      explanation: q._exp.join("\n").trim(),
    });
  };
  const n = contentLines.length;
  let i = 0;
  while (i < n) {
    const line = contentLines[i];
    i++;
    const s = line.trimStart();
    const fm = QFENCE_RE.exec(line);
    if (fm && cur !== null && (state === "q" || state === "opt")) {
      const indent = fm[1].length, fence = fm[2], info = fm[3].trim();
      let j = i;
      let closed = false;
      while (j < n) {
        const t = contentLines[j].trim();
        if (t !== "" && t.length >= fence.length && [...t].every((c) => c === "~")) { closed = true; break; }
        j++;
      }
      if (!closed) errors.push(`quiz block ${blockNo}, question ${questions.length + 1}: unclosed code fence`);
      const block = [fence + info, ...contentLines.slice(i, j).map((ln) => unindent(ln, indent)), fence].join("\n");
      i = j + 1;
      if (state === "q") cur.question = cur.question.trim() === "" ? block : cur.question + "\n\n" + block;
      else {
        const last = cur.options[cur.options.length - 1];
        cur.options[cur.options.length - 1] = last.trim() === "" ? block : last + "\n\n" + block;
      }
      cur._fenced = true;
      continue;
    }
    if (s.trim() === "") continue;
    if (/^\?(\s+|$)/.test(s)) {
      finish(cur, questions.length + 1);
      cur = { question: s.slice(1).trim(), options: [], answer: -1, _exp: [], _n: 0, _fenced: false };
      state = "q";
    } else if (/^[-*](\s+|$)/.test(s)) {
      if (cur === null) { errors.push(`quiz block ${blockNo}: option before question`); continue; }
      if (s[0] === "*") {
        cur._n += 1;
        if (cur.answer === -1) cur.answer = cur.options.length;
      }
      cur.options.push(s.slice(1).trim());
      cur._fenced = false;
      state = "opt";
    } else if (s[0] === ">") {
      if (cur === null) { errors.push(`quiz block ${blockNo}: explanation before question`); continue; }
      cur._exp.push(s.slice(1).trim());
      state = "exp";
    } else {
      if (cur === null) { errors.push(`quiz block ${blockNo}: text before question: "${s.trim()}"`); continue; }
      if (state === "q") cur.question += (cur._fenced ? "\n\n" : "\n") + s.trim();
      else if (state === "opt") cur.options[cur.options.length - 1] += (cur._fenced ? "\n\n" : " ") + s.trim();
      else cur._exp.push(s.trim());
    }
  }
  finish(cur, questions.length + 1);
  if (!questions.length) errors.push(`quiz block ${blockNo}: empty quiz block`);
  return questions;
}

function parseHints(items) {
  const hints = [];
  let cur = null;
  for (const [line, inFence] of items) {
    if (inFence) { if (cur) cur.push(line); continue; }
    const m = BULLET_RE.exec(line);
    if (m) {
      cur = [m[1].trim()];
      hints.push(cur);
    } else if (line.trim() === "") {
      if (cur) cur.push("");
    } else if (cur) {
      const lead = line.length - line.replace(/^ +/, "").length;
      cur.push(line.slice(Math.min(lead, 4)));
    }
  }
  return hints.map((c) => c.join("\n").trim()).filter((h) => h !== "");
}

/** -> [kind, fileName]. kind: a FENCE_KINDS value, "quiz", "file" (`<lang> file:<name>`) or null. */
function classify(info) {
  const words = info.split(/\s+/).filter(Boolean);
  if (!words.length) return [null, null];
  if (words[0] === "quiz") return ["quiz", null];
  if (words.length >= 2) {
    if (words[1].startsWith("file:")) return ["file", words[1].slice(5)];
    return [FENCE_KINDS[`${words[0]} ${words[1]}`] ?? null, null];
  }
  return [null, null];
}

/** Pure raw parser (no DOM, no fetch). Returns the same structure as tools/lessonfmt.parse_lesson_text. */
export function parseLessonText(text) {
  text = String(text);
  if (text.startsWith("﻿")) text = text.slice(1);
  text = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const fm = splitFrontMatter(text);
  const meta = fm.meta;
  const errors = fm.errors;
  const lines = fm.body.split("\n");
  const n = lines.length;

  let section = "body";
  const sections = { body: [], task: [], hints: [] };
  const found = {};
  const files = {};
  const quizBlocks = [];
  let i = 0;
  while (i < n) {
    const line = lines[i];
    const m = FENCE_RE.exec(line);
    if (m) {
      const fence = m[1];
      const info = m[2].trim();
      let j = i + 1;
      let closed = false;
      while (j < n) {
        const s = lines[j].trim();
        if (s !== "" && s.length >= fence.length && [...s].every((c) => c === fence[0])) { closed = true; break; }
        j++;
      }
      const content = lines.slice(i + 1, j);
      if (!closed) errors.push(`unclosed code fence starting at body line ${i + 1}`);
      const [kind, fname] = classify(info);
      if (kind === "quiz") {
        quizBlocks.push(content);
      } else if (kind === "file") {
        if (fname === "") errors.push(`file fence needs a name: "${info}" (use \`<lang> file:<name>\`)`);
        else if (Object.prototype.hasOwnProperty.call(files, fname)) errors.push(`duplicate file "${fname}"`);
        else files[fname] = content.length ? content.join("\n") + "\n" : "";
      } else if (kind !== null) {
        if (Object.prototype.hasOwnProperty.call(found, kind)) errors.push(`duplicate fence "${info}"`);
        else found[kind] = content.join("\n");
      } else {
        const chunk = closed ? lines.slice(i, j + 1) : lines.slice(i, j);
        for (const ln of chunk) sections[section].push([ln, true]);
      }
      i = j + 1;
      continue;
    }
    const h = HEADING_RE.exec(line);
    if (h) {
      const name = h[1].trim().toLowerCase();
      if (name === "task") section = "task";
      else if (name === "hints") section = "hints";
      else {
        if (section !== "body") section = "body";
        sections[section].push([line, false]);
      }
      i++;
      continue;
    }
    sections[section].push([line, false]);
    i++;
  }

  const quizzes = [];
  quizBlocks.forEach((content, idx) => quizzes.push(...parseQuiz(content, idx + 1, errors)));
  const sectionText = (name) => sections[name].map(([ln]) => ln).join("\n").trim();

  let xp = meta.xp;
  if (typeof xp !== "number") {
    if (xp !== undefined && xp !== null) errors.push("front matter: xp must be a number");
    xp = 10;
  }
  let check = meta.check;
  if (typeof check !== "string") {
    if (found.tests !== undefined) check = "tests";
    else if (found.expected !== undefined) check = "stdout";
    else check = "none";
  }
  const lesson = {
    title: typeof meta.title === "string" ? meta.title : "",
    type: typeof meta.type === "string" ? meta.type : "code",
    runtime: typeof meta.runtime === "string" ? meta.runtime : "any",
    check,
    xp,
    gui: meta.gui === true,
    boss: meta.boss === true,
  };
  const get = (k) => (found[k] === undefined ? null : found[k]);
  return {
    meta,
    lesson,
    body: sectionText("body"),
    task: sectionText("task"),
    hints: parseHints(sections.hints),
    starter: get("starter"),
    solution: get("solution"),
    tests: get("tests"),
    expected: get("expected"),
    stdin: get("stdin"),
    show: get("show"),
    files,
    quizzes,
    errors,
  };
}

// ---------------------------------------------------------------------------- loadLesson

export async function loadLesson(courseId, chapterId, slug) {
  const course = await loadCourse(courseId);
  const flat = course.chapters.flatMap((ch) => ch.lessons);
  const idx = flat.findIndex((l) => l.chapterId === chapterId && l.slug === slug);
  const entry = idx >= 0 ? flat[idx] : null;
  const chapter = course.chapters.find((ch) => ch.id === chapterId) || null;

  const url = `${CONTENT_BASE}${seg(courseId)}/${seg(chapterId)}/${seg(slug)}.md`;
  const text = await fetchCached(url, "text");
  const p = parseLessonText(text);
  if (p.errors.length) console.warn(`[content] ${courseId}/${chapterId}/${slug}: ${p.errors.join("; ")}`);

  const hasFm = (k) => p.meta[k] !== undefined && p.meta[k] !== null;
  const ref = (l) => (l ? { key: l.key, title: l.title } : null);
  return {
    key: lessonKey(courseId, chapterId, slug),
    courseId, chapterId, slug,
    courseTitle: course.title || courseId,
    chapterTitle: chapter ? chapter.title : chapterId,
    title: p.lesson.title || entry?.title || slug,
    type: hasFm("type") ? p.lesson.type : entry?.type || p.lesson.type,
    runtime: hasFm("runtime") ? p.lesson.runtime : entry?.runtime || p.lesson.runtime,
    check: p.lesson.check,
    xp: p.lesson.xp,
    gui: p.lesson.gui,
    boss: hasFm("boss") ? p.lesson.boss : !!entry?.boss,
    bodyHtml: renderMarkdown(p.body),
    taskHtml: renderMarkdown(p.task),
    hintsHtml: p.hints.map(renderMarkdown),
    bodyMd: p.body, taskMd: p.task, hintsMd: p.hints,   // raw Markdown, for the Oracle (js/oracle.js)
    solutionHtml: p.solution == null ? null : highlightPythonHtml(p.solution),
    starter: p.starter, solution: p.solution, tests: p.tests,
    expected: p.expected, stdin: p.stdin, show: p.show,
    files: p.files,
    quizzes: p.quizzes.map((q) => ({
      question: q.question,
      questionHtml: renderMarkdown(q.question),
      options: q.options,
      // an option with a code block (a tilde fence) is rendered as blocks, plain options as inline HTML
      optionsHtml: q.options.map((o) => (o.includes("\n") ? renderMarkdown(o) : renderInline(o))),
      answer: q.answer,
      explanationHtml: renderMarkdown(q.explanation),
    })),
    prev: idx > 0 ? ref(flat[idx - 1]) : null,
    next: idx >= 0 && idx < flat.length - 1 ? ref(flat[idx + 1]) : null,
  };
}


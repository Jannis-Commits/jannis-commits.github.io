"""Lesson file format parser (Python twin of the raw parser in js/content.js).

Both parsers MUST behave identically; ``tools/test_parser_parity.mjs`` compares them on every
fixture lesson. When you change one, change the other.

Public API
    parse_lesson_text(text) -> dict          raw parse (see below)
    normalize_output(text)   -> str          same normalisation as harness.normalize_output
    FENCE_KINDS                              the recognised special fences

Result of parse_lesson_text():
    {
      "meta":    {front matter key: str | int | float | bool | None},
      "lesson":  {"title","type","runtime","check","xp","gui","boss"},   # with defaults applied
      "body": str, "task": str,            # Markdown source of the sections (stripped)
      "hints":   [str],                    # Markdown source of each hint bullet
      "starter","solution","tests","expected","stdin","show": str | None,
      "files":   {name: content},          # from ```<lang> file:<name> fences (content ends with a newline)
      "quizzes": [{"question": str, "options": [str], "answer": int, "explanation": str}],
      "errors":  [str],                    # format problems (never raised)
    }

Format rules (summary, see docs/ARCHITECTURE.md for the product-level description)
  * Front matter: first line `---`, then `key: value` lines (strings, numbers, true/false,
    optional "quotes", trailing ` # comment`), then `---`.
  * Fences open with 3+ backticks or tildes (up to 3 spaces of indentation) and close with a line of the same
    character, at least as long. Special fences (`python starter|solution|tests|show`,
    `text expected|stdin`, `quiz`) are extracted; other fences stay in the text.
  * `## Task` and `## Hints` (exact, case-insensitive) outside fences switch sections. Any other
    `##` heading belongs to the body (it switches back from task/hints to body).
  * Hints are `-`/`*`/`+` bullets; indented/continuation lines belong to the previous bullet.
  * Data files: a fence whose info string is `<lang> file:<name>` (e.g. ```text file:scores.txt) declares
    a file for the lesson (not rendered in the text). The content gets a trailing newline.
  * Quiz block: `? question`, `- wrong`, `* correct`, `> explanation`; several questions per block
    are allowed (every `?` starts a new one). A tilde fence (`~~~python` ... `~~~`) right after a `?` line
    or after an option adds a multi-line code block (indentation and blank lines kept exactly).
    The quiz block itself must then be a backtick fence.
"""

import re

FENCE_KINDS = {
    ("python", "starter"): "starter",
    ("python", "solution"): "solution",
    ("python", "tests"): "tests",
    ("python", "show"): "show",
    ("text", "expected"): "expected",
    ("text", "stdin"): "stdin",
}

_KEY_RE = re.compile(r"^([A-Za-z_][A-Za-z0-9_-]*)[ \t]*:[ \t]*(.*)$")
_INT_RE = re.compile(r"^-?\d+$")
_FLOAT_RE = re.compile(r"^-?\d+\.\d+$")
_FENCE_RE = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
_HEADING_RE = re.compile(r"^##[ \t]+(.*?)[ \t]*$")
_BULLET_RE = re.compile(r"^\s*[-*+][ \t]+(.*)$")
_COMMENT_RE = re.compile(r"[ \t]+#.*$")
_QFENCE_RE = re.compile(r"^( *)(~{3,})(.*)$")


def normalize_output(text):
    if text is None:
        return ""
    text = str(text).replace("\r\n", "\n")
    return "\n".join(ln.rstrip() for ln in text.split("\n")).strip("\n")


def _norm_newlines(text):
    if text.startswith("﻿"):
        text = text[1:]
    return text.replace("\r\n", "\n").replace("\r", "\n")


# ----------------------------------------------------------------------------- front matter

def _parse_scalar(raw, lineno, errors):
    raw = raw.strip()
    if raw[:1] == '"':
        out = []
        i = 1
        while i < len(raw):
            c = raw[i]
            if c == "\\" and i + 1 < len(raw):
                nxt = raw[i + 1]
                out.append({"n": "\n", "t": "\t"}.get(nxt, nxt))
                i += 2
                continue
            if c == '"':
                return "".join(out)
            out.append(c)
            i += 1
        errors.append("front matter line %d: unterminated quoted string" % lineno)
        return "".join(out)
    if raw[:1] == "'":
        out = []
        i = 1
        while i < len(raw):
            c = raw[i]
            if c == "'":
                if raw[i + 1:i + 2] == "'":
                    out.append("'")
                    i += 2
                    continue
                return "".join(out)
            out.append(c)
            i += 1
        errors.append("front matter line %d: unterminated quoted string" % lineno)
        return "".join(out)
    raw = _COMMENT_RE.sub("", raw).strip()
    if raw == "" or raw == "~" or raw.lower() == "null":
        return None
    low = raw.lower()
    if low == "true":
        return True
    if low == "false":
        return False
    if _INT_RE.match(raw):
        return int(raw)
    if _FLOAT_RE.match(raw):
        return float(raw)
    return raw


def split_front_matter(text):
    """Return (meta, body_text, errors). `text` must have normalised newlines."""
    errors = []
    lines = text.split("\n")
    if not lines or lines[0].rstrip() != "---":
        return {}, text, ["missing front matter (file must start with '---')"]
    end = None
    for i in range(1, len(lines)):
        if lines[i].rstrip() == "---":
            end = i
            break
    if end is None:
        return {}, "", ["unterminated front matter (no closing '---')"]
    meta = {}
    for i in range(1, end):
        line = lines[i]
        if line.strip() == "" or line.lstrip().startswith("#"):
            continue
        m = _KEY_RE.match(line)
        if not m:
            errors.append("front matter line %d: cannot parse \"%s\"" % (i + 1, line.strip()))
            continue
        key = m.group(1)
        if key in meta:
            errors.append("front matter line %d: duplicate key \"%s\"" % (i + 1, key))
            continue
        meta[key] = _parse_scalar(m.group(2), i + 1, errors)
    return meta, "\n".join(lines[end + 1:]), errors


# ----------------------------------------------------------------------------- quizzes

def _unindent(line, n):
    """Remove up to *n* leading spaces (like CommonMark does for the content of an indented fence)."""
    k = 0
    while k < n and k < len(line) and line[k] == " ":
        k += 1
    return line[k:]


def _parse_quiz(content_lines, block_no, errors):
    """Parse the lines of one ```quiz block.

    A tilde fence (``~~~python`` ... ``~~~``) directly after a `?` question line or after an option
    attaches a multi-line code block to that question/option. Its content keeps indentation and blank
    lines exactly; it is appended to the question/option Markdown source as a tilde fence.
    """
    questions = []
    cur = None
    state = None

    def finish(q, qno):
        if q is None:
            return
        where = "quiz block %d, question %d" % (block_no, qno)
        if q["question"].strip() == "":
            errors.append("%s: empty question" % where)
        if len(q["options"]) < 2:
            errors.append("%s: needs at least 2 options" % where)
        stars = q.pop("_n")
        q.pop("_fenced")
        if stars != 1:
            errors.append("%s: must have exactly one '*' option (found %d)" % (where, stars))
        q["question"] = q["question"].strip()
        q["explanation"] = "\n".join(q.pop("_exp")).strip()
        questions.append(q)

    n = len(content_lines)
    i = 0
    while i < n:
        line = content_lines[i]
        i += 1
        s = line.lstrip()
        fm = _QFENCE_RE.match(line)
        if fm and cur is not None and state in ("q", "opt"):
            indent, fence, info = len(fm.group(1)), fm.group(2), fm.group(3).strip()
            j = i
            closed = False
            while j < n:
                t = content_lines[j].strip()
                if t != "" and set(t) == {"~"} and len(t) >= len(fence):
                    closed = True
                    break
                j += 1
            if not closed:
                errors.append("quiz block %d, question %d: unclosed code fence" % (block_no, len(questions) + 1))
            block = "\n".join([fence + info] + [_unindent(ln, indent) for ln in content_lines[i:j]] + [fence])
            i = j + 1
            if state == "q":
                cur["question"] = block if cur["question"].strip() == "" else cur["question"] + "\n\n" + block
            else:
                last = cur["options"][-1]
                cur["options"][-1] = block if last.strip() == "" else last + "\n\n" + block
            cur["_fenced"] = True
            continue
        if s.strip() == "":
            continue
        if re.match(r"^\?(\s+|$)", s):
            finish(cur, len(questions) + 1)
            cur = {"question": s[1:].strip(), "options": [], "answer": -1, "_exp": [], "_n": 0, "_fenced": False}
            state = "q"
        elif re.match(r"^[-*](\s+|$)", s):
            if cur is None:
                errors.append("quiz block %d: option before question" % block_no)
                continue
            if s[0] == "*":
                cur["_n"] += 1
                if cur["answer"] == -1:
                    cur["answer"] = len(cur["options"])
            cur["options"].append(s[1:].strip())
            cur["_fenced"] = False
            state = "opt"
        elif s[0] == ">":
            if cur is None:
                errors.append("quiz block %d: explanation before question" % block_no)
                continue
            cur["_exp"].append(s[1:].strip())
            state = "exp"
        else:
            if cur is None:
                errors.append("quiz block %d: text before question: \"%s\"" % (block_no, s.strip()))
                continue
            if state == "q":
                cur["question"] += ("\n\n" if cur["_fenced"] else "\n") + s.strip()
            elif state == "opt":
                cur["options"][-1] += ("\n\n" if cur["_fenced"] else " ") + s.strip()
            else:
                cur["_exp"].append(s.strip())
    finish(cur, len(questions) + 1)
    if not questions:
        errors.append("quiz block %d: empty quiz block" % block_no)
    return questions


# ----------------------------------------------------------------------------- hints

def _parse_hints(items):
    """items: list of (line, in_fence)."""
    hints = []
    cur = None
    for line, in_fence in items:
        if in_fence:
            if cur is not None:
                cur.append(line)
            continue
        m = _BULLET_RE.match(line)
        if m:
            cur = [m.group(1).strip()]
            hints.append(cur)
        elif line.strip() == "":
            if cur is not None:
                cur.append("")
        elif cur is not None:
            lead = len(line) - len(line.lstrip(" "))
            cur.append(line[min(lead, 4):])
    return [h for h in ("\n".join(c).strip() for c in hints) if h != ""]


# ----------------------------------------------------------------------------- main

def _classify(info):
    """-> (kind, file_name). kind: a FENCE_KINDS value, "quiz", "file" (`<lang> file:<name>`) or None."""
    words = info.split()
    if not words:
        return None, None
    if words[0] == "quiz":
        return "quiz", None
    if len(words) >= 2:
        if words[1].startswith("file:"):
            return "file", words[1][5:]
        return FENCE_KINDS.get((words[0], words[1])), None
    return None, None


def parse_lesson_text(text):
    text = _norm_newlines(text)
    meta, body_text, errors = split_front_matter(text)
    lines = body_text.split("\n")
    n = len(lines)

    section = "body"
    sections = {"body": [], "task": [], "hints": []}
    found = {}
    files = {}
    quiz_blocks = []
    i = 0
    while i < n:
        line = lines[i]
        m = _FENCE_RE.match(line)
        if m:
            fence = m.group(1)
            info = m.group(2).strip()
            j = i + 1
            closed = False
            while j < n:
                s = lines[j].strip()
                if s != "" and set(s) == {fence[0]} and len(s) >= len(fence):
                    closed = True
                    break
                j += 1
            content = lines[i + 1:j]
            if not closed:
                errors.append("unclosed code fence starting at body line %d" % (i + 1))
            kind, fname = _classify(info)
            if kind == "quiz":
                quiz_blocks.append(content)
            elif kind == "file":
                if fname == "":
                    errors.append("file fence needs a name: \"%s\" (use `<lang> file:<name>`)" % info)
                elif fname in files:
                    errors.append("duplicate file \"%s\"" % fname)
                else:
                    files[fname] = "\n".join(content) + "\n" if content else ""
            elif kind is not None:
                if kind in found:
                    errors.append("duplicate fence \"%s\"" % info)
                else:
                    found[kind] = "\n".join(content)
            else:
                chunk = lines[i:j + 1] if closed else lines[i:j]
                for ln in chunk:
                    sections[section].append((ln, True))
            i = j + 1
            continue
        h = _HEADING_RE.match(line)
        if h:
            name = h.group(1).strip().lower()
            if name == "task":
                section = "task"
            elif name == "hints":
                section = "hints"
            else:
                if section != "body":
                    section = "body"
                sections[section].append((line, False))
            i += 1
            continue
        sections[section].append((line, False))
        i += 1

    quizzes = []
    for b, content in enumerate(quiz_blocks, start=1):
        quizzes.extend(_parse_quiz(content, b, errors))

    def section_text(name):
        return "\n".join(ln for ln, _ in sections[name]).strip()

    meta_title = meta.get("title")
    xp = meta.get("xp")
    if isinstance(xp, bool) or not isinstance(xp, (int, float)):
        if xp is not None:
            errors.append("front matter: xp must be a number")
        xp = 10
    check = meta.get("check")
    if not isinstance(check, str):
        if found.get("tests") is not None:
            check = "tests"
        elif found.get("expected") is not None:
            check = "stdout"
        else:
            check = "none"
    lesson_type = meta.get("type")
    runtime = meta.get("runtime")
    lesson = {
        "title": meta_title if isinstance(meta_title, str) else "",
        "type": lesson_type if isinstance(lesson_type, str) else "code",
        "runtime": runtime if isinstance(runtime, str) else "any",
        "check": check,
        "xp": xp,
        "gui": meta.get("gui") is True,
        "boss": meta.get("boss") is True,
    }
    return {
        "meta": meta,
        "lesson": lesson,
        "body": section_text("body"),
        "task": section_text("task"),
        "hints": _parse_hints(sections["hints"]),
        "starter": found.get("starter"),
        "solution": found.get("solution"),
        "tests": found.get("tests"),
        "expected": found.get("expected"),
        "stdin": found.get("stdin"),
        "show": found.get("show"),
        "files": files,
        "quizzes": quizzes,
        "errors": errors,
    }

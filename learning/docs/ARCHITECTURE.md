# PyQuest architecture & contracts

PyQuest is a boot.dev-style Python learning platform. Vanilla HTML/CSS/JS ES modules, **no build step** for the site itself
(only `tools/build-vendor.mjs` regenerates committed vendor bundles). UI and content language: **English**.

Two modes, same files:

| Mode | How it's opened | Code runs in |
|---|---|---|
| **Online** | `https://jannis-commits.github.io/learning/` (GitHub Pages, iPad or PC) | Pyodide 314.0.8 (Python 3.14) in a Web Worker |
| **PC** | `server/start.bat` / `start.sh` → `http://127.0.0.1:8765/` (or `http://<pc-ip>:8765/` from the iPad with `--lan`) | real CPython on the PC via `/api/run` |

Mode detection: `GET api/health` (relative URL). JSON with `"name":"pyquest"` → PC mode. Anything else (404 on GitHub Pages) → Pyodide mode.

**All URLs in the front end are relative** (no leading `/`) because the site lives at `/learning/` on GitHub Pages and at `/` on the PC server.

## Directory layout

```
learning/
  index.html, manifest.webmanifest, icons/, fonts/
  css/tokens.css, css/app.css
  js/
    main.js            boot: initRuntime(), loadCatalog(), router start
    router.js          hash routes: #/  #/course/<courseId>  #/lesson/<courseId>/<chapterId>/<slug>  #/profile
    state.js           progress (localStorage) + export/import
    gamify.js          XP → level, titles, streak, achievements
    content.js         loadCatalog(), loadCourse(id), loadLesson(courseId, chapterId, slug), renderMarkdown(md)
    mock.js            mock data in the exact content.js shapes (used only while building UI)
    runtime/
      index.js         initRuntime(), getMode(), execute()
      pyodide-runtime.js, pyodide-worker.js
      server-runtime.js
      harness.py       single grader used by BOTH runtimes
    ui/
      catalog.js questmap.js lesson.js console.js quiz.js profile.js toast.js keybar.js components.js
      editor.js        CodeMirror wrapper
  vendor/codemirror.js, vendor/marked.esm.js   (prebuilt, committed)
  courses/catalog.json
  courses/<courseId>/course.json
  courses/<courseId>/<chapterId>/<slug>.md
  server/pyquest_server.py, launcher.py, requirements-pc.txt, start.bat, start-lan.bat, start.sh
  tools/build-vendor.mjs, tools/validate_content.py
  docs/ARCHITECTURE.md (this file), README.md
```

## Content

### `courses/catalog.json`
```json
[
  {
    "id": "python-basics",
    "title": "Python Basics",
    "tagline": "From print() to your first real program",
    "description": "…",
    "icon": "🐍",
    "accent": "#f5c542",
    "platform": "any",          // any | pc | mixed
    "status": "full",           // full | stub | soon
    "difficulty": "beginner",   // beginner | intermediate | advanced
    "order": 1
  }
]
```

### `courses/<courseId>/course.json`
```json
{
  "id": "python-basics",
  "title": "Python Basics",
  "chapters": [
    {
      "id": "01-first-steps",
      "title": "First Steps",
      "description": "print(), comments and reading errors",
      "lessons": [
        { "slug": "01-hello", "title": "Hello, World", "type": "code", "runtime": "any" },
        { "slug": "09-boss", "title": "Boss: The Banner", "type": "code", "runtime": "any", "boss": true }
      ]
    }
  ]
}
```
Lesson **key** (used for progress) = `"<courseId>/<chapterId>/<slug>"`. Lessons unlock in order. The first unfinished lesson is "current". Every chapter ends with a `boss: true` project lesson.

### Lesson file `courses/<courseId>/<chapterId>/<slug>.md`

````markdown
---
title: Hello, World
type: code          # code | quiz | output | reading
runtime: any        # any | pc     (pc = needs the PC server: GUI windows, real servers, local files)
check: stdout       # tests | stdout | manual | none
xp: 10
gui: false          # true = opens a window (pygame/ursina). In check mode user code runs with __name__ != "__main__"
boss: false
---
Lesson text in Markdown. Normal ```python fences are just examples and stay in the text.

## Task
What the learner must do (Markdown).

```python starter
print("")
```

```python solution
print("Hello, World!")
```

```text expected
Hello, World!
```

## Hints
- First hint
- Second hint
````

Special fences (extracted, **not** rendered in the text):

| Fence info | Used by | Meaning |
|---|---|---|
| `python starter` | code | initial editor content |
| `python solution` | code, output | reference solution (revealed on request; validator runs it) |
| `python tests` | code, check: tests | test functions `def test_…():` with `assert` |
| `text expected` | code check: stdout, output | expected stdout (also the answer for `output` lessons) |
| `text stdin` | code | lines fed to `input()` |
| `python show` | output | read-only code whose output the learner predicts |
| `quiz` | quiz | one question per block, format below |

Sections: text before `## Task` = lesson body. `## Task` = task box. `## Hints` = bullet list, revealed one at a time. Any other `##` heading belongs to the body.

Quiz block:
````
```quiz
? What does print() return?
- "hello"
* None
- 0
> print() writes to the screen and returns None.
```
````
`?` question line (Markdown allowed), `-` wrong option, `*` correct option (exactly one), `>` explanation line(s). A quiz lesson may have several blocks, and all must be answered correctly.

Lesson types:
- **code**: editor + Run + Submit. Submit = harness `check`.
- **output**: show `python show` code. The learner types the predicted output, which is compared (normalized) to `text expected`.
- **quiz**: multiple choice.
- **reading**: text only, with a "Continue" button.

`check: manual` (PC GUI milestones): Run, then the learner clicks "It works!" to complete.

### Parsed lesson (return value of `content.loadLesson`)
```js
{
  key, courseId, chapterId, slug,
  title, type, runtime, check, xp, gui, boss,
  bodyHtml, taskHtml, hintsHtml: [String],
  starter, solution, tests, expected, stdin, show,   // strings or null
  quizzes: [{ questionHtml, options: [String], answer: Number, explanationHtml }],
  prev: {key, title} | null, next: {key, title} | null
}
```
`loadCatalog()` returns the catalog array sorted by `order`. `loadCourse(id)` returns course.json, with each lesson enriched with `key`. `renderMarkdown(md)` returns HTML (marked + syntax highlighting for ```python fences, using the CodeMirror Python highlighter).

## Harness (`js/runtime/harness.py`), the single grader

Python module + CLI. Pure stdlib, Python ≥ 3.11, works inside Pyodide too.

```python
def execute(request: dict) -> dict
```
CLI (PC server): `python harness.py request.json result.json`. User stdout/stderr are **streamed live** to the real stdout/stderr (tee) and also captured. The final result JSON is written to `result.json`.

Request:
```json
{
  "mode": "run",            // run | check
  "code": "print('hi')",
  "check": "stdout",        // tests | stdout | manual | none   (only used in check mode)
  "tests": null,            // python test source
  "expected": null,         // expected stdout
  "stdin": "",              // fed to input(), line by line
  "as_main": true,          // false → user code runs with __name__ = "main" (gui lessons in check mode)
  "files": {}               // optional extra files {name: content} written into cwd before running
}
```

Result:
```json
{
  "ok": true,
  "stdout": "hi\n",
  "stderr": "",
  "error": null,            // or {"type":"NameError","message":"name 'x' is not defined","line":3,"traceback":"…"}
  "tests": [],              // [{"name":"test_add","passed":false,"message":"assert 3 == 4"}]
  "figures": [],            // base64 PNGs of matplotlib figures (Agg backend)
  "duration_ms": 12
}
```
Rules:
- The user code is compiled with filename `main.py` and run in a fresh globals dict. `sys.stdin` is replaced by `io.StringIO(stdin)`. `input()` echoes the consumed line to stdout, like a terminal.
- Tracebacks are trimmed to user frames (`main.py`). `error.line` is the line number in main.py.
- `run` mode: `ok = error is None`.
- `check` + `stdout`: `ok` = no error, and normalized stdout == normalized expected. Normalize: `\r\n`→`\n`, rstrip each line, strip leading/trailing blank lines.
- `check` + `tests`: test source runs in a namespace = copy of the user globals + `OUTPUT` (captured stdout string). Every `test_*` function runs in definition order. `AssertionError` → failed, with the message (or the failing assert source line if no message). Other exception → failed, `"TypeError: …"`. `ok` = no user error and ≥1 test and all passed.
- `check` + `manual`/`none`: like run.
- Before user code: `os.environ.setdefault("MPLBACKEND", "Agg")`. After: if `matplotlib.pyplot` is in `sys.modules`, every open figure goes to `figures` and then is closed.
- Never let an exception escape `execute()`. Harness bugs become `error.type = "HarnessError"`.

## Runtime JS API (`js/runtime/index.js`)

```js
await initRuntime()      // → { mode: "server" | "pyodide", info }   (info = /api/health JSON or {python:"3.14 (Pyodide)"})
getMode()                // "server" | "pyodide"
canRun(lesson)           // false if lesson.runtime === "pc" && mode === "pyodide"
execute(request, { onOutput(stream, text), onStatus(text) })
  // request = harness request + { gui?: bool, timeout?: seconds }
  // → { stop(), result: Promise<HarnessResult> }
```
- Pyodide: worker loads `https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs`. Override the base URL with `?pyodide=<baseUrl>` or `localStorage["pyquest-pyodide-base"]`, used for offline testing. Lazy-init on first execute, with status messages ("Loading Python…", "Installing numpy…"). Runs `loadPackagesFromImports(code + tests)` first. Stop or timeout (default 15 s) terminates the worker and creates a new one, and the result is `error.type = "Timeout"` / `"Stopped"`. The worker fetches `harness.py` and writes it into the Pyodide FS.
- Server: `POST api/run` → `{runId}`. Then an `EventSource("api/run/<id>/stream")`, and stop is `POST api/run/<id>/stop`.

## PC server API (`server/pyquest_server.py`)

Stdlib only (`http.server.ThreadingHTTPServer`). It serves `learning/` as `/` with correct MIME types (`.mjs`/`.js` → `text/javascript`, `.md` → `text/markdown; charset=utf-8`, `.py` → `text/x-python`, `.webmanifest`, `.woff2`, `.wasm`), and `Cache-Control: no-cache`.

| Method & path | Body | Response |
|---|---|---|
| `GET /api/health` | – | `{"ok":true,"name":"pyquest","version":"1","python":"3.12.4","os":"Windows","lan":false,"packages":{"numpy":"2.1.0","pygame":"2.6.1","ursina":null,…}}` |
| `POST /api/run` | harness request + `gui`, `timeout` | `{"runId":"ab12…"}` |
| `GET /api/run/<id>/stream` | – | SSE: `event: out` `data: {"stream":"stdout","text":"…"}` …, then `event: result` `data: <HarnessResult>`, then `event: end` |
| `POST /api/run/<id>/stop` | – | `{"stopped":true}` |

- Each run: a new temp dir. `request.json` is written there and the server runs `<python> <path>/js/runtime/harness.py request.json result.json` with cwd = temp dir and env `PYTHONUNBUFFERED=1`, `PYTHONIOENCODING=utf-8`, `MPLBACKEND=Agg`. When `mode=check` and `gui`: `SDL_VIDEODRIVER=dummy`, `SDL_AUDIODRIVER=dummy`. `<python>` is the interpreter running the server (the venv).
- Timeout: `timeout` from the request, default 15 s. GUI runs (`gui: true`, mode `run`) have no timeout, only Stop. On timeout or stop the process tree is killed (Windows + Linux), and the result is synthesized with `error.type` `"Timeout"`/`"Stopped"`.
- Output from the subprocess is streamed as SSE while it runs. The temp dir is deleted afterwards. At most 4 concurrent runs.
- Bind: `127.0.0.1:8765` by default. `--lan` binds `0.0.0.0` and prints the LAN URL(s). **No authentication** (owner's choice, trusted home network).

## Progress state (`js/state.js`)

localStorage key `pyquest-save`:
```js
{
  version: 1,
  createdAt: ISOString,
  xp: 0,
  streak: { current: 0, best: 0, lastDay: "YYYY-MM-DD" | null },
  lessons: { "<key>": { done: true, completedAt, attempts, xp } },
  code: { "<key>": "draft source" },
  achievements: { "<id>": ISOString },
  settings: { fontSize: 15, sound: false }
}
```
`SAVE_VERSION` + `MIGRATIONS` follow the same pattern as `TechGame/js/state.js`. Export code: `"PYQ1:" + base64(utf8(JSON))`. Import validates, migrates and replaces.

## Reserved for later
- `/api/ai` AI tutor on the PC server (OpenAI-compatible: local Ollama/LM Studio or OpenRouter, key only in a server-side config file). The lesson view keeps a slot for a "Ask the Oracle" button.
- Interactive stdin, service worker/offline caching.

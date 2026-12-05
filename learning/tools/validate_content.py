#!/usr/bin/env python3
"""Validate PyQuest course content.

    python tools/validate_content.py                    # everything in learning/courses/
    python tools/validate_content.py --course python-basics --verbose
    python tools/validate_content.py --root tools/fixtures/courses

Checks
  * catalog.json <-> course.json <-> lesson .md files are consistent (titles, type, runtime, boss;
    files exist; no orphan courses, chapters or lesson files)
  * front matter is valid, every chapter ends with a boss, every quiz question has exactly one '*'
  * every `code` lesson: the solution must PASS in check mode and the starter must FAIL
    (unless check is manual/none); `output` lessons: running `show` must print `expected`
  * course.json `unlock` is "course" (default) or "chapter" (each chapter unlocks on its own); a chapter's optional
    `recommended` is a non-empty string (shown on the quest map)
  * catalog courses with status stub/soon and no course.json yet are only a warning (app shows "Coming soon");
    status full requires a course.json
  * `<lang> file:<name>` data fences are passed to the harness (`files`) for every run
  * lessons that need modules which are not installed (e.g. pygame for runtime: pc) are SKIPPED
Exit code: 0 = everything passed (skips allowed), 1 = at least one failure.
"""

import argparse
import ast
import importlib.util
import json
import os
import re
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
LEARNING = os.path.dirname(HERE)
sys.path.insert(0, HERE)

import lessonfmt  # noqa: E402

HARNESS = os.path.join(LEARNING, "js", "runtime", "harness.py")
DEFAULT_ROOT = os.path.join(LEARNING, "courses")

TYPES = ("code", "quiz", "output", "reading")
RUNTIMES = ("any", "pc")
CHECKS = ("tests", "stdout", "manual", "none")
PLATFORMS = ("any", "pc", "mixed")
STATUSES = ("full", "stub", "soon")
DIFFICULTIES = ("beginner", "intermediate", "advanced")
UNLOCKS = ("course", "chapter")   # course.json "unlock": lessons unlock across the course (default) or per chapter
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]*$")


class LessonResult:
    def __init__(self, key):
        self.key = key
        self.errors = []
        self.warnings = []
        self.notes = []
        self.skip_reason = None

    @property
    def status(self):
        if self.errors:
            return "FAIL"
        if self.skip_reason:
            return "SKIP"
        return "PASS"


class Report:
    def __init__(self):
        self.global_errors = []   # catalog / course level problems
        self.global_warnings = []
        self.lessons = []        # LessonResult, in walk order

    def counts(self):
        c = {"PASS": 0, "FAIL": 0, "SKIP": 0}
        for r in self.lessons:
            c[r.status] += 1
        return c

    @property
    def failed(self):
        return bool(self.global_errors) or any(r.errors for r in self.lessons)


# ----------------------------------------------------------------------------- helpers

def _read_json(path, errors, what):
    try:
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)
    except FileNotFoundError:
        errors.append("%s not found: %s" % (what, path))
    except ValueError as exc:
        errors.append("%s is not valid JSON (%s): %s" % (what, exc, path))
    return None


def missing_modules(*sources):
    """Top-level third-party modules imported by the sources that are not installed."""
    missing = []
    stdlib = getattr(sys, "stdlib_module_names", set())
    for src in sources:
        if not src:
            continue
        try:
            tree = ast.parse(src)
        except SyntaxError:
            continue
        for node in ast.walk(tree):
            names = []
            if isinstance(node, ast.Import):
                names = [a.name.split(".")[0] for a in node.names]
            elif isinstance(node, ast.ImportFrom) and node.level == 0 and node.module:
                names = [node.module.split(".")[0]]
            for name in names:
                if name in stdlib or name in missing:
                    continue
                try:
                    found = importlib.util.find_spec(name) is not None
                except (ImportError, ValueError):
                    found = False
                if not found:
                    missing.append(name)
    return missing


def run_harness(request, timeout):
    """Run the harness CLI (exactly like the PC server does). Returns the result dict."""
    with tempfile.TemporaryDirectory(prefix="pyquest-validate-") as tmp:
        req_path = os.path.join(tmp, "request.json")
        res_path = os.path.join(tmp, "result.json")
        with open(req_path, "w", encoding="utf-8") as fh:
            json.dump(request, fh)
        env = dict(os.environ, PYTHONUNBUFFERED="1", PYTHONIOENCODING="utf-8", MPLBACKEND="Agg",
                   SDL_VIDEODRIVER="dummy", SDL_AUDIODRIVER="dummy", PYGAME_HIDE_SUPPORT_PROMPT="1")
        work = os.path.join(tmp, "work")
        os.mkdir(work)
        try:
            subprocess.run([sys.executable, HARNESS, req_path, res_path], cwd=work, env=env,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=timeout)
        except subprocess.TimeoutExpired:
            return {"ok": False, "error": {"type": "Timeout", "message": "timed out after %ss" % timeout,
                                           "line": None, "traceback": ""},
                    "stdout": "", "stderr": "", "tests": [], "figures": []}
        try:
            with open(res_path, encoding="utf-8") as fh:
                return json.load(fh)
        except Exception as exc:  # noqa: BLE001
            return {"ok": False, "error": {"type": "HarnessError", "message": "no result: %s" % exc,
                                           "line": None, "traceback": ""},
                    "stdout": "", "stderr": "", "tests": [], "figures": []}


def describe_failure(res):
    """One-line-ish explanation of a failed harness result."""
    err = res.get("error")
    if err:
        where = " (line %s)" % err["line"] if err.get("line") else ""
        return "%s: %s%s" % (err["type"], err["message"], where)
    failed = [t for t in res.get("tests", []) if not t["passed"]]
    if failed:
        return "; ".join("%s: %s" % (t["name"], t["message"]) for t in failed[:3])
    if res.get("tests") == [] and res.get("stdout") is not None:
        return "no result; stdout was %r" % res.get("stdout", "")[:120]
    return "output mismatch; stdout was %r" % res.get("stdout", "")[:120]


# ----------------------------------------------------------------------------- lesson checks

def check_lesson_structure(res, parsed, entry, chapter_id, lesson_path):
    meta, lesson = parsed["meta"], parsed["lesson"]
    for err in parsed["errors"]:
        res.errors.append("format: " + err)

    def meta_enum(key, allowed):
        val = meta.get(key)
        if val is not None and val not in allowed:
            res.errors.append("front matter %s: %r is not one of %s" % (key, val, "|".join(allowed)))

    if not meta.get("title"):
        res.errors.append("front matter: missing title")
    if meta.get("type") is None:
        res.errors.append("front matter: missing type")
    meta_enum("type", TYPES)
    meta_enum("runtime", RUNTIMES)
    meta_enum("check", CHECKS)
    for key in ("gui", "boss"):
        if key in meta and not isinstance(meta[key], bool):
            res.errors.append("front matter %s must be true or false" % key)
    xp = meta.get("xp")
    if xp is not None and (isinstance(xp, bool) or not isinstance(xp, int) or xp <= 0):
        res.errors.append("front matter xp must be a positive integer")

    # consistency with course.json
    if entry is not None:
        if meta.get("title") != entry.get("title"):
            res.errors.append("title differs: lesson %r vs course.json %r" % (meta.get("title"), entry.get("title")))
        if lesson["type"] != entry.get("type"):
            res.errors.append("type differs: lesson %r vs course.json %r" % (lesson["type"], entry.get("type")))
        if lesson["runtime"] != entry.get("runtime", "any"):
            res.errors.append("runtime differs: lesson %r vs course.json %r"
                              % (lesson["runtime"], entry.get("runtime", "any")))
        if lesson["boss"] != bool(entry.get("boss", False)):
            res.errors.append("boss differs: lesson %r vs course.json %r" % (lesson["boss"], bool(entry.get("boss", False))))

    t, check = lesson["type"], lesson["check"]
    need = []
    if t == "code":
        need.append("starter")
        if check == "tests":
            need += ["tests", "solution"]
        elif check == "stdout":
            need += ["expected", "solution"]
    elif t == "output":
        need += ["show", "expected"]
    elif t == "quiz":
        if not parsed["quizzes"]:
            res.errors.append("quiz lesson has no ```quiz blocks")
    for k in need:
        if parsed[k] is None:
            res.errors.append("missing fence for %s lesson (check: %s): %s" % (t, check, k))
    if t == "code" and check == "tests" and parsed["tests"] is not None \
            and not re.search(r"^def test_\w+", parsed["tests"], re.M):
        res.errors.append("tests fence defines no test_* function")
    for fname in parsed.get("files", {}):
        norm = fname.replace("\\", "/")
        if norm.startswith("/") or re.match(r"^[A-Za-z]:", norm) or ".." in norm.split("/") or not re.match(r"^[\w.\- /]+$", norm):
            res.errors.append("data file name %r is not a plain relative path" % fname)
    if t in ("quiz", "reading") and parsed.get("files"):
        res.warnings.append("%s lesson has file fences that will be ignored" % t)
    if t == "code" and not parsed["task"]:
        res.warnings.append("no '## Task' section")
    if t == "code" and not parsed["hints"]:
        res.warnings.append("no hints")
    if t in ("quiz", "reading") and (parsed["starter"] or parsed["tests"]):
        res.warnings.append("%s lesson has starter/tests fences that will be ignored" % t)
    if not parsed["body"] and t in ("reading", "quiz", "output"):
        res.warnings.append("empty lesson body")


def check_lesson_execution(res, parsed, timeout, run=run_harness):
    lesson = parsed["lesson"]
    t, check, gui = lesson["type"], lesson["check"], lesson["gui"]
    runtime = lesson["runtime"]
    stdin = parsed["stdin"] or ""
    files = parsed.get("files") or {}

    if t == "code":
        sources = [parsed["solution"], parsed["starter"], parsed["tests"]]
    elif t == "output":
        sources = [parsed["show"], parsed["solution"]]
    else:
        return
    miss = missing_modules(*sources)
    if miss:
        kind = "runtime: pc" if runtime == "pc" else "runtime: any"
        res.skip_reason = "needs module(s) not installed here: %s (%s)" % (", ".join(miss), kind)
        return

    def with_files(req):
        if files:
            req["files"] = dict(files)
        return req

    if t == "output":
        r = run(with_files({"mode": "run", "code": parsed["show"], "stdin": stdin}), timeout)
        if r.get("error"):
            res.errors.append("`show` code failed: " + describe_failure(r))
        elif lessonfmt.normalize_output(r["stdout"]) != lessonfmt.normalize_output(parsed["expected"]):
            res.errors.append("running `show` does not print `expected`: got %r, expected %r"
                              % (r["stdout"], parsed["expected"]))
        else:
            res.notes.append("show -> expected: ok")
        if parsed["solution"] is not None:
            r = run(with_files({"mode": "run", "code": parsed["solution"], "stdin": stdin}), timeout)
            if r.get("error"):
                res.errors.append("`solution` code failed: " + describe_failure(r))
        return

    # code lessons
    base = {"check": check, "tests": parsed["tests"], "expected": parsed["expected"],
            "stdin": stdin, "as_main": not gui}
    if files:
        base["files"] = dict(files)
    if check in ("tests", "stdout"):
        if parsed["solution"] is not None:
            r = run(dict(base, mode="check", code=parsed["solution"]), timeout)
            if r["ok"]:
                res.notes.append("solution passes (%s)" % check)
            else:
                res.errors.append("solution does NOT pass: " + describe_failure(r))
        if parsed["starter"] is not None:
            r = run(dict(base, mode="check", code=parsed["starter"]), timeout)
            if r["ok"]:
                res.errors.append("starter already passes (it must fail until the learner edits it)")
            else:
                res.notes.append("starter fails as expected")
    else:  # manual / none: the solution must at least run
        if parsed["solution"] is None:
            res.warnings.append("check: %s without a solution (nothing to run)" % check)
            return
        if gui:
            r = run(dict(base, mode="check", code=parsed["solution"]), timeout)  # as_main False: window is not opened
        else:
            r = run(dict(base, mode="run", code=parsed["solution"]), timeout)
        if r.get("error"):
            res.errors.append("solution raised: " + describe_failure(r))
        else:
            res.notes.append("solution runs without error")


# ----------------------------------------------------------------------------- course walk

def validate_course(root, entry, report, timeout, run=run_harness, execute=True):
    cid = entry["id"]
    course_dir = os.path.join(root, cid)
    course_json = os.path.join(course_dir, "course.json")
    if entry.get("status") in ("stub", "soon") and not os.path.exists(course_json):
        # Placeholder course: the app shows it as "Coming soon" until its course.json is written.
        report.global_warnings.append("[%s] no course.json yet (status %r): course is shown as 'Coming soon'" % (cid, entry.get("status")))
        return
    errs = []
    course = _read_json(course_json, errs, "course.json of %r" % cid)
    for e in errs:
        report.global_errors.append(e)
    if course is None:
        return
    prefix = "[%s] " % cid
    if course.get("id") != cid:
        report.global_errors.append(prefix + "course.json id %r does not match folder/catalog id %r" % (course.get("id"), cid))
    if course.get("title") != entry.get("title"):
        report.global_errors.append(prefix + "title differs: catalog %r vs course.json %r"
                                    % (entry.get("title"), course.get("title")))
    unlock = course.get("unlock")
    if unlock is not None and unlock not in UNLOCKS:
        report.global_errors.append(prefix + "course.json unlock %r is not one of %s" % (unlock, "|".join(UNLOCKS)))
    chapters = course.get("chapters")
    if not isinstance(chapters, list) or not chapters:
        report.global_errors.append(prefix + "course.json has no chapters")
        return
    planned = entry.get("chapterCount")
    if isinstance(planned, int) and len(chapters) != planned:
        report.global_warnings.append(prefix + "course has %d of %d planned chapters (catalog chapterCount)" % (len(chapters), planned))

    listed_dirs = set()
    seen_chapters = set()
    for ch in chapters:
        chid = ch.get("id")
        cprefix = prefix + "chapter %r: " % chid
        if not chid or not ID_RE.match(str(chid)):
            report.global_errors.append(prefix + "chapter id %r is invalid" % chid)
            continue
        if chid in seen_chapters:
            report.global_errors.append(cprefix + "duplicate chapter id")
        seen_chapters.add(chid)
        listed_dirs.add(chid)
        if not ch.get("title"):
            report.global_errors.append(cprefix + "missing title")
        rec = ch.get("recommended")
        if rec is not None and not (isinstance(rec, str) and rec.strip()):
            report.global_errors.append(cprefix + "recommended must be a non-empty string")
        chapter_dir = os.path.join(course_dir, chid)
        if not os.path.isdir(chapter_dir):
            report.global_errors.append(cprefix + "folder does not exist")
            continue
        lessons = ch.get("lessons") or []
        if not lessons:
            report.global_errors.append(cprefix + "has no lessons")
            continue
        if not lessons[-1].get("boss"):
            report.global_errors.append(cprefix + "must end with a boss lesson (last lesson %r has no boss: true)"
                                        % lessons[-1].get("slug"))
        for l in lessons[:-1]:
            if l.get("boss"):
                report.global_warnings.append(cprefix + "boss lesson %r is not the last lesson" % l.get("slug"))
        listed_files = set()
        seen_slugs = set()
        for entry_l in lessons:
            slug = entry_l.get("slug")
            key = "%s/%s/%s" % (cid, chid, slug)
            res = LessonResult(key)
            report.lessons.append(res)
            if not slug or not ID_RE.match(str(slug)):
                res.errors.append("slug %r is invalid" % slug)
                continue
            if slug in seen_slugs:
                res.errors.append("duplicate slug in course.json")
            seen_slugs.add(slug)
            for field in ("title", "type"):
                if not entry_l.get(field):
                    res.errors.append("course.json entry is missing %r" % field)
            if entry_l.get("type") not in TYPES:
                res.errors.append("course.json type %r is not one of %s" % (entry_l.get("type"), "|".join(TYPES)))
            if entry_l.get("runtime", "any") not in RUNTIMES:
                res.errors.append("course.json runtime %r is not one of %s" % (entry_l.get("runtime"), "|".join(RUNTIMES)))
            fname = slug + ".md"
            listed_files.add(fname)
            path = os.path.join(chapter_dir, fname)
            if not os.path.isfile(path):
                res.errors.append("file does not exist: %s" % os.path.relpath(path, root))
                continue
            try:
                with open(path, encoding="utf-8") as fh:
                    text = fh.read()
            except (OSError, UnicodeDecodeError) as exc:
                res.errors.append("cannot read file: %s" % exc)
                continue
            parsed = lessonfmt.parse_lesson_text(text)
            check_lesson_structure(res, parsed, entry_l, chid, path)
            if execute and not res.errors:
                check_lesson_execution(res, parsed, timeout, run=run)
        for fname in sorted(os.listdir(chapter_dir)):
            full = os.path.join(chapter_dir, fname)
            if os.path.isfile(full) and fname not in listed_files and not fname.startswith("."):
                report.global_errors.append(cprefix + "orphan file not listed in course.json: %s" % fname)
            elif os.path.isdir(full):
                report.global_errors.append(cprefix + "unexpected sub-folder: %s" % fname)

    for name in sorted(os.listdir(course_dir)):
        full = os.path.join(course_dir, name)
        if os.path.isdir(full) and name not in listed_dirs and not name.startswith("."):
            report.global_errors.append(prefix + "orphan chapter folder not listed in course.json: %s" % name)


def validate(root, course=None, timeout=30, run=run_harness, execute=True):
    report = Report()
    catalog_path = os.path.join(root, "catalog.json")
    errs = []
    catalog = _read_json(catalog_path, errs, "catalog.json")
    report.global_errors.extend(errs)
    if catalog is None:
        return report
    if not isinstance(catalog, list):
        report.global_errors.append("catalog.json must be a JSON array")
        return report
    seen = set()
    orders = {}
    for entry in catalog:
        cid = entry.get("id")
        if not cid or not ID_RE.match(str(cid)):
            report.global_errors.append("catalog entry has invalid id %r" % cid)
            continue
        if cid in seen:
            report.global_errors.append("catalog: duplicate id %r" % cid)
        seen.add(cid)
        for field in ("title", "tagline", "description", "icon", "platform", "status", "difficulty", "order"):
            if entry.get(field) in (None, ""):
                report.global_errors.append("[%s] catalog entry is missing %r" % (cid, field))
        for field, allowed in (("platform", PLATFORMS), ("status", STATUSES), ("difficulty", DIFFICULTIES)):
            if entry.get(field) not in (None, "") and entry.get(field) not in allowed:
                report.global_errors.append("[%s] catalog %s %r is not one of %s" % (cid, field, entry.get(field), "|".join(allowed)))
        if "order" in entry:
            orders.setdefault(entry["order"], []).append(cid)
    for order, ids in orders.items():
        if len(ids) > 1:
            report.global_warnings.append("catalog: courses %s share order %r" % (", ".join(ids), order))

    if course is None:
        for name in sorted(os.listdir(root)):
            if os.path.isdir(os.path.join(root, name)) and name not in seen and not name.startswith("."):
                report.global_errors.append("orphan course folder not listed in catalog.json: %s" % name)
    elif course not in seen:
        report.global_errors.append("course %r is not in catalog.json" % course)

    for entry in catalog:
        cid = entry.get("id")
        if not cid or not ID_RE.match(str(cid)):
            continue
        if course is not None and cid != course:
            continue
        validate_course(root, entry, report, timeout, run=run, execute=execute)
    return report


# ----------------------------------------------------------------------------- report / CLI

def print_report(report, verbose=False, out=sys.stdout):
    w = out.write
    for e in report.global_errors:
        w("[FAIL] %s\n" % e)
    for e in report.global_warnings:
        w("[WARN] %s\n" % e)
    last_prefix = None
    for r in report.lessons:
        prefix = r.key.rsplit("/", 1)[0]
        if prefix != last_prefix:
            w("\n%s\n" % prefix)
            last_prefix = prefix
        name = r.key.rsplit("/", 1)[-1]
        w("  [%s] %s\n" % (r.status, name))
        for e in r.errors:
            w("         x %s\n" % e)
        if r.skip_reason:
            w("         - %s\n" % r.skip_reason)
        if verbose:
            for n in r.notes:
                w("         . %s\n" % n)
            for n in r.warnings:
                w("         ! %s\n" % n)
    c = report.counts()
    nwarn = len(report.global_warnings) + sum(len(r.warnings) for r in report.lessons)
    w("\n%d lessons: %d passed, %d failed, %d skipped; %d structure errors, %d warnings%s\n" % (
        len(report.lessons), c["PASS"], c["FAIL"], c["SKIP"], len(report.global_errors), nwarn,
        "" if verbose or not nwarn else " (use --verbose to see them)"))
    w("RESULT: %s\n" % ("FAILED" if report.failed else "OK"))


def main(argv=None):
    ap = argparse.ArgumentParser(description="Validate PyQuest course content.")
    ap.add_argument("--root", default=DEFAULT_ROOT, help="courses folder containing catalog.json (default: learning/courses)")
    ap.add_argument("--course", help="only validate this course id")
    ap.add_argument("--verbose", "-v", action="store_true", help="also show passed checks and warnings")
    ap.add_argument("--timeout", type=float, default=30, help="seconds per harness run (default 30)")
    ap.add_argument("--strict", action="store_true", help="treat SKIPPED lessons as failures")
    ap.add_argument("--no-run", action="store_true", help="structure checks only, do not execute lessons")
    args = ap.parse_args(argv)

    root = os.path.abspath(args.root)
    report = validate(root, course=args.course, timeout=args.timeout, execute=not args.no_run)
    print_report(report, verbose=args.verbose)
    if args.strict and report.counts()["SKIP"]:
        sys.stdout.write("--strict: %d skipped lessons count as failures\n" % report.counts()["SKIP"])
        return 1
    return 1 if report.failed else 0


if __name__ == "__main__":
    sys.exit(main())

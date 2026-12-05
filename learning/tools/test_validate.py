#!/usr/bin/env python3
"""Tests for tools/validate_content.py against tools/fixtures/courses (unittest, no deps).

    python tools/test_validate.py
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import validate_content as vc  # noqa: E402

FIXTURES = os.path.join(HERE, "fixtures", "courses")


def results(report):
    return {r.key.split("/", 1)[1]: r for r in report.lessons}


class FixtureTests(unittest.TestCase):
    def test_fixture_report(self):
        rep = vc.validate(FIXTURES, timeout=60)
        res = results(rep)
        self.assertTrue(rep.failed)
        self.assertEqual(rep.global_errors, [])
        for name in ("01-basics/01-hello", "01-basics/02-input", "01-basics/03-add", "01-basics/04-predict",
                     "01-basics/05-quiz", "01-basics/06-reading", "01-basics/08-boss"):
            self.assertEqual(res[name].status, "PASS", (name, res[name].errors))
        self.assertEqual(res["01-basics/07-window"].status, "SKIP")
        broken = res["02-broken/01-broken-boss"]
        self.assertEqual(broken.status, "FAIL")
        self.assertTrue(any("solution does NOT pass" in e for e in broken.errors))
        self.assertTrue(any("starter already passes" in e for e in broken.errors))

    def test_cli_exit_codes(self):
        p = subprocess.run([sys.executable, os.path.join(HERE, "validate_content.py"), "--root", FIXTURES],
                           capture_output=True, text=True)
        self.assertEqual(p.returncode, 1)
        self.assertIn("RESULT: FAILED", p.stdout)
        self.assertIn("[FAIL] 01-broken-boss", p.stdout)
        self.assertIn("[SKIP] 07-window", p.stdout)
        p = subprocess.run([sys.executable, os.path.join(HERE, "validate_content.py"), "--root", FIXTURES,
                            "--course", "nope"], capture_output=True, text=True)
        self.assertEqual(p.returncode, 1)
        p = subprocess.run([sys.executable, os.path.join(HERE, "validate_content.py"), "--root", "/nonexistent"],
                           capture_output=True, text=True)
        self.assertEqual(p.returncode, 1)


class MutationTests(unittest.TestCase):
    """Copy the fixture, break it in specific ways, expect specific structure errors."""

    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="pq-validate-test-")
        self.root = os.path.join(self.tmp, "courses")
        shutil.copytree(FIXTURES, self.root)
        # drop the deliberately broken chapter: baseline must be clean
        cj = os.path.join(self.root, "fixture", "course.json")
        with open(cj, encoding="utf-8") as fh:
            course = json.load(fh)
        course["chapters"] = course["chapters"][:1]
        with open(cj, "w", encoding="utf-8") as fh:
            json.dump(course, fh)
        shutil.rmtree(os.path.join(self.root, "fixture", "02-broken"))
        self.chapter = os.path.join(self.root, "fixture", "01-basics")

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def validate(self):
        return vc.validate(self.root, timeout=60)

    def edit(self, rel, fn):
        p = os.path.join(self.root, rel)
        with open(p, encoding="utf-8") as fh:
            text = fh.read()
        with open(p, "w", encoding="utf-8") as fh:
            fh.write(fn(text))

    def all_errors(self, rep):
        out = list(rep.global_errors)
        for r in rep.lessons:
            out += r.errors
        return "\n".join(out)

    def test_baseline_is_clean(self):
        rep = self.validate()
        self.assertFalse(rep.failed, self.all_errors(rep))
        self.assertEqual(rep.counts()["SKIP"], 1)

    def _set_status(self, status):
        cat = os.path.join(self.root, "catalog.json")
        with open(cat, encoding="utf-8") as fh:
            data = json.load(fh)
        data[0]["status"] = status
        with open(cat, "w", encoding="utf-8") as fh:
            json.dump(data, fh)
        os.remove(os.path.join(self.root, "fixture", "course.json"))

    def test_missing_course_json_is_only_a_warning_for_stubs(self):
        self._set_status("stub")
        rep = self.validate()
        self.assertFalse(rep.failed, self.all_errors(rep))
        self.assertTrue(any("no course.json yet" in w for w in rep.global_warnings))

    def test_missing_course_json_fails_for_full_courses(self):
        self._set_status("full")
        self.assertIn("not found", self.all_errors(self.validate()))

    def test_unlock_and_recommended_fields(self):
        cj = os.path.join(self.root, "fixture", "course.json")

        def patch(fn):
            with open(cj, encoding="utf-8") as fh:
                data = json.load(fh)
            fn(data)
            with open(cj, "w", encoding="utf-8") as fh:
                json.dump(data, fh)

        patch(lambda d: (d.update(unlock="chapter"), d["chapters"][0].update(recommended="After Python Basics")))
        rep = self.validate()
        self.assertFalse(rep.failed, self.all_errors(rep))
        patch(lambda d: d.update(unlock="sideways"))
        self.assertIn("unlock", self.all_errors(self.validate()))
        patch(lambda d: (d.update(unlock="course"), d["chapters"][0].update(recommended="")))
        self.assertIn("recommended", self.all_errors(self.validate()))

    def test_orphan_lesson_file(self):
        with open(os.path.join(self.chapter, "99-orphan.md"), "w") as fh:
            fh.write("---\ntitle: x\ntype: reading\n---\nhi")
        self.assertIn("orphan file", self.all_errors(self.validate()))

    def test_orphan_course_and_chapter_folders(self):
        os.mkdir(os.path.join(self.root, "stray-course"))
        os.mkdir(os.path.join(self.root, "fixture", "09-stray"))
        errs = self.all_errors(self.validate())
        self.assertIn("orphan course folder", errs)
        self.assertIn("orphan chapter folder", errs)

    def test_missing_file(self):
        os.remove(os.path.join(self.chapter, "06-reading.md"))
        self.assertIn("file does not exist", self.all_errors(self.validate()))

    def test_title_type_runtime_boss_mismatch(self):
        self.edit("fixture/01-basics/01-hello.md", lambda t: t.replace("title: Hello, World", "title: Other", 1)
                  .replace("runtime: any", "runtime: pc", 1).replace("type: code ", "type: reading ", 1)
                  .replace("boss: false", "boss: true"))
        errs = self.all_errors(self.validate())
        for word in ("title differs", "runtime differs", "type differs", "boss differs"):
            self.assertIn(word, errs)

    def test_catalog_course_title_mismatch(self):
        self.edit("catalog.json", lambda t: t.replace('"Fixture Course"', '"Renamed"'))
        self.assertIn("title differs: catalog", self.all_errors(self.validate()))

    def test_chapter_must_end_with_boss(self):
        self.edit("fixture/course.json", lambda t: t.replace(', "boss": true', ""))
        self.assertIn("must end with a boss", self.all_errors(self.validate()))

    def test_quiz_needs_exactly_one_star(self):
        self.edit("fixture/01-basics/05-quiz.md", lambda t: t.replace("- 0\n", "* 0\n"))
        self.assertIn("exactly one '*'", self.all_errors(self.validate()))

    def test_bad_front_matter(self):
        self.edit("fixture/01-basics/06-reading.md", lambda t: t.replace("type: reading", "type reading"))
        errs = self.all_errors(self.validate())
        self.assertIn("cannot parse", errs)
        self.edit("fixture/01-basics/01-hello.md", lambda t: t.replace("xp: 10", "xp: lots").replace("check: stdout", "check: magic"))
        errs = self.all_errors(self.validate())
        self.assertIn("xp", errs)
        self.assertIn("check: 'magic' is not one of", errs)

    def test_missing_fences(self):
        self.edit("fixture/01-basics/04-predict.md", lambda t: t.replace("```text expected\n0\n2\n4\n```", ""))
        self.assertIn("missing fence", self.all_errors(self.validate()))

    def test_output_lesson_mismatch(self):
        self.edit("fixture/01-basics/04-predict.md", lambda t: t.replace("4\n```", "5\n```"))
        self.assertIn("does not print `expected`", self.all_errors(self.validate()))

    def test_solution_failing_and_starter_passing(self):
        self.edit("fixture/01-basics/01-hello.md", lambda t: t.replace('print("Hello, World!")', 'print("nope")'))
        self.assertIn("solution does NOT pass", self.all_errors(self.validate()))
        self.edit("fixture/01-basics/02-input.md", lambda t: t.replace('name = input("Name: ")\n```\n\n```python solution',
                                                                       'name = input("Name: ")\nprint("Hello, " + name + "!")\n```\n\n```python solution', 1))
        self.assertIn("starter already passes", self.all_errors(self.validate()))

    def test_data_files_are_passed_to_the_harness(self):
        # the solution reads scores.txt, which only exists through the `file:` fence
        def add_file(t):
            t = t.replace('print("Hello, World!")', 'print(open("greeting.txt").read().strip())')
            return t.replace("```text expected", "```text file:greeting.txt\nHello, World!\n```\n\n```text expected")
        self.edit("fixture/01-basics/01-hello.md", add_file)
        rep = self.validate()
        self.assertFalse(rep.failed, self.all_errors(rep))
        # without the file fence the solution fails with FileNotFoundError
        self.edit("fixture/01-basics/01-hello.md", lambda t: t.replace("```text file:greeting.txt\nHello, World!\n```\n\n", ""))
        errs = self.all_errors(self.validate())
        self.assertIn("FileNotFoundError", errs)

    def test_bad_data_file_name(self):
        self.edit("fixture/01-basics/01-hello.md",
                  lambda t: t.replace("```text expected", "```text file:../evil.txt\nx\n```\n\n```text expected"))
        self.assertIn("not a plain relative path", self.all_errors(self.validate()))

    def test_quiz_with_code_block_validates(self):
        self.edit("fixture/01-basics/05-quiz.md",
                  lambda t: t.replace("? What does print() return?\n", "? What does this print?\n~~~python\nfor i in range(2):\n\n    print(i)\n~~~\n", 1))
        rep = self.validate()
        self.assertFalse(rep.failed, self.all_errors(rep))

    def test_unclosed_quiz_code_fence(self):
        self.edit("fixture/01-basics/05-quiz.md", lambda t: t.replace("? What does print() return?\n", "? What?\n~~~python\nx = 1\n", 1))
        self.assertIn("unclosed code fence", self.all_errors(self.validate()))

    def test_course_filter(self):
        rep = vc.validate(self.root, course="fixture", timeout=60)
        self.assertEqual(len(rep.lessons), 8)

    def test_no_run_option(self):
        rep = vc.validate(self.root, execute=False)
        self.assertFalse(rep.failed)
        self.assertEqual(rep.counts()["SKIP"], 0)


if __name__ == "__main__":
    unittest.main()

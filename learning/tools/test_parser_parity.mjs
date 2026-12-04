#!/usr/bin/env node
// Checks that js/content.js (parseLessonText) and tools/lessonfmt.py behave identically
// on every fixture lesson and edge-case file.   node tools/test_parser_parity.mjs
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const here = dirname(fileURLToPath(import.meta.url));
const learning = resolve(here, "..");
const { parseLessonText } = await import(join(learning, "js", "content.js"));

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "node_modules") walk(p, out); }
    else if (n.endsWith(".md")) out.push(p);
  }
  return out;
}
const files = [...walk(join(here, "fixtures")), ...(process.argv.slice(2))];
// optional: real course content, if present
try { files.push(...walk(join(learning, "courses"))); } catch { /* none yet */ }

const py = `
import json, sys
sys.path.insert(0, ${JSON.stringify(here)})
import lessonfmt
out = {}
for f in json.loads(sys.stdin.read()):
    with open(f, 'rb') as fh:
        out[f] = lessonfmt.parse_lesson_text(fh.read().decode('utf-8'))
print(json.dumps(out))
`;
const pyOut = JSON.parse(execFileSync("python3", ["-c", py], { input: JSON.stringify(files), maxBuffer: 1 << 28 }).toString());

let bad = 0;
for (const f of files) {
  const js = JSON.parse(JSON.stringify(parseLessonText(readFileSync(f, "utf8"))));
  try {
    assert.deepEqual(js, pyOut[f]);
    console.log("ok   ", f.replace(learning + "/", ""));
  } catch (e) {
    bad++;
    console.log("DIFF ", f.replace(learning + "/", ""));
    console.log(e.message.split("\n").slice(0, 40).join("\n"));
  }
}
console.log(`${files.length - bad}/${files.length} files identical`);
process.exit(bad ? 1 : 0);

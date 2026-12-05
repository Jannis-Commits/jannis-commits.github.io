// Entry point of vendor/codemirror.js (built by tools/build-vendor.mjs, do not import directly).
// Re-exports what js/ui/editor.js and js/content.js need, plus the shared Python highlighter.
import { highlightTree, tagHighlighter, tags as t } from "@lezer/highlight";
import { python } from "@codemirror/lang-python";
import { syntaxTree } from "@codemirror/language";
import { RangeSetBuilder } from "@codemirror/state";
import { ViewPlugin, Decoration } from "@codemirror/view";

export { EditorState, EditorSelection, Compartment, Prec, StateField, StateEffect } from "@codemirror/state";
export {
  EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter,
  drawSelection, highlightSpecialChars, placeholder, ViewPlugin, Decoration, gutter, GutterMarker,
} from "@codemirror/view";
export {
  history, historyKeymap, defaultKeymap, indentMore, indentLess, undo, redo,
  insertNewlineAndIndent, selectAll,
} from "@codemirror/commands";
export { python };
export {
  indentUnit, bracketMatching, indentOnInput, syntaxHighlighting, syntaxTree,
  HighlightStyle, getIndentation, indentString,
} from "@codemirror/language";
export { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
export { highlightTree, tagHighlighter, t as tags };

/* ------------------------------------------------------------------ shared highlighter */

// Class names used both by the editor and by rendered Markdown code fences.
// Each maps to a --syn-* CSS variable (see SYN_FALLBACK for the dark fallback colours).
export const SYN_FALLBACK = {
  keyword: "#ff7eb6",
  string: "#a5d6a7",
  number: "#ffb86c",
  comment: "#7f8aa3",
  function: "#7cc4ff",
  def: "#ffd479",
  operator: "#c0a7ff",
  builtin: "#5eead4",
  bool: "#ff9e7a",
  class: "#ffd479",
};

export function synCss() {
  return Object.entries(SYN_FALLBACK)
    .map(([k, v]) => `.syn-${k}{color:var(--syn-${k},${v})}`)
    .join("") + ".syn-comment{font-style:italic}";
}

const highlighter = tagHighlighter([
  { tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.definitionKeyword, t.moduleKeyword, t.modifier, t.self], class: "syn-keyword" },
  { tag: [t.string, t.special(t.string)], class: "syn-string" },
  { tag: t.number, class: "syn-number" },
  { tag: [t.comment, t.lineComment, t.blockComment], class: "syn-comment" },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.meta], class: "syn-function" },
  { tag: [t.function(t.definition(t.variableName)), t.definition(t.variableName)], class: "syn-def" },
  { tag: [t.operator, t.arithmeticOperator, t.compareOperator, t.bitwiseOperator, t.updateOperator, t.definitionOperator, t.logicOperator, t.escape], class: "syn-operator" },
  { tag: [t.bool, t.null], class: "syn-bool" },
  { tag: [t.className, t.definition(t.className)], class: "syn-class" },
  { tag: t.variableName, class: "syn-name" }, // internal: resolved to builtin or dropped
]);

const BUILTINS = new Set((
  "abs aiter all anext any ascii bin bool breakpoint bytearray bytes callable chr classmethod compile complex " +
  "delattr dict dir divmod enumerate eval exec filter float format frozenset getattr globals hasattr hash help " +
  "hex id input int isinstance issubclass iter len list locals map max memoryview min next object oct open ord " +
  "pow print property range repr reversed round set setattr slice sorted staticmethod str sum super tuple type " +
  "vars zip exit quit __import__ self cls " +
  "BaseException Exception ArithmeticError AssertionError AttributeError EOFError ImportError ModuleNotFoundError " +
  "IndexError KeyError KeyboardInterrupt LookupError MemoryError NameError NotImplementedError OSError " +
  "FileNotFoundError PermissionError OverflowError RecursionError RuntimeError StopIteration SyntaxError " +
  "IndentationError SystemExit TypeError UnicodeError ValueError ZeroDivisionError Warning"
).split(" "));

function resolveClass(cls, text) {
  if (text === ".") return "";
  if (cls === "syn-name") return BUILTINS.has(text) ? "syn-builtin" : "";
  if (cls === "syn-function" && BUILTINS.has(text)) return "syn-builtin";
  if (cls === "syn-keyword" && text === "print") return "syn-builtin"; // lezer tags print as a keyword
  return cls;
}

const pyLanguage = python().language;

/** Calls put(from, to, cls) for every highlighted token of `tree` (doc text via sliceText). */
function walk(tree, from, to, sliceText, put) {
  highlightTree(tree, highlighter, (a, b, classes) => {
    const cls = resolveClass(classes.split(" ").pop(), sliceText(a, b));
    put(a, b, cls);
  }, from, to);
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Highlight Python source into an HTML string (spans with .syn-* classes). */
export function highlightPythonHtml(code) {
  const tree = pyLanguage.parser.parse(code);
  let out = "";
  let pos = 0;
  walk(tree, 0, code.length, (a, b) => code.slice(a, b), (a, b, cls) => {
    if (a > pos) out += esc(code.slice(pos, a));
    out += cls ? `<span class="${cls}">${esc(code.slice(a, b))}</span>` : esc(code.slice(a, b));
    pos = b;
  });
  if (pos < code.length) out += esc(code.slice(pos));
  return out;
}

/** CodeMirror extension: Python highlighting with .syn-* classes (replaces syntaxHighlighting()). */
export const pythonHighlighting = ViewPlugin.fromClass(class {
  constructor(view) { this.decorations = this.build(view); }
  update(u) {
    if (u.docChanged || u.viewportChanged || syntaxTree(u.startState) !== syntaxTree(u.state)) {
      this.decorations = this.build(u.view);
    }
  }
  build(view) {
    const b = new RangeSetBuilder();
    const tree = syntaxTree(view.state);
    const cache = {};
    for (const { from, to } of view.visibleRanges) {
      walk(tree, from, to, (a, c) => view.state.sliceDoc(a, c), (a, c, cls) => {
        if (!cls) return;
        (cache[cls] ||= Decoration.mark({ class: cls }));
        b.add(a, c, cache[cls]);
      });
    }
    return b.finish();
  }
}, { decorations: (v) => v.decorations });

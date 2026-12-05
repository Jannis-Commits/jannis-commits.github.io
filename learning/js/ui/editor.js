// CodeMirror 6 wrapper for PyQuest.
//
//   const ed = createEditor(parentEl, { doc, readOnly, onChange, fontSize });
//   ed.getValue() / ed.setValue(s) / ed.insertText(s) / ed.indent() / ed.focus() / ed.destroy() / ed.view
//   (extras) ed.dedent(), ed.setFontSize(px), ed.setReadOnly(bool)
//   ed.setErrorLine(line | null)  red-tinted line + warning marker in the gutter (1-based). Cleared by the next
//                                 document change, by setValue() and by setErrorLine(null).
//   ed.revealLine(line)           scroll to the line, put the caret there and focus the editor
//
// The theme is built purely from CSS custom properties (defined in css/tokens.css), each with a dark fallback.
import {
  EditorState, EditorSelection, EditorView, Compartment, Prec, keymap, lineNumbers, highlightActiveLine,
  highlightActiveLineGutter, drawSelection, highlightSpecialChars, history, historyKeymap,
  defaultKeymap, indentMore, indentLess, undo, redo, python, indentUnit, bracketMatching,
  indentOnInput, closeBrackets, closeBracketsKeymap, pythonHighlighting, SYN_FALLBACK,
  StateField, StateEffect, Decoration, gutter, GutterMarker,
} from "../../vendor/codemirror.js";

const INDENT = "    ";

const theme = EditorView.theme({
  "&": {
    color: "var(--code-fg, #e6edf7)",
    backgroundColor: "var(--code-bg, #0f1420)",
    height: "100%",
    fontSize: "15px",
  },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": {
    fontFamily: "var(--code-font, ui-monospace, 'SF Mono', 'Cascadia Code', Menlo, Consolas, monospace)",
    lineHeight: "1.55",
    overflow: "auto",
    WebkitOverflowScrolling: "touch",
  },
  ".cm-content": { caretColor: "var(--code-cursor, #ffd479)", padding: "8px 0" },
  ".cm-line": { padding: "0 10px 0 6px" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--code-cursor, #ffd479)", borderLeftWidth: "2px" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, ::selection": {
    backgroundColor: "var(--code-selection, rgba(124, 196, 255, 0.28))",
  },
  ".cm-activeLine": { backgroundColor: "var(--code-active-line, rgba(255, 255, 255, 0.05))" },
  ".cm-gutters": {
    backgroundColor: "var(--code-gutter-bg, #0b101a)",
    color: "var(--code-gutter-fg, #5b6785)",
    border: "none",
    borderRight: "1px solid rgba(255, 255, 255, 0.06)",
  },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 10px 0 12px", minWidth: "2.2em" },
  ".cm-activeLineGutter": {
    backgroundColor: "var(--code-active-line, rgba(255, 255, 255, 0.05))",
    color: "var(--code-fg, #e6edf7)",
  },
  "&.cm-focused .cm-matchingBracket": {
    backgroundColor: "rgba(255, 212, 121, 0.22)",
    outline: "1px solid rgba(255, 212, 121, 0.55)",
  },
  "&.cm-focused .cm-nonmatchingBracket": { backgroundColor: "rgba(255, 107, 107, 0.25)" },
  ".cm-specialChar": { color: "var(--syn-operator, #c0a7ff)" },
  ".cm-placeholder": { color: "var(--code-gutter-fg, #5b6785)" },
  ".cm-errorLine": {
    backgroundColor: "rgba(255, 93, 125, 0.16)",
    boxShadow: "inset 3px 0 0 var(--crimson, #ff5d7d)",
  },
  ".cm-errorGutter": { width: "1.5em" },
  ".cm-errorGutter .cm-gutterElement": { display: "flex", alignItems: "center", justifyContent: "center", padding: "0" },
  ".cm-errorMarker": { color: "var(--crimson, #ff5d7d)", fontSize: "1em", lineHeight: "1" },
}, { dark: true });

// Error-line highlight: a StateField holds the line (1-based) and its decoration; any document change clears it.
class ErrorMarker extends GutterMarker {
  toDOM() {
    const el = document.createElement("span");
    el.className = "cm-errorMarker";
    el.textContent = "\u26A0";
    el.setAttribute("aria-label", "Error on this line");
    return el;
  }
}
const errorMarker = new ErrorMarker();
const errorLineDeco = Decoration.line({ class: "cm-errorLine" });
const setErrorEffect = StateEffect.define();
const errorField = StateField.define({
  create: () => ({ from: null, deco: Decoration.none }),
  update(value, tr) {
    for (const e of tr.effects) {
      if (!e.is(setErrorEffect)) continue;
      const n = e.value;
      if (!Number.isInteger(n) || n < 1) return { from: null, deco: Decoration.none };
      const from = tr.state.doc.line(Math.min(n, tr.state.doc.lines)).from;
      return { from, deco: Decoration.set([errorLineDeco.range(from)]) };
    }
    if (tr.docChanged && value.from !== null) return { from: null, deco: Decoration.none };
    return value;
  },
  provide: (f) => EditorView.decorations.from(f, (v) => v.deco),
});
const errorGutter = gutter({
  class: "cm-errorGutter",
  lineMarker(view, line) { return view.state.field(errorField).from === line.from ? errorMarker : null; },
  lineMarkerChange(u) { return u.startState.field(errorField) !== u.state.field(errorField); },
  initialSpacer: () => errorMarker,
});

// Syntax colours: the .syn-* classes are produced by pythonHighlighting (vendor bundle).
const synRules = {};
for (const [name, fallback] of Object.entries(SYN_FALLBACK)) {
  synRules[`.syn-${name}`] = { color: `var(--syn-${name}, ${fallback})` };
}
synRules[".syn-comment"].fontStyle = "italic";
const syntaxTheme = EditorView.baseTheme(synRules);

/** Insert spaces up to the next indent stop, or indent the selected lines. */
function tabCommand(view) {
  const { state } = view;
  if (state.selection.ranges.some((r) => !r.empty)) return indentMore(view);
  view.dispatch(state.changeByRange((range) => {
    const line = state.doc.lineAt(range.head);
    const col = range.head - line.from;
    const text = INDENT.slice(0, INDENT.length - (col % INDENT.length));
    return {
      changes: { from: range.head, insert: text },
      range: EditorSelection.cursor(range.head + text.length),
    };
  }), { scrollIntoView: true, userEvent: "input" });
  return true;
}

export function createEditor(parentEl, { doc = "", readOnly = false, onChange = null, fontSize = null } = {}) {
  const readOnlyConf = new Compartment();
  let escapeArmed = false; // Esc then Tab = move focus out of the editor (keyboard-trap escape hatch)

  const tabKeys = [
    { key: "Escape", run: () => { escapeArmed = true; return false; } },
    { key: "Tab", run: (v) => { if (escapeArmed) { escapeArmed = false; return false; } return tabCommand(v); }, shift: (v) => {
      if (escapeArmed) { escapeArmed = false; return false; }
      return indentLess(v);
    } },
  ];

  const extensions = [
    errorField,
    errorGutter,
    lineNumbers(),
    highlightActiveLineGutter(),
    highlightSpecialChars(),
    history(),
    drawSelection(),
    indentUnit.of(INDENT),
    EditorState.tabSize.of(4),
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    python(),
    pythonHighlighting,
    highlightActiveLine(),
    Prec.high(keymap.of(tabKeys)),
    // Ctrl/Cmd+Enter is "Run" (handled by the lesson / playground on the surrounding element). Without this the default
    // keymap would also insert a blank line (insertBlankLine) before every run.
    Prec.high(keymap.of([{ key: "Mod-Enter", run: () => true }])),
    keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap]),
    theme,
    syntaxTheme,
    // iPad / mobile: no autocorrect, autocapitalize, spellcheck or predictive text in the code area
    EditorView.contentAttributes.of({
      autocorrect: "off",
      autocapitalize: "off",
      autocomplete: "off",
      spellcheck: "false",
      "data-gramm": "false",
      "data-gramm_editor": "false",
      "data-enable-grammarly": "false",
      "aria-label": "Python code editor",
    }),
    EditorView.domEventHandlers({
      keydown(e) { if (e.key !== "Escape" && e.key !== "Tab") escapeArmed = false; return false; },
      blur() { escapeArmed = false; return false; },
    }),
    readOnlyConf.of([EditorState.readOnly.of(!!readOnly), EditorView.editable.of(!readOnly)]),
    EditorView.updateListener.of((u) => {
      if (u.docChanged && typeof onChange === "function") onChange(u.state.doc.toString());
    }),
  ];

  const view = new EditorView({
    parent: parentEl,
    state: EditorState.create({ doc: String(doc ?? ""), extensions }),
  });
  if (fontSize) view.dom.style.fontSize = `${fontSize}px`;

  return {
    view,
    getValue() { return view.state.doc.toString(); },
    setErrorLine(line) {
      view.dispatch({ effects: setErrorEffect.of(line == null ? null : Math.floor(Number(line))) });
    },
    revealLine(line) {
      const n = Math.min(Math.max(1, Math.floor(Number(line)) || 1), view.state.doc.lines);
      const pos = view.state.doc.line(n).from;
      view.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: "center" }) });
      view.focus();
    },
    setValue(s) {
      view.dispatch({ effects: setErrorEffect.of(null), changes: { from: 0, to: view.state.doc.length, insert: String(s ?? "") }, selection: { anchor: 0 } });
    },
    insertText(s) {
      // used by the on-screen code keys; honours selection, keeps the keyboard up
      s = String(s);
      view.dispatch(view.state.changeByRange((range) => ({
        changes: { from: range.from, to: range.to, insert: s },
        range: EditorSelection.cursor(range.from + s.length),
      })), { scrollIntoView: true, userEvent: "input.type" });
    },
    indent() { tabCommand(view); },
    dedent() { indentLess(view); },
    undo() { undo(view); },
    redo() { redo(view); },
    focus() { view.focus(); },
    setFontSize(px) { view.dom.style.fontSize = `${px}px`; view.requestMeasure(); },
    setReadOnly(flag) {
      view.dispatch({ effects: readOnlyConf.reconfigure([EditorState.readOnly.of(!!flag), EditorView.editable.of(!flag)]) });
    },
    destroy() { view.destroy(); },
  };
}

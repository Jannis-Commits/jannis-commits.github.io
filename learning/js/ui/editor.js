// CodeMirror 6 wrapper for PyQuest.
//
//   const ed = createEditor(parentEl, { doc, readOnly, onChange, fontSize });
//   ed.getValue() / ed.setValue(s) / ed.insertText(s) / ed.indent() / ed.focus() / ed.destroy() / ed.view
//   (extras) ed.dedent(), ed.setFontSize(px), ed.setReadOnly(bool)
//
// The theme is built purely from CSS custom properties (defined in css/tokens.css), each with a dark fallback.
import {
  EditorState, EditorSelection, EditorView, Compartment, Prec, keymap, lineNumbers, highlightActiveLine,
  highlightActiveLineGutter, drawSelection, highlightSpecialChars, history, historyKeymap,
  defaultKeymap, indentMore, indentLess, undo, redo, python, indentUnit, bracketMatching,
  indentOnInput, closeBrackets, closeBracketsKeymap, pythonHighlighting, SYN_FALLBACK,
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
}, { dark: true });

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
    setValue(s) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: String(s ?? "") }, selection: { anchor: 0 } });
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

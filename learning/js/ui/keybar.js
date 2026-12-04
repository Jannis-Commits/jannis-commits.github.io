// Code-key toolbar for touch keyboards (iPad): Tab and the punctuation Python needs.
// Buttons never steal focus from the editor, so the on-screen keyboard stays open.

export const KEYS = [
  { label: 'Tab', title: 'Indent', action: 'indent', wide: true },
  { label: ':', text: ':' },
  { label: '(', text: '(' },
  { label: ')', text: ')' },
  { label: '[', text: '[' },
  { label: ']', text: ']' },
  { label: '{', text: '{' },
  { label: '}', text: '}' },
  { label: '"', text: '"' },
  { label: "'", text: "'" },
  { label: '=', text: '=' },
  { label: '_', text: '_' },
  { label: '#', text: '#' },
];

/**
 * createKeybar({ getEditor }) -> HTMLElement
 * getEditor() returns the current editor ({ insertText, indent, focus }) or null.
 */
export function createKeybar({ getEditor } = {}) {
  const bar = document.createElement('div');
  bar.className = 'keybar';
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', 'Code keys');

  for (const k of KEYS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'key' + (k.wide ? ' key-wide' : '');
    b.textContent = k.label;
    b.title = k.title || `Insert ${k.label}`;
    b.setAttribute('aria-label', k.action === 'indent' ? 'Tab (indent)' : `Insert ${k.label}`);
    // Keep focus in the editor: block the default focus shift (mouse/pen/touch). Do not cancel touchstart: that would suppress click.
    const keep = (e) => e.preventDefault();
    b.addEventListener('pointerdown', keep);
    b.addEventListener('mousedown', keep);
    b.addEventListener('click', () => {
      const ed = getEditor && getEditor();
      if (!ed) return;
      if (k.action === 'indent') ed.indent();
      else ed.insertText(k.text);
      if (ed.focus) ed.focus();
    });
    bar.append(b);
  }
  return bar;
}

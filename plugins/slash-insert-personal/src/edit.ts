import { isolateHistory } from "@codemirror/commands";
import { syntaxTree } from "@codemirror/language";
import { type ChangeSpec, type EditorState, type Text } from "@codemirror/state";
import { type EditorView } from "@codemirror/view";
import { editorInfoField, type TFile } from "obsidian";
import { cursorMark, fence } from "./catalog";

export interface Trigger {
  from: number;
  to: number;
  query: string;
}

export interface Anchor extends Trigger {
  view: EditorView;
  file: TFile;
  doc: Text;
}

export function triggerAtCursor(state: EditorState): Trigger | null {
  const { main, ranges } = state.selection;
  if (!main.empty || ranges.length !== 1) return null;
  const point = main.head;
  const line = state.doc.lineAt(point);
  const before = line.text.slice(0, point - line.from);
  const match = before.match(/(?:^|[\t \u3000])([/／])([^/／\r\n]{0,64})$/u);
  if (!match || /^\s/u.test(match[2])) return null;
  return { from: point - match[2].length - 1, to: point, query: match[2] };
}

export function acceptsSlash(state: EditorState, from: number): boolean {
  const point = state.doc.lineAt(from);
  const preceding = point.text.slice(0, from - point.from);
  if (unclosedInlineCode(preceding)) return false;

  const excludedSyntax = /code(?:-?block|-?fence|-?text)|(?:inline|formatting)-?code|frontmatter|yaml|math(?:-?block|-?inline)|html(?:-?block|-?tag)|comment|link(?:-?destination|-?href|-?url)/i;
  for (let node = syntaxTree(state).resolveInner(from + 1, -1); node; ) {
    if (excludedSyntax.test(node.name)) return false;
    if (!node.parent) break;
    node = node.parent;
  }

  // The Markdown syntax tree can lag behind input in a long note.
  let properties = /^\uFEFF?---[ \t]*$/.test(state.doc.line(1).text);
  let codeFence: string | null = null;
  let math = false;
  for (let number = properties ? 2 : 1; number <= point.number; number++) {
    const text = number === point.number ? preceding : state.doc.line(number).text;
    if (properties) {
      if (number === point.number) return false;
      if (/^(?:---|\.\.\.)[ \t]*$/.test(text)) properties = false;
      continue;
    }
    const delimiter = text.match(/^(?:[ \t]*>[ \t]*)*[ \t]{0,3}(`{3,}|~{3,})(.*)$/);
    if (delimiter) {
      if (number === point.number) return false;
      const [, candidate, tail] = delimiter;
      if (!codeFence) codeFence = candidate;
      else if (candidate.startsWith(codeFence) && !tail.trim()) codeFence = null;
    }
    if (!codeFence && /^\s*\$\$\s*$/.test(text)) math = !math;
  }
  return !properties && !codeFence && !math;
}

function unclosedInlineCode(text: string): boolean {
  let opening = 0;
  for (const part of text.matchAll(/(?<!\\)`+/g)) {
    const length = part[0].length;
    if (!opening) opening = length;
    else if (opening === length) opening = 0;
  }
  return Boolean(opening);
}

export function anchorAt(view: EditorView, trigger: Trigger): Anchor | null {
  const file = view.state.field(editorInfoField, false)?.file;
  return file && file.extension === "md" ? { ...trigger, view, file, doc: view.state.doc } : null;
}

export function sameEditor(anchor: Anchor): boolean {
  const { view, doc, file } = anchor;
  return view.dom.isConnected && view.state.doc === doc && view.state.field(editorInfoField, false)?.file === file;
}

function commit(anchor: Anchor, changes: ChangeSpec, from: number, to = from) {
  anchor.view.dispatch({
    changes,
    selection: { anchor: from, head: to },
    annotations: isolateHistory.of("full"),
    userEvent: "input.slash-insert",
    scrollIntoView: true
  });
  anchor.view.focus();
}

export function insertTemplate(anchor: Anchor, markdown: string, block: boolean): boolean {
  if (!sameEditor(anchor)) return false;
  let { from, to } = anchor;
  const { doc } = anchor;
  let prefix = "";
  let suffix = "";
  if (block) {
    const line = doc.lineAt(from);
    const before = doc.sliceString(line.from, from);
    const after = doc.sliceString(to, line.to);
    if (before.trim()) {
      prefix = "\n\n";
    } else {
      from = line.from;
      if (line.number > 1 && doc.line(line.number - 1).text.trim()) prefix = "\n";
    }
    if (after.trim()) {
      suffix = "\n\n";
    } else {
      to = line.to;
      if (line.number === doc.lines || doc.line(line.number + 1).text.trim()) suffix = "\n";
    }
  }

  const first = markdown.indexOf(cursorMark);
  const second = first >= 0 ? markdown.indexOf(cursorMark, first + 1) : -1;
  const insert = prefix + markdown.replaceAll(cursorMark, "") + suffix;
  const start = from + (first < 0 ? insert.length : prefix.length + first);
  const end = second < 0 ? start : from + prefix.length + second - cursorMark.length;
  commit(anchor, { from, to, insert }, start, end);
  return true;
}

export function tableMarkdown(columns: number, rows: number, format: "markdown" | "dreamtable" = "markdown"): string {
  const headings = Array.from({ length: columns }, (_, index) => "列 " + (index + 1));
  if (format === "dreamtable") {
    const emptyRow = "  - " + JSON.stringify(Array(columns).fill(""));
    // Leave the cursor below the fence so Live Preview renders the table.
    return [
      fence + "dreamtable", "version: 1", "rows:", "  - " + JSON.stringify(headings),
      ...Array(rows - 1).fill(emptyRow), "header: 1", fence, cursorMark
    ].join("\n");
  }

  if (rows === 1) headings[0] = cursorMark + headings[0] + cursorMark;
  const row = (cells: string[]) => "| " + cells.join(" | ") + " |";
  const lines = [row(headings), row(Array(columns).fill("---"))];
  if (rows > 1) lines.push(row([cursorMark, ...Array(columns - 1).fill("")]));
  for (let current = 2; current < rows; current++) lines.push(row(Array(columns).fill("")));
  return lines.join("\n");
}

export function codeMarkdown(language: string): string {
  return fence + language + "\n" + cursorMark + "\n" + fence;
}

export function insertFootnote(anchor: Anchor): boolean {
  if (!sameEditor(anchor)) return false;
  const { doc, from, to } = anchor;
  const text = doc.toString();
  const ids = new Set(Array.from(text.matchAll(/\[\^([^\]\n]+)\]/g), match => match[1]));
  let number = 1;
  while (ids.has(String(number))) number++;
  const ref = "[^" + number + "]";
  const footer = (text.endsWith("\n\n") ? "" : text.endsWith("\n") ? "\n" : "\n\n") + ref + ": ";
  if (to === doc.length) {
    const insert = ref + footer;
    commit(anchor, { from, to, insert }, from + insert.length);
  } else {
    const cursor = doc.length + ref.length - (to - from) + footer.length;
    commit(anchor, [{ from, to, insert: ref }, { from: doc.length, insert: footer }], cursor);
  }
  return true;
}

export function removeTrigger(anchor: Anchor): boolean {
  if (!sameEditor(anchor)) return false;
  commit(anchor, { from: anchor.from, to: anchor.to, insert: "" }, anchor.from);
  return true;
}

export function insertProperties(anchor: Anchor, existing: boolean, contentStart: number): boolean {
  if (!sameEditor(anchor)) return false;
  const { from, to } = anchor;
  if (existing) {
    const position = contentStart >= to ? contentStart - (to - from) : Math.min(contentStart, from);
    commit(anchor, { from, to, insert: "" }, position);
    return true;
  }
  const head = "---\n";
  const name = "属性";
  const yaml = head + name + ": \n---\n\n";
  const changes = from === 0
    ? { from, to, insert: yaml }
    : [{ from: 0, insert: yaml }, { from, to, insert: "" }];
  commit(anchor, changes, head.length, head.length + name.length);
  return true;
}

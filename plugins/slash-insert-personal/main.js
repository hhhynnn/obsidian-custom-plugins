// Built from src/main.ts with npm run build.
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => SlashInsertPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian4 = require("obsidian");

// src/catalog.ts
var cursorMark = "";
var fence = String.fromCharCode(96).repeat(3);
var tick = fence[0];
var mark = cursorMark;
var maximumTableSize = 99;
function template(markdown, block = false) {
  return { type: "template", markdown, block };
}
function item(id, label, detail, icon, tone, action, aliases = []) {
  return { id, label, detail, icon, tone, action, aliases };
}
function file(id, label, detail, family, mode, aliases = []) {
  return item(id, label, detail, "link", "teal", { type: "file", family, mode }, aliases);
}
var code = (language, body) => fence + language + "\n" + body + "\n" + fence;
var calloutTypes = [
  ["note", "笔记", "pencil", "blue", []],
  ["abstract", "摘要", "clipboard-list", "teal", ["summary", "tldr"]],
  ["info", "信息", "info", "blue", []],
  ["todo", "待办提示", "circle-check", "blue", []],
  ["tip", "建议", "flame", "teal", ["hint", "important", "提示"]],
  ["success", "成功", "check", "green", ["check", "done"]],
  ["question", "问题", "help-circle", "amber", ["help", "faq", "疑问"]],
  ["warning", "警告", "triangle-alert", "amber", ["caution", "attention", "注意"]],
  ["failure", "失败", "x", "red", ["fail", "missing"]],
  ["danger", "危险", "zap", "red", ["error", "错误"]],
  ["bug", "缺陷", "bug", "red", ["问题追踪"]],
  ["example", "示例", "list", "violet", ["例子"]],
  ["quote", "引用提示", "quote", "gray", ["cite"]]
];
function columns(count) {
  const sections = Array.from({ length: count }, (_, index) => "> > [!column] 第 " + (index + 1) + " 栏\n> > " + (index === 0 ? mark : ""));
  return template("> [!columns]\n" + sections.join("\n>\n"), true);
}
var catalog = [
  { id: "table", label: "表格", detail: "选择几列 × 几行", icon: "table-2", tone: "teal", aliases: ["table", "bg", "行列"] },
  {
    id: "diagram",
    label: "UML 时序图",
    detail: "新建或嵌入 draw.io 时序图",
    icon: "arrow-left-right",
    tone: "violet",
    aliases: ["uml", "drawio", "draw.io", "sequence", "时序"],
    items: [
      item("new-diagram", "新建时序图", "创建可编辑的 draw.io 文件", "file-plus", "violet", { type: "diagram" }, ["创建", "drawio"]),
      file("existing-diagram", "嵌入已有时序图", "选择 .drawio、.drawio.svg 或 .drawio.png", "diagram", "embed", ["drawio", "已有图"])
    ]
  },
  {
    id: "callout",
    label: "高亮块",
    detail: "13 种原生提示框样式",
    icon: "message-square",
    tone: "amber",
    aliases: ["callout", "glk", "提示框", "提示块"],
    items: calloutTypes.map(([id, label, icon, tone, aliases]) => item(
      "callout-" + id,
      label,
      "[!" + id + "]",
      icon,
      tone,
      template("> [!" + id + "]\n> " + mark, true),
      [id, ...aliases]
    ))
  },
  {
    id: "fold",
    label: "折叠块",
    detail: "默认收起或默认展开",
    icon: "list-collapse",
    tone: "violet",
    aliases: ["fold", "collapse", "zdk", "可折叠"],
    items: [
      item(
        "fold-closed",
        "默认收起",
        "[!note]-",
        "chevron-right",
        "violet",
        template("> [!note]- " + mark + "标题" + mark + "\n> ", true),
        ["折叠", "收起", "closed"]
      ),
      item(
        "fold-open",
        "默认展开",
        "[!note]+",
        "chevron-down",
        "violet",
        template("> [!note]+ " + mark + "标题" + mark + "\n> ", true),
        ["展开", "open"]
      )
    ]
  },
  { id: "code", label: "代码块", detail: "三反引号与语言标记", icon: "code-xml", tone: "blue", aliases: ["code", "fence", "代码"] },
  {
    id: "math",
    label: "公式与图表",
    detail: "行内公式、独立公式、Mermaid",
    icon: "sigma",
    tone: "rose",
    aliases: ["math", "图表", "数学", "公式"],
    items: [
      item("inline-math", "行内公式", "$ … $", "sigma", "rose", template("$" + mark + "$"), ["latex", "katex", "行内"]),
      item("display-math", "独立公式", "$$ … $$", "sigma", "rose", template("$$\n" + mark + "\n$$", true), ["latex", "katex", "块公式"]),
      item(
        "mermaid",
        "Mermaid 图表",
        "流程图模板",
        "workflow",
        "violet",
        template(code("mermaid", "flowchart LR\n  A[" + mark + "开始" + mark + "] --> B[处理]"), true),
        ["mermaid", "流程图"]
      )
    ]
  },
  {
    id: "links",
    label: "链接与嵌入",
    detail: "笔记、图片、音视频、PDF、附件",
    icon: "link",
    tone: "teal",
    aliases: ["link", "embed", "媒体", "文档"],
    items: [
      file("wiki", "内部链接", "[[笔记]]", "note", "link", ["wiki", "wikilink"]),
      file("heading-link", "标题链接", "[[笔记#标题]]", "note", "heading", ["heading link"]),
      file("block-link", "块链接", "[[笔记#^块ID]]", "note", "block", ["block link", "块引用"]),
      item(
        "url",
        "外部链接",
        "[文字](地址)",
        "external-link",
        "teal",
        template("[链接文字](" + mark + "https://" + mark + ")"),
        ["url", "外链", "邮件链接"]
      ),
      file("note-embed", "嵌入笔记", "![[笔记]]", "note", "embed", ["embed", "笔记"]),
      file("heading-embed", "嵌入章节", "![[笔记#标题]]", "note", "embed-heading", ["笔记片段", "embed heading"]),
      file("block-embed", "嵌入块", "![[笔记#^块ID]]", "note", "embed-block", ["笔记片段", "embed block"]),
      file("image", "图片", "嵌入仓库图片", "image", "embed", ["image", "插图"]),
      item(
        "external-image",
        "外链图片",
        "![描述](地址)",
        "image",
        "teal",
        template("![图片描述](" + mark + "https://" + mark + ")", true),
        ["image url", "外部图片"]
      ),
      file("media", "音频或视频", "![[媒体文件]]", "media", "embed", ["audio", "video", "音视频", "视频", "音频"]),
      file("pdf", "PDF", "嵌入 PDF 文件", "pdf", "embed", ["pdf"]),
      file("pdf-page", "PDF 指定页", "![[文件.pdf#page=页码]]", "pdf", "pdf-page", ["pdf", "页码"]),
      file("attachment", "附件链接", "[[本地文件]]", "attachment", "link", ["attachment", "文件"]),
      file("canvas-base", "Canvas 或 Base", "嵌入画布或多维表格", "canvas", "embed", ["canvas", "bases", "画布", "多维表格"]),
      item(
        "web-embed",
        "嵌入网页",
        "<iframe>",
        "globe",
        "teal",
        template('<iframe src="' + mark + "https://" + mark + '" title="参考网页"></iframe>', true),
        ["iframe", "网页", "网站"]
      ),
      item(
        "query-embed",
        "嵌入搜索结果",
        fence + "query",
        "search",
        "teal",
        template(code("query", mark), true),
        ["query", "嵌入搜索", "查询"]
      )
    ]
  },
  {
    id: "format",
    label: "文本样式",
    detail: "粗斜体、删除线、高亮、行内代码",
    icon: "type",
    tone: "blue",
    aliases: ["style", "format", "格式", "文本"],
    items: [
      item("bold", "粗体", "**文字**", "bold", "blue", template("**" + mark + "**"), ["bold", "加粗"]),
      item("italic", "斜体", "*文字*", "italic", "blue", template("*" + mark + "*"), ["italic"]),
      item("both", "粗斜体", "***文字***", "italic", "blue", template("***" + mark + "***"), ["bold italic"]),
      item("strike", "删除线", "~~文字~~", "strikethrough", "blue", template("~~" + mark + "~~"), ["strike"]),
      item("highlight", "行内高亮", "==文字==", "highlighter", "amber", template("==" + mark + "=="), ["highlight", "标黄"]),
      item("inline-code", "行内代码", tick + "代码" + tick, "code", "blue", template(tick + mark + tick), ["inline code"]),
      item("underline", "下划线", "<u>文字</u>", "underline", "blue", template("<u>" + mark + "</u>"), ["underline"]),
      item("sup", "上标", "<sup>上标</sup>", "superscript", "blue", template("<sup>" + mark + "</sup>"), ["sup"]),
      item("sub", "下标", "<sub>下标</sub>", "subscript", "blue", template("<sub>" + mark + "</sub>"), ["sub"]),
      item("escape", "转义字符", "\\* \\[ \\|", "slash", "gray", template("\\" + mark), ["escape", "反斜杠"]),
      item("break", "强制换行", "行末两个空格", "corner-down-left", "gray", template("  \n" + mark), ["line break", "换行"])
    ]
  },
  {
    id: "annotation",
    label: "脚注与注释",
    detail: "脚注、隐藏注释、块 ID、标签",
    icon: "asterisk",
    tone: "amber",
    aliases: ["note", "footnote", "comment", "引用标记"],
    items: [
      item("footnote", "脚注", "[^1] + 文末脚注定义", "asterisk", "amber", { type: "footnote" }, ["footnote"]),
      item("inline-footnote", "行内脚注", "^[脚注内容]", "asterisk", "amber", template("^[" + mark + "]"), ["inline footnote"]),
      item("comment", "隐藏注释", "%% 注释 %%", "message-square", "amber", template("%%\n" + mark + "\n%%", true), ["comment", "块注释"]),
      item("inline-comment", "行内注释", "%% 注释 %%", "message-square", "amber", template("%% " + mark + " %%"), ["inline comment"]),
      item("block-id", "块 ID", "^块ID", "hash", "gray", template(" ^" + mark), ["block id", "锚点"]),
      item("tag", "标签", "#标签", "tag", "gray", template("#" + mark), ["tag", "主题标签"])
    ]
  },
  {
    id: "layout",
    label: "布局与属性",
    detail: "分割线、分栏、YAML 属性",
    icon: "layout-panel-top",
    tone: "gray",
    aliases: ["layout", "properties", "frontmatter", "yaml", "分隔线"],
    items: [
      item("separator", "分割线", "---", "minus", "gray", template("---", true), ["divider", "rule", "fgx", "分隔线"]),
      item("columns-2", "两栏", "分栏布局", "columns-2", "gray", columns(2), ["分栏", "columns", "2列"]),
      item("columns-3", "三栏", "分栏布局", "columns-3", "gray", columns(3), ["分栏", "columns", "3列"]),
      item("properties", "笔记属性", "YAML · 笔记顶部", "list", "gray", { type: "properties" }, ["yaml", "frontmatter", "properties"])
    ]
  }
];
var standardLanguages = [
  ["", "纯文本"],
  ["java", "Java"],
  ["python", "Python"],
  ["javascript", "JavaScript"],
  ["typescript", "TypeScript"],
  ["sql", "SQL"],
  ["bash", "Bash"],
  ["json", "JSON"],
  ["yaml", "YAML"],
  ["xml", "XML"],
  ["html", "HTML"],
  ["css", "CSS"],
  ["rust", "Rust"],
  ["go", "Go"],
  ["markdown", "Markdown"]
];
var items = new Map(catalog.flatMap((group) => (group.items || []).map((entry) => [entry.id, entry])));
function getItem(id) {
  return items.get(id);
}
var validLanguage = (value) => /^[A-Za-z0-9_+.#-]{0,28}$/.test(value);
var validSize = (value) => typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= maximumTableSize;
function parseChoice(value) {
  if (!value || typeof value !== "object") return null;
  const saved = value;
  if (saved.kind === "table" && validSize(saved.columns) && validSize(saved.rows)) {
    return { kind: "table", columns: saved.columns, rows: saved.rows };
  }
  if (saved.kind === "code" && typeof saved.language === "string" && validLanguage(saved.language)) {
    return { kind: "code", language: saved.language.toLowerCase() };
  }
  if (saved.kind === "item" && typeof saved.id === "string") {
    const entry = getItem(saved.id);
    if (!entry) return null;
    const choice = { kind: "item", id: saved.id };
    if (entry.action.type === "file" && typeof saved.path === "string") {
      choice.path = saved.path;
      if (typeof saved.subpath === "string" && saved.subpath.startsWith("#")) choice.subpath = saved.subpath;
    }
    return choice;
  }
  return null;
}
function choiceLabel(choice) {
  if (choice.kind === "table") return "表格 " + choice.columns + "×" + choice.rows;
  if (choice.kind === "code") {
    if (!choice.language) return "代码块";
    const name = standardLanguages.find(([id]) => id === choice.language)?.[1] || choice.language;
    return "代码块 · " + name;
  }
  const title = getItem(choice.id)?.label || choice.id;
  if (choice.id.startsWith("callout-")) return "高亮 · " + title;
  if (choice.id.startsWith("fold-")) return "折叠 · " + title.replace("默认", "");
  return title;
}
var normalize = (value) => value.toLowerCase().normalize("NFKC").replace(/\s+/g, "");
function match(term, words) {
  const normalized = words.map(normalize);
  if (normalized.includes(term)) return 0;
  if (normalized.some((word) => word.startsWith(term))) return 1;
  return normalized.some((word) => word.includes(term)) ? 2 : Infinity;
}
function searchCatalog(query) {
  const term = normalize(query);
  if (!term) return catalog.map((group) => ({ group }));
  const results = [];
  for (const group of catalog) {
    results.push({ result: { group }, rank: match(term, [group.id, group.label, ...group.aliases]) });
    for (const entry of group.items || []) {
      results.push({
        result: { group, item: entry, choice: { kind: "item", id: entry.id } },
        rank: match(term, [entry.label, entry.id, ...entry.aliases])
      });
    }
  }
  const codeGroup = catalog.find((group) => group.id === "code");
  for (const [language, label] of standardLanguages) {
    results.push({ result: { group: codeGroup, choice: { kind: "code", language } }, rank: match(term, [language, label]) });
  }
  return results.filter((hit) => Number.isFinite(hit.rank)).sort((first, second) => first.rank - second.rank).map((hit) => hit.result);
}
function tableChoice(query) {
  const dimension = query.trim().match(/^(?:表格|table)?\s*(\d{1,2})\s*[×x*]\s*(\d{1,2})$/i);
  if (!dimension) return null;
  const columns2 = Number(dimension[1]);
  const rows = Number(dimension[2]);
  return validSize(columns2) && validSize(rows) ? { kind: "table", columns: columns2, rows } : null;
}

// src/edit.ts
var import_commands = require("@codemirror/commands");
var import_language = require("@codemirror/language");
var import_obsidian = require("obsidian");
function triggerAtCursor(state) {
  const { main, ranges } = state.selection;
  if (!main.empty || ranges.length !== 1) return null;
  const point = main.head;
  const line = state.doc.lineAt(point);
  const before = line.text.slice(0, point - line.from);
  const match2 = before.match(/(?:^|[\t \u3000])([/／])([^/／\r\n]{0,64})$/u);
  if (!match2 || /^\s/u.test(match2[2])) return null;
  return { from: point - match2[2].length - 1, to: point, query: match2[2] };
}
function acceptsSlash(state, from) {
  const point = state.doc.lineAt(from);
  const preceding = point.text.slice(0, from - point.from);
  if (unclosedInlineCode(preceding)) return false;
  const excludedSyntax = /code(?:-?block|-?fence|-?text)|(?:inline|formatting)-?code|frontmatter|yaml|math(?:-?block|-?inline)|html(?:-?block|-?tag)|comment|link(?:-?destination|-?href|-?url)/i;
  for (let node = (0, import_language.syntaxTree)(state).resolveInner(from + 1, -1); node; ) {
    if (excludedSyntax.test(node.name)) return false;
    if (!node.parent) break;
    node = node.parent;
  }
  let properties = /^\uFEFF?---[ \t]*$/.test(state.doc.line(1).text);
  let codeFence = null;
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
function unclosedInlineCode(text) {
  let opening = 0;
  for (const part of text.matchAll(/(?<!\\)`+/g)) {
    const length = part[0].length;
    if (!opening) opening = length;
    else if (opening === length) opening = 0;
  }
  return Boolean(opening);
}
function anchorAt(view, trigger) {
  const file2 = view.state.field(import_obsidian.editorInfoField, false)?.file;
  return file2 && file2.extension === "md" ? { ...trigger, view, file: file2, doc: view.state.doc } : null;
}
function sameEditor(anchor) {
  const { view, doc, file: file2 } = anchor;
  return view.dom.isConnected && view.state.doc === doc && view.state.field(import_obsidian.editorInfoField, false)?.file === file2;
}
function commit(anchor, changes, from, to = from) {
  anchor.view.dispatch({
    changes,
    selection: { anchor: from, head: to },
    annotations: import_commands.isolateHistory.of("full"),
    userEvent: "input.slash-insert",
    scrollIntoView: true
  });
  anchor.view.focus();
}
function insertTemplate(anchor, markdown, block) {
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
function tableMarkdown(columns2, rows, format = "markdown") {
  const headings = Array.from({ length: columns2 }, (_, index) => "列 " + (index + 1));
  if (format === "dreamtable") {
    const emptyRow = "  - " + JSON.stringify(Array(columns2).fill(""));
    return [
      fence + "dreamtable",
      "version: 1",
      "rows:",
      "  - " + JSON.stringify(headings),
      ...Array(rows - 1).fill(emptyRow),
      "header: 1",
      fence,
      cursorMark
    ].join("\n");
  }
  if (rows === 1) headings[0] = cursorMark + headings[0] + cursorMark;
  const row = (cells) => "| " + cells.join(" | ") + " |";
  const lines = [row(headings), row(Array(columns2).fill("---"))];
  if (rows > 1) lines.push(row([cursorMark, ...Array(columns2 - 1).fill("")]));
  for (let current = 2; current < rows; current++) lines.push(row(Array(columns2).fill("")));
  return lines.join("\n");
}
function codeMarkdown(language) {
  return fence + language + "\n" + cursorMark + "\n" + fence;
}
function insertFootnote(anchor) {
  if (!sameEditor(anchor)) return false;
  const { doc, from, to } = anchor;
  const text = doc.toString();
  const ids = new Set(Array.from(text.matchAll(/\[\^([^\]\n]+)\]/g), (match2) => match2[1]));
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
function removeTrigger(anchor) {
  if (!sameEditor(anchor)) return false;
  commit(anchor, { from: anchor.from, to: anchor.to, insert: "" }, anchor.from);
  return true;
}
function insertProperties(anchor, existing, contentStart) {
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
  const changes = from === 0 ? { from, to, insert: yaml } : [{ from: 0, insert: yaml }, { from, to, insert: "" }];
  commit(anchor, changes, head.length, head.length + name.length);
  return true;
}

// src/files.ts
var import_obsidian2 = require("obsidian");

// src/sequence.drawio.svg
var sequence_drawio_default = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Do not edit this file with editors other than draw.io -->\n<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">\n<svg xmlns="http://www.w3.org/2000/svg" style="background: transparent; background-color: transparent; color-scheme: light dark;" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" width="602px" height="387px" viewBox="0 0 602 387" id="ge-svg-ITlU1Y_x8_yCSmX3djiL" content="&lt;mxfile host=&quot;Electron&quot;&gt;&#10;  &lt;diagram id=&quot;sequence&quot; name=&quot;UML 时序图&quot;&gt;&#10;    &lt;mxGraphModel grid=&quot;0&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;0&quot; page=&quot;0&quot; pageScale=&quot;1&quot; pageWidth=&quot;720&quot; pageHeight=&quot;500&quot; math=&quot;0&quot; shadow=&quot;0&quot; adaptiveColors=&quot;auto&quot;&gt;&#10;      &lt;root&gt;&#10;        &lt;mxCell id=&quot;0&quot; /&gt;&#10;        &lt;mxCell id=&quot;1&quot; parent=&quot;0&quot; /&gt;&#10;        &lt;mxCell id=&quot;caller&quot; parent=&quot;1&quot; style=&quot;rounded=1;arcSize=16;whiteSpace=wrap;html=1;fillColor=#f1eafe;strokeColor=#a796ca;fontColor=#39295e;fontStyle=1;fontSize=15;&quot; value=&quot;调用方&quot; vertex=&quot;1&quot;&gt;&#10;          &lt;mxGeometry height=&quot;44&quot; width=&quot;150&quot; x=&quot;40&quot; y=&quot;20&quot; as=&quot;geometry&quot; /&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;app&quot; parent=&quot;1&quot; style=&quot;rounded=1;arcSize=16;whiteSpace=wrap;html=1;fillColor=#ebf2ff;strokeColor=#9aaed2;fontColor=#243e63;fontStyle=1;fontSize=15;&quot; value=&quot;应用服务&quot; vertex=&quot;1&quot;&gt;&#10;          &lt;mxGeometry height=&quot;44&quot; width=&quot;150&quot; x=&quot;244&quot; y=&quot;20&quot; as=&quot;geometry&quot; /&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;service&quot; parent=&quot;1&quot; style=&quot;rounded=1;arcSize=16;whiteSpace=wrap;html=1;fillColor=#e7f6f1;strokeColor=#8ab7a6;fontColor=#255445;fontStyle=1;fontSize=15;&quot; value=&quot;下游服务&quot; vertex=&quot;1&quot;&gt;&#10;          &lt;mxGeometry height=&quot;44&quot; width=&quot;150&quot; x=&quot;448&quot; y=&quot;20&quot; as=&quot;geometry&quot; /&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;caller-lifeline&quot; edge=&quot;1&quot; parent=&quot;1&quot; style=&quot;html=1;endArrow=none;dashed=1;strokeColor=#887e9a;&quot;&gt;&#10;          &lt;mxGeometry relative=&quot;1&quot; as=&quot;geometry&quot;&gt;&#10;            &lt;mxPoint x=&quot;115&quot; y=&quot;64&quot; as=&quot;sourcePoint&quot; /&gt;&#10;            &lt;mxPoint x=&quot;115&quot; y=&quot;362&quot; as=&quot;targetPoint&quot; /&gt;&#10;          &lt;/mxGeometry&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;app-lifeline&quot; edge=&quot;1&quot; parent=&quot;1&quot; style=&quot;html=1;endArrow=none;dashed=1;strokeColor=#887e9a;&quot;&gt;&#10;          &lt;mxGeometry relative=&quot;1&quot; as=&quot;geometry&quot;&gt;&#10;            &lt;mxPoint x=&quot;319&quot; y=&quot;64&quot; as=&quot;sourcePoint&quot; /&gt;&#10;            &lt;mxPoint x=&quot;319&quot; y=&quot;362&quot; as=&quot;targetPoint&quot; /&gt;&#10;          &lt;/mxGeometry&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;service-lifeline&quot; edge=&quot;1&quot; parent=&quot;1&quot; style=&quot;html=1;endArrow=none;dashed=1;strokeColor=#887e9a;&quot;&gt;&#10;          &lt;mxGeometry relative=&quot;1&quot; as=&quot;geometry&quot;&gt;&#10;            &lt;mxPoint x=&quot;523&quot; y=&quot;64&quot; as=&quot;sourcePoint&quot; /&gt;&#10;            &lt;mxPoint x=&quot;523&quot; y=&quot;362&quot; as=&quot;targetPoint&quot; /&gt;&#10;          &lt;/mxGeometry&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;caller-active&quot; parent=&quot;1&quot; style=&quot;html=1;fillColor=#f1eafe;strokeColor=#8d76b9;&quot; vertex=&quot;1&quot;&gt;&#10;          &lt;mxGeometry height=&quot;204&quot; width=&quot;12&quot; x=&quot;109&quot; y=&quot;123&quot; as=&quot;geometry&quot; /&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;app-active&quot; parent=&quot;1&quot; style=&quot;html=1;fillColor=#ebf2ff;strokeColor=#819cc8;&quot; vertex=&quot;1&quot;&gt;&#10;          &lt;mxGeometry height=&quot;204&quot; width=&quot;12&quot; x=&quot;313&quot; y=&quot;123&quot; as=&quot;geometry&quot; /&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;service-active&quot; parent=&quot;1&quot; style=&quot;html=1;fillColor=#e7f6f1;strokeColor=#7aa895;&quot; vertex=&quot;1&quot;&gt;&#10;          &lt;mxGeometry height=&quot;76&quot; width=&quot;12&quot; x=&quot;517&quot; y=&quot;189&quot; as=&quot;geometry&quot; /&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;request&quot; edge=&quot;1&quot; parent=&quot;1&quot; style=&quot;html=1;endArrow=block;endFill=1;strokeWidth=1.6;strokeColor=#53466d;fontColor=#302941;fontSize=14;&quot; value=&quot;发起请求&quot;&gt;&#10;          &lt;mxGeometry relative=&quot;1&quot; as=&quot;geometry&quot;&gt;&#10;            &lt;mxPoint y=&quot;-12&quot; as=&quot;offset&quot; /&gt;&#10;            &lt;mxPoint x=&quot;121&quot; y=&quot;129&quot; as=&quot;sourcePoint&quot; /&gt;&#10;            &lt;mxPoint x=&quot;313&quot; y=&quot;129&quot; as=&quot;targetPoint&quot; /&gt;&#10;          &lt;/mxGeometry&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;invoke&quot; edge=&quot;1&quot; parent=&quot;1&quot; style=&quot;html=1;endArrow=block;endFill=1;strokeWidth=1.6;strokeColor=#53466d;fontColor=#302941;fontSize=14;&quot; value=&quot;调用下游&quot;&gt;&#10;          &lt;mxGeometry relative=&quot;1&quot; as=&quot;geometry&quot;&gt;&#10;            &lt;mxPoint y=&quot;-12&quot; as=&quot;offset&quot; /&gt;&#10;            &lt;mxPoint x=&quot;325&quot; y=&quot;195&quot; as=&quot;sourcePoint&quot; /&gt;&#10;            &lt;mxPoint x=&quot;517&quot; y=&quot;195&quot; as=&quot;targetPoint&quot; /&gt;&#10;          &lt;/mxGeometry&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;return&quot; edge=&quot;1&quot; parent=&quot;1&quot; style=&quot;html=1;endArrow=open;endFill=0;dashed=1;strokeWidth=1.4;strokeColor=#6d5e83;fontColor=#302941;fontSize=14;&quot; value=&quot;返回结果&quot;&gt;&#10;          &lt;mxGeometry relative=&quot;1&quot; as=&quot;geometry&quot;&gt;&#10;            &lt;mxPoint y=&quot;-12&quot; as=&quot;offset&quot; /&gt;&#10;            &lt;mxPoint x=&quot;517&quot; y=&quot;259&quot; as=&quot;sourcePoint&quot; /&gt;&#10;            &lt;mxPoint x=&quot;325&quot; y=&quot;259&quot; as=&quot;targetPoint&quot; /&gt;&#10;          &lt;/mxGeometry&gt;&#10;        &lt;/mxCell&gt;&#10;        &lt;mxCell id=&quot;response&quot; edge=&quot;1&quot; parent=&quot;1&quot; style=&quot;html=1;endArrow=open;endFill=0;dashed=1;strokeWidth=1.4;strokeColor=#6d5e83;fontColor=#302941;fontSize=14;&quot; value=&quot;响应调用方&quot;&gt;&#10;          &lt;mxGeometry relative=&quot;1&quot; as=&quot;geometry&quot;&gt;&#10;            &lt;mxPoint y=&quot;-12&quot; as=&quot;offset&quot; /&gt;&#10;            &lt;mxPoint x=&quot;313&quot; y=&quot;321&quot; as=&quot;sourcePoint&quot; /&gt;&#10;            &lt;mxPoint x=&quot;121&quot; y=&quot;321&quot; as=&quot;targetPoint&quot; /&gt;&#10;          &lt;/mxGeometry&gt;&#10;        &lt;/mxCell&gt;&#10;      &lt;/root&gt;&#10;    &lt;/mxGraphModel&gt;&#10;  &lt;/diagram&gt;&#10;&lt;/mxfile&gt;&#10;"><style type="text/css">@supports (color: light-dark(#000, #fff)) { #ge-svg-ITlU1Y_x8_yCSmX3djiL { --ge-adaptive-bg: light-dark(#ffffff, var(--ge-dark-color, #121212)); } }</style><defs/><g><g data-cell-id="0"><g data-cell-id="1"><g data-cell-id="caller"><g transform="translate(0.5,0.5)"><rect x="14" y="14" width="150" height="44" rx="7.04" ry="7.04" fill="#f1eafe" stroke="#a796ca" pointer-events="all" style="fill: light-dark(rgb(241, 234, 254), rgb(37, 31, 48)); stroke: light-dark(rgb(167, 150, 202), rgb(110, 96, 141));"/></g><g><g><switch><foreignObject style="overflow: visible; text-align: left;" pointer-events="none" width="100%" height="100%" requiredFeatures="http://www.w3.org/TR/SVG11/feature#Extensibility"><div xmlns="http://www.w3.org/1999/xhtml" style="display: flex; align-items: unsafe center; justify-content: unsafe center; width: 148px; height: 1px; padding-top: 36px; margin-left: 15px;"><div style="box-sizing: border-box; font-size: 0; text-align: center; color: #39295e; "><div style="display: inline-block; font-size: 15px; font-family: Helvetica; color: light-dark(#39295e, #cbbdeb); line-height: 1.2; pointer-events: all; font-weight: bold; white-space: normal; word-wrap: normal; ">调用方</div></div></div></foreignObject><image x="15" y="27.5" width="148" height="21.75" xlink:href="data:image/png;base64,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"/></switch></g></g></g><g data-cell-id="app"><g transform="translate(0.5,0.5)"><rect x="218" y="14" width="150" height="44" rx="7.04" ry="7.04" fill="#ebf2ff" stroke="#9aaed2" pointer-events="all" style="fill: light-dark(rgb(235, 242, 255), rgb(24, 30, 41)); stroke: light-dark(rgb(154, 174, 210), rgb(74, 91, 122));"/></g><g><g><switch><foreignObject style="overflow: visible; text-align: left;" pointer-events="none" width="100%" height="100%" requiredFeatures="http://www.w3.org/TR/SVG11/feature#Extensibility"><div xmlns="http://www.w3.org/1999/xhtml" style="display: flex; align-items: unsafe center; justify-content: unsafe center; width: 148px; height: 1px; padding-top: 36px; margin-left: 219px;"><div style="box-sizing: border-box; font-size: 0; text-align: center; color: #243e63; "><div style="display: inline-block; font-size: 15px; font-family: Helvetica; color: light-dark(#243e63, #a7bddd); line-height: 1.2; pointer-events: all; font-weight: bold; white-space: normal; word-wrap: normal; ">应用服务</div></div></div></foreignObject><image x="219" y="27.5" width="148" height="21.75" xlink:href="data:image/png;base64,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"/></switch></g></g></g><g data-cell-id="service"><g transform="translate(0.5,0.5)"><rect x="422" y="14" width="150" height="44" rx="7.04" ry="7.04" fill="#e7f6f1" stroke="#8ab7a6" pointer-events="all" style="fill: light-dark(rgb(231, 246, 241), rgb(20, 32, 28)); stroke: light-dark(rgb(138, 183, 166), rgb(60, 98, 84));"/></g><g><g><switch><foreignObject style="overflow: visible; text-align: left;" pointer-events="none" width="100%" height="100%" requiredFeatures="http://www.w3.org/TR/SVG11/feature#Extensibility"><div xmlns="http://www.w3.org/1999/xhtml" style="display: flex; align-items: unsafe center; justify-content: unsafe center; width: 148px; height: 1px; padding-top: 36px; margin-left: 423px;"><div style="box-sizing: border-box; font-size: 0; text-align: center; color: #255445; "><div style="display: inline-block; font-size: 15px; font-family: Helvetica; color: light-dark(#255445, #90b8ab); line-height: 1.2; pointer-events: all; font-weight: bold; white-space: normal; word-wrap: normal; ">下游服务</div></div></div></foreignObject><image x="423" y="27.5" width="148" height="21.75" xlink:href="data:image/png;base64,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"/></switch></g></g></g><g data-cell-id="caller-lifeline"><g transform="translate(0.5,0.5)"><path d="M 89 58 L 89 356" fill="none" stroke="#887e9a" stroke-miterlimit="10" stroke-dasharray="3 3" pointer-events="stroke" style="stroke: light-dark(rgb(136, 126, 154), rgb(131, 122, 146));"/></g></g><g data-cell-id="app-lifeline"><g transform="translate(0.5,0.5)"><path d="M 293 58 L 293 356" fill="none" stroke="#887e9a" stroke-miterlimit="10" stroke-dasharray="3 3" pointer-events="stroke" style="stroke: light-dark(rgb(136, 126, 154), rgb(131, 122, 146));"/></g></g><g data-cell-id="service-lifeline"><g transform="translate(0.5,0.5)"><path d="M 497 58 L 497 356" fill="none" stroke="#887e9a" stroke-miterlimit="10" stroke-dasharray="3 3" pointer-events="stroke" style="stroke: light-dark(rgb(136, 126, 154), rgb(131, 122, 146));"/></g></g><g data-cell-id="caller-active"><g transform="translate(0.5,0.5)"><rect x="83" y="117" width="12" height="204" fill="#f1eafe" stroke="#8d76b9" pointer-events="all" style="fill: light-dark(rgb(241, 234, 254), rgb(37, 31, 48)); stroke: light-dark(rgb(141, 118, 185), rgb(139, 119, 177));"/></g></g><g data-cell-id="app-active"><g transform="translate(0.5,0.5)"><rect x="287" y="117" width="12" height="204" fill="#ebf2ff" stroke="#819cc8" pointer-events="all" style="fill: light-dark(rgb(235, 242, 255), rgb(24, 30, 41)); stroke: light-dark(rgb(129, 156, 200), rgb(84, 107, 145));"/></g></g><g data-cell-id="service-active"><g transform="translate(0.5,0.5)"><rect x="491" y="183" width="12" height="76" fill="#e7f6f1" stroke="#7aa895" pointer-events="all" style="fill: light-dark(rgb(231, 246, 241), rgb(20, 32, 28)); stroke: light-dark(rgb(122, 168, 149), rgb(73, 112, 96));"/></g></g><g data-cell-id="request"><g><path d="M 95 123 L 277.61 123" fill="none" stroke="#53466d" stroke-width="1.6" stroke-miterlimit="10" pointer-events="stroke" style="stroke: light-dark(rgb(83, 70, 109), rgb(178, 167, 201));"/><path d="M 285.21 123 L 277.61 126.8 L 277.61 119.2 Z" fill="#53466d" stroke="#53466d" stroke-width="1.6" stroke-miterlimit="10" pointer-events="all" style="fill: light-dark(rgb(83, 70, 109), rgb(178, 167, 201)); stroke: light-dark(rgb(83, 70, 109), rgb(178, 167, 201));"/></g><g><g><switch><foreignObject style="overflow: visible; text-align: left;" pointer-events="none" width="100%" height="100%" requiredFeatures="http://www.w3.org/TR/SVG11/feature#Extensibility"><div xmlns="http://www.w3.org/1999/xhtml" style="display: flex; align-items: unsafe center; justify-content: unsafe center; width: 1px; height: 1px; padding-top: 111px; margin-left: 191px;"><div style="box-sizing: border-box; font-size: 0; text-align: center; color: #302941; background-color: #ffffff; "><div style="display: inline-block; font-size: 14px; font-family: Helvetica; color: light-dark(#302941, #cac4d9); line-height: 1.2; pointer-events: all; background-color: var(--ge-adaptive-bg, #ffffff); white-space: nowrap; ">发起请求</div></div></div></foreignObject><image x="163" y="103" width="56" height="20.5" xlink:href="data:image/png;base64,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"/></switch></g></g></g><g data-cell-id="invoke"><g><path d="M 299 189 L 481.61 189" fill="none" stroke="#53466d" stroke-width="1.6" stroke-miterlimit="10" pointer-events="stroke" style="stroke: light-dark(rgb(83, 70, 109), rgb(178, 167, 201));"/><path d="M 489.21 189 L 481.61 192.8 L 481.61 185.2 Z" fill="#53466d" stroke="#53466d" stroke-width="1.6" stroke-miterlimit="10" pointer-events="all" style="fill: light-dark(rgb(83, 70, 109), rgb(178, 167, 201)); stroke: light-dark(rgb(83, 70, 109), rgb(178, 167, 201));"/></g><g><g><switch><foreignObject style="overflow: visible; text-align: left;" pointer-events="none" width="100%" height="100%" requiredFeatures="http://www.w3.org/TR/SVG11/feature#Extensibility"><div xmlns="http://www.w3.org/1999/xhtml" style="display: flex; align-items: unsafe center; justify-content: unsafe center; width: 1px; height: 1px; padding-top: 177px; margin-left: 395px;"><div style="box-sizing: border-box; font-size: 0; text-align: center; color: #302941; background-color: #ffffff; "><div style="display: inline-block; font-size: 14px; font-family: Helvetica; color: light-dark(#302941, #cac4d9); line-height: 1.2; pointer-events: all; background-color: var(--ge-adaptive-bg, #ffffff); white-space: nowrap; ">调用下游</div></div></div></foreignObject><image x="367" y="169" width="56" height="20.5" xlink:href="data:image/png;base64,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"/></switch></g></g></g><g data-cell-id="return"><g transform="translate(0.5,0.5)"><path d="M 491 253 L 302.13 253" fill="none" stroke="#6d5e83" stroke-width="1.4" stroke-miterlimit="10" stroke-dasharray="4.2 4.2" pointer-events="stroke" style="stroke: light-dark(rgb(109, 94, 131), rgb(159, 146, 178));"/><path d="M 307.97 249.3 L 300.57 253 L 307.97 256.7" fill="none" stroke="#6d5e83" stroke-width="1.4" stroke-miterlimit="10" pointer-events="all" style="stroke: light-dark(rgb(109, 94, 131), rgb(159, 146, 178));"/></g><g><g><switch><foreignObject style="overflow: visible; text-align: left;" pointer-events="none" width="100%" height="100%" requiredFeatures="http://www.w3.org/TR/SVG11/feature#Extensibility"><div xmlns="http://www.w3.org/1999/xhtml" style="display: flex; align-items: unsafe center; justify-content: unsafe center; width: 1px; height: 1px; padding-top: 241px; margin-left: 395px;"><div style="box-sizing: border-box; font-size: 0; text-align: center; color: #302941; background-color: #ffffff; "><div style="display: inline-block; font-size: 14px; font-family: Helvetica; color: light-dark(#302941, #cac4d9); line-height: 1.2; pointer-events: all; background-color: var(--ge-adaptive-bg, #ffffff); white-space: nowrap; ">返回结果</div></div></div></foreignObject><image x="367" y="233" width="56" height="20.5" xlink:href="data:image/png;base64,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"/></switch></g></g></g><g data-cell-id="response"><g transform="translate(0.5,0.5)"><path d="M 287 315 L 98.13 315" fill="none" stroke="#6d5e83" stroke-width="1.4" stroke-miterlimit="10" stroke-dasharray="4.2 4.2" pointer-events="stroke" style="stroke: light-dark(rgb(109, 94, 131), rgb(159, 146, 178));"/><path d="M 103.97 311.3 L 96.57 315 L 103.97 318.7" fill="none" stroke="#6d5e83" stroke-width="1.4" stroke-miterlimit="10" pointer-events="all" style="stroke: light-dark(rgb(109, 94, 131), rgb(159, 146, 178));"/></g><g><g><switch><foreignObject style="overflow: visible; text-align: left;" pointer-events="none" width="100%" height="100%" requiredFeatures="http://www.w3.org/TR/SVG11/feature#Extensibility"><div xmlns="http://www.w3.org/1999/xhtml" style="display: flex; align-items: unsafe center; justify-content: unsafe center; width: 1px; height: 1px; padding-top: 303px; margin-left: 191px;"><div style="box-sizing: border-box; font-size: 0; text-align: center; color: #302941; background-color: #ffffff; "><div style="display: inline-block; font-size: 14px; font-family: Helvetica; color: light-dark(#302941, #cac4d9); line-height: 1.2; pointer-events: all; background-color: var(--ge-adaptive-bg, #ffffff); white-space: nowrap; ">响应调用方</div></div></div></foreignObject><image x="156" y="295" width="70" height="20.5" xlink:href="data:image/png;base64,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"/></switch></g></g></g></g></g></g><switch><g requiredFeatures="http://www.w3.org/TR/SVG11/feature#Extensibility"/><a transform="translate(0,-5)" xlink:href="https://www.drawio.com/doc/faq/svg-export-text-problems" target="_blank"><text text-anchor="middle" font-size="10px" x="50%" y="100%">Text is not SVG - cannot display</text></a></switch></svg>';

// src/files.ts
var fileTypes = {
  note: ["md"],
  image: ["png", "jpg", "jpeg", "gif", "bmp", "svg", "webp", "avif"],
  media: ["mp3", "wav", "m4a", "ogg", "oga", "flac", "mp4", "webm", "mkv", "mov", "ogv"],
  pdf: ["pdf"],
  canvas: ["canvas", "base"]
};
function matchesFamily(file2, family) {
  if (family === "attachment") return file2.extension.toLowerCase() !== "md";
  if (family === "diagram") return /\.drawio(?:\.(?:svg|png))?$/i.test(file2.name);
  return fileTypes[family].includes(file2.extension.toLowerCase());
}
var Picker = class extends import_obsidian2.FuzzySuggestModal {
  constructor(app, values, describe, finish) {
    super(app);
    this.values = values;
    this.describe = describe;
    this.finish = finish;
  }
  getItems() {
    return this.values;
  }
  getItemText(value) {
    return this.describe(value);
  }
  onChooseItem(value) {
    this.finish(value);
  }
  onClose() {
    super.onClose();
    queueMicrotask(() => this.finish(null));
  }
};
function choose(app, values, describe, label) {
  return new Promise((resolve) => {
    const picker = new Picker(app, values, describe, resolve);
    picker.setPlaceholder(label);
    picker.open();
  });
}
async function chooseFile(app, family) {
  const files = app.vault.getFiles().filter((file2) => matchesFamily(file2, family));
  if (!files.length) {
    new import_obsidian2.Notice(family === "diagram" ? "仓库中没有符合条件的 draw.io 文件。" : "仓库中没有符合条件的文件。");
    return null;
  }
  return choose(app, files, (file2) => file2.path, "搜索仓库文件");
}
async function chooseSubpath(app, file2, mode) {
  if (mode === "pdf-page") return "#page=1";
  if (mode === "embed" || mode === "link") return "";
  const cache = app.metadataCache.getFileCache(file2);
  const heading = mode === "heading" || mode === "embed-heading";
  const candidates = heading ? (cache?.headings || []).map((value) => "#" + value.heading) : Object.keys(cache?.blocks || {}).map((id) => "#^" + id);
  if (!candidates.length) {
    new import_obsidian2.Notice(heading ? "这篇笔记里没有可链接的标题。" : "这篇笔记里没有带块 ID 的内容。");
    return null;
  }
  return choose(app, [...new Set(candidates)], (value) => value, heading ? "选择标题" : "选择块 ID");
}
async function createSequenceDiagram(vault, note, stillCurrent) {
  const parent = note.parent?.path;
  const directory = parent && parent !== "/" ? parent + "/drawio" : "drawio";
  let folder = vault.getAbstractFileByPath(directory);
  if (!folder) {
    try {
      folder = await vault.createFolder(directory);
    } catch (error) {
      folder = vault.getAbstractFileByPath(directory);
      if (!folder) throw error;
    }
  }
  if (!(folder instanceof import_obsidian2.TFolder)) throw new Error("同名文件占用了 drawio 目录。");
  const title = Array.from(note.basename.replace(/[\x00-\x1f\\/:*?"<>|#^[\]%]/g, "-").replace(/^\.+/, "").trim()).slice(0, 48).join("");
  const stem = directory + "/" + (title || "笔记") + "-时序图";
  for (let index = 1; stillCurrent(); index++) {
    const path = stem + (index === 1 ? "" : "-" + index) + ".drawio.svg";
    if (await vault.adapter.exists(path)) continue;
    if (!stillCurrent()) return null;
    try {
      return await vault.create(path, sequence_drawio_default);
    } catch (error) {
      if (!await vault.adapter.exists(path)) throw error;
    }
  }
  return null;
}

// src/menu.ts
var import_state = require("@codemirror/state");
var import_view = require("@codemirror/view");
var import_obsidian3 = require("obsidian");
var submenuCloseDelay = 250;
function createMenuExtension(host) {
  const plugin = import_view.ViewPlugin.define((view) => new SlashMenu(view, host));
  return [
    plugin,
    import_state.Prec.highest(import_view.EditorView.domEventHandlers({
      keydown: (event, view) => view.plugin(plugin)?.handleKey(event) || false,
      compositionend: (_event, view) => {
        view.plugin(plugin)?.finishComposition();
      }
    }))
  ];
}
var SlashMenu = class {
  constructor(view, host) {
    this.view = view;
    this.host = host;
    this.trigger = null;
    this.mainButtons = [];
    this.subButtons = [];
    this.mainIndex = -1;
    this.firstMainIndex = 0;
    this.subIndex = -1;
    this.inputMethod = null;
    this.group = null;
    this.groupRow = null;
    this.submenuOffset = 0;
    this.columns = 4;
    this.rows = 3;
    this.destroyed = false;
    this.outside = (event) => {
      const target = event.target;
      if (target && !this.popup.contains(target) && !this.view.dom.contains(target)) this.close();
    };
    this.onScroll = (event) => {
      const target = event.target;
      if (!this.popup.contains(target) || this.groupRow && this.main.contains(target)) this.position();
    };
    this.movePointer = (event) => {
      if (event.pointerType !== "mouse" || !this.trigger) return;
      this.setInputMethod("pointer");
      const target = event.target;
      const button = target?.closest("button");
      if (this.secondary.contains(target)) {
        this.cancelSubmenuClose();
        this.subIndex = this.subButtons.findIndex((entry) => entry.button === button);
        return;
      }
      const index = this.mainButtons.findIndex((entry) => entry.button === button);
      const row = this.mainButtons[index];
      if (row) this.mainIndex = index;
      if (row?.expandable && !this.isEditingSubmenu()) {
        row.choose();
        return;
      }
      this.scheduleSubmenuClose();
    };
    this.leavePane = (event) => {
      if (event.pointerType === "mouse") this.scheduleSubmenuClose();
    };
    this.position = () => {
      if (!this.trigger) return;
      this.view.requestMeasure({
        key: this,
        read: () => {
          if (!this.trigger || !this.popup.isConnected) return null;
          const anchor = this.view.coordsAtPos(this.trigger.from, 1);
          if (!anchor) return null;
          const scroller = this.view.scrollDOM.getBoundingClientRect();
          if (anchor.bottom < scroller.top || anchor.top > scroller.bottom) return null;
          const viewport = this.win.visualViewport;
          const left = viewport?.offsetLeft || 0;
          const top = viewport?.offsetTop || 0;
          const width = viewport?.width || this.win.innerWidth;
          const height = viewport?.height || this.win.innerHeight;
          const margin = 8;
          const below = top + height - anchor.bottom - margin * 2;
          const above = anchor.top - top - margin * 2;
          const useAbove = below < 280 && above > below;
          const minX = left + margin;
          const rightEdge = left + width - margin;
          const mainWidth = this.main.offsetWidth;
          const fullWidth = this.popup.offsetWidth;
          const mainX = Math.max(minX, Math.min(anchor.left, rightEdge - mainWidth));
          const extraWidth = fullWidth - mainWidth;
          const rightSpace = rightEdge - mainX - mainWidth;
          const useLeft = extraWidth > rightSpace && mainX - minX > rightSpace;
          return {
            left: Math.max(minX, Math.min(mainX - (useLeft ? extraWidth : 0), rightEdge - fullWidth)),
            edge: useAbove ? anchor.top - margin : anchor.bottom + margin,
            maxHeight: Math.max(92, Math.min(550, useAbove ? above : below)),
            useAbove,
            useLeft,
            viewportTop: top + margin,
            viewportBottom: top + height - margin
          };
        },
        write: (position) => {
          if (!position || !this.trigger) {
            this.popup.style.visibility = "hidden";
            return;
          }
          this.popup.style.visibility = "visible";
          this.popup.classList.toggle("opens-left", position.useLeft);
          this.popup.classList.toggle("opens-above", position.useAbove);
          this.popup.style.left = position.left + "px";
          this.popup.style.top = position.edge + "px";
          this.popup.style.transform = position.useAbove ? "translateY(-100%)" : "";
          this.popup.style.setProperty("--slash-menu-height", position.maxHeight + "px");
          this.positionSubmenu(position.viewportTop, position.viewportBottom);
        }
      });
    };
    this.doc = view.dom.ownerDocument;
    this.win = this.doc.defaultView || window;
    this.popup = this.doc.createElement("div");
    this.popup.className = "slash-insert-popup";
    this.popup.setAttribute("role", "dialog");
    this.popup.setAttribute("aria-label", "斜杠插入菜单");
    this.main = this.popup.createDiv({ cls: "slash-insert-pane slash-insert-main" });
    this.secondary = this.popup.createDiv({ cls: "slash-insert-pane slash-insert-secondary" });
    this.secondary.hidden = true;
    this.popup.addEventListener("pointerdown", (event) => {
      if (event.target?.closest("button")) event.preventDefault();
    });
    this.popup.addEventListener("pointermove", this.movePointer);
    this.popup.addEventListener("pointerleave", this.leavePane);
    this.secondary.addEventListener("pointerleave", this.leavePane);
    this.secondary.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") this.cancelSubmenuClose();
    });
    this.popup.addEventListener("keydown", (event) => {
      const typing = event.target?.closest("input");
      if (typing && event.key !== "Escape" && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      if (typing && typing.type === "number" && event.key !== "Escape") return;
      if (this.handleKey(event)) event.preventDefault();
    });
  }
  update(update) {
    if (update.docChanged || update.selectionSet) {
      const candidate = triggerAtCursor(update.state);
      if (this.trigger) {
        if (!candidate || candidate.from !== this.trigger.from) {
          this.close();
        } else if (candidate.query !== this.trigger.query) {
          this.trigger = candidate;
          this.renderMain();
          this.back(false);
        }
      }
      if (!this.trigger && candidate && update.docChanged && this.view.hasFocus && !update.transactions.some((transaction) => transaction.isUserEvent("input.slash-insert"))) {
        let insertedSlash = false;
        update.changes.iterChangedRanges((_fromA, _toA, fromB, toB) => {
          if (fromB <= candidate.from && toB > candidate.from) insertedSlash = true;
        });
        if (insertedSlash) {
          if (this.view.composing) this.pendingComposition = candidate.from;
          else this.open(candidate);
        }
      }
    }
    if (this.trigger && (update.viewportChanged || update.geometryChanged)) this.position();
  }
  finishComposition() {
    const pending = this.pendingComposition;
    this.pendingComposition = void 0;
    if (pending === void 0) return;
    this.win.requestAnimationFrame(() => {
      if (this.destroyed || this.trigger || !this.view.hasFocus) return;
      const current = triggerAtCursor(this.view.state);
      if (current?.from === pending) this.open(current);
    });
  }
  destroy() {
    this.destroyed = true;
    this.close();
  }
  open(trigger) {
    if (!anchorAt(this.view, trigger) || !acceptsSlash(this.view.state, trigger.from)) return;
    this.trigger = trigger;
    this.popup.style.visibility = "hidden";
    this.doc.body.append(this.popup);
    this.doc.addEventListener("pointerdown", this.outside, true);
    this.doc.addEventListener("focusin", this.outside, true);
    this.doc.addEventListener("scroll", this.onScroll, true);
    this.win.addEventListener("resize", this.position);
    this.win.visualViewport?.addEventListener("resize", this.position);
    this.win.visualViewport?.addEventListener("scroll", this.position);
    this.renderMain();
    this.position();
  }
  close() {
    if (!this.trigger) return;
    this.trigger = null;
    this.back(false);
    this.setInputMethod(null);
    this.popup.remove();
    this.doc.removeEventListener("pointerdown", this.outside, true);
    this.doc.removeEventListener("focusin", this.outside, true);
    this.doc.removeEventListener("scroll", this.onScroll, true);
    this.win.removeEventListener("resize", this.position);
    this.win.visualViewport?.removeEventListener("resize", this.position);
    this.win.visualViewport?.removeEventListener("scroll", this.position);
  }
  isEditingSubmenu() {
    const focused = this.doc.activeElement;
    return this.secondary.contains(focused) && focused?.tagName === "INPUT";
  }
  scheduleSubmenuClose() {
    if (!this.group || this.inputMethod !== "pointer" || this.submenuCloseTimer !== void 0 || this.isEditingSubmenu()) return;
    this.submenuCloseTimer = this.win.setTimeout(() => {
      this.submenuCloseTimer = void 0;
      if (!this.isEditingSubmenu()) this.back(false);
    }, submenuCloseDelay);
  }
  cancelSubmenuClose() {
    if (this.submenuCloseTimer === void 0) return;
    this.win.clearTimeout(this.submenuCloseTimer);
    this.submenuCloseTimer = void 0;
  }
  positionSubmenu(viewportTop, viewportBottom) {
    const row = this.groupRow;
    if (!row) return;
    if (this.win.matchMedia("(max-width: 690px)").matches) {
      this.setSubmenuOffset(0);
      return;
    }
    this.secondary.style.setProperty("--slash-submenu-height", Math.min(550, viewportBottom - viewportTop) + "px");
    this.view.requestMeasure({
      key: this.secondary,
      read: () => {
        if (!row.isConnected || this.groupRow !== row) return null;
        const rowTop = row.getBoundingClientRect().top;
        const list = row.parentElement?.getBoundingClientRect();
        const preferredTop = list ? Math.max(list.top, Math.min(rowTop, list.bottom)) : rowTop;
        const submenu = this.secondary.getBoundingClientRect();
        const top = Math.max(viewportTop, Math.min(preferredTop, viewportBottom - submenu.height));
        return top - (submenu.top - this.submenuOffset);
      },
      write: (offset) => {
        if (offset !== null && this.groupRow === row) this.setSubmenuOffset(offset);
      }
    });
  }
  setSubmenuOffset(offset) {
    this.submenuOffset = offset;
    this.secondary.style.setProperty("--slash-submenu-offset", offset + "px");
    this.secondary.style.visibility = "";
  }
  makeButton(parent, className, choose2) {
    const button = parent.createEl("button", { cls: className, attr: { type: "button" } });
    button.addEventListener("click", choose2);
    return { button, choose: choose2 };
  }
  icon(container, name, tone) {
    const icon = container.createSpan({ cls: ["slash-insert-icon", "slash-insert-" + tone], attr: { "aria-hidden": "true" } });
    (0, import_obsidian3.setIcon)(icon, name);
  }
  row(parent, entry, choose2, expandable = false) {
    const row = this.makeButton(parent, "slash-insert-row", choose2);
    row.expandable = expandable;
    const button = row.button;
    this.icon(button, entry.icon, entry.tone);
    const text = button.createSpan({ cls: "slash-insert-text" });
    text.createSpan({ text: entry.label, cls: "slash-insert-label" });
    text.createSpan({ text: entry.detail, cls: "slash-insert-description" });
    if (expandable) button.createSpan({ text: "›", cls: "slash-insert-chevron", attr: { "aria-hidden": "true" } });
    return row;
  }
  renderMain() {
    this.main.empty();
    this.mainButtons = [];
    const query = this.trigger?.query.trim() || "";
    const recent = this.main.createDiv({ cls: "slash-insert-recent" });
    recent.createDiv({ cls: "slash-insert-heading", text: "最近使用" });
    const chips = recent.createDiv({ cls: "slash-insert-chips" });
    for (const choice of this.host.recent) {
      const chip = this.makeButton(chips, "slash-insert-chip", () => this.apply(choice));
      chip.button.textContent = choiceLabel(choice);
      if (!query) this.mainButtons.push(chip);
    }
    if (!this.host.recent.length) chips.createSpan({ cls: "slash-insert-empty", text: "插入后会显示在这里" });
    const list = this.main.createDiv({ cls: "slash-insert-scroll" });
    list.createDiv({ cls: "slash-insert-heading", text: query ? "搜索结果" : "插入内容" });
    const results = searchCatalog(query);
    const dimension = tableChoice(query);
    if (dimension) results.unshift({ group: catalog[0], choice: dimension });
    const firstRow = this.mainButtons.length;
    for (const result of results) this.mainButtons.push(this.resultRow(list, result));
    this.mainIndex = -1;
    this.firstMainIndex = results.length ? firstRow : 0;
    if (!results.length) list.createDiv({ cls: "slash-insert-empty slash-insert-empty-query", text: "没有找到对应的插入项" });
    this.footer(this.main, [["↑↓", "选择"], ["→", "展开"], ["↵", "确认"], ["Esc", "关闭"]]);
  }
  resultRow(container, result) {
    const { group, item: item2, choice } = result;
    const entry = choice && !item2 ? { ...group, label: choiceLabel(choice), detail: group.label } : item2 ? { ...item2, detail: group.label + " · " + item2.detail } : group;
    const row = this.row(container, entry, () => {
      const index = this.mainButtons.indexOf(row);
      if (index >= 0) this.mainIndex = index;
      if (choice) this.apply(choice);
      else this.openGroup(group, row.button);
    }, !choice);
    row.button.dataset.group = group.id;
    if (item2) row.button.dataset.item = item2.id;
    return row;
  }
  footer(container, keys) {
    const footer = container.createDiv({ cls: "slash-insert-footer" });
    for (const [key, text] of keys) {
      const group = footer.createSpan();
      group.createEl("kbd", { text: key });
      group.createSpan({ text });
    }
  }
  openGroup(group, row) {
    this.cancelSubmenuClose();
    if (this.group === group) return;
    this.group = group;
    this.groupRow = row;
    this.secondary.style.visibility = "hidden";
    this.secondary.empty();
    this.secondary.hidden = false;
    this.popup.classList.add("has-secondary");
    const heading = this.secondary.createDiv({ cls: "slash-insert-group-heading" });
    const back = this.makeButton(heading, "slash-insert-back", () => this.back());
    back.button.setAttribute("aria-label", "返回插入内容");
    (0, import_obsidian3.setIcon)(back.button, "arrow-left");
    this.icon(heading, group.icon, group.tone);
    heading.createSpan({ text: group.label, cls: "slash-insert-label" });
    if (group.id === "table") {
      this.renderTable();
    } else {
      this.renderOptions(group);
    }
    this.paintSelection();
    this.position();
  }
  renderOptions(group) {
    const content = this.secondary.createDiv({ cls: "slash-insert-scroll slash-insert-options" });
    if (group.id === "callout") content.classList.add("slash-insert-callouts");
    this.subIndex = -1;
    this.subButtons = group.id === "code" ? standardLanguages.map(([language, label]) => this.row(content, {
      label,
      detail: language ? "语言标记 " + language : "三反引号",
      icon: "code",
      tone: "blue"
    }, () => this.apply({ kind: "code", language }))) : (group.items || []).map((entry) => {
      const row = this.row(content, entry, () => this.apply({ kind: "item", id: entry.id }));
      row.button.dataset.item = entry.id;
      return row;
    });
    if (group.id === "code") {
      const form = this.secondary.createEl("form", { cls: "slash-insert-custom-code" });
      const field = form.createEl("input", {
        attr: { type: "text", placeholder: "自定义语言", "aria-label": "自定义代码语言", maxlength: "28", autocomplete: "off" }
      });
      form.createEl("button", { text: "插入", cls: "slash-insert-confirm", attr: { type: "submit" } });
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const language = field.value.trim().toLowerCase();
        if (validLanguage(language)) this.apply({ kind: "code", language });
        else {
          field.setCustomValidity("请输入一个代码语言标记，例如 rust。");
          field.reportValidity();
        }
      });
      field.addEventListener("input", () => field.setCustomValidity(""));
    }
    this.footer(this.secondary, [["↑↓", "选择"], ["↵", "插入"], ["Esc", "返回"]]);
  }
  renderTable() {
    this.subButtons = [];
    const last = this.host.recent.find((choice) => choice.kind === "table");
    this.columns = last?.columns ?? 4;
    this.rows = last?.rows ?? 3;
    const body = this.secondary.createDiv({ cls: "slash-insert-scroll slash-insert-table" });
    const caption = body.createDiv({ cls: "slash-insert-table-caption" });
    caption.createSpan({ text: "第 1 行为表头" });
    const current = caption.createEl("output", { cls: "slash-insert-dimension" });
    const grid = body.createDiv({ cls: "slash-insert-grid", attr: { role: "group", "aria-label": "表格行列网格" } });
    const cells = [];
    for (let row = 1; row <= 8; row++) {
      for (let column = 1; column <= 8; column++) {
        const cell = this.makeButton(grid, "slash-insert-cell", () => this.apply({ kind: "table", columns: column, rows: row }));
        cell.button.setAttribute("aria-label", column + " 列 × " + row + " 行");
        cell.button.addEventListener("pointerenter", (event) => {
          if (event.pointerType !== "touch") this.setSize(column, row);
        });
        cells.push({ button: cell.button, column, row });
      }
    }
    const form = body.createEl("form", { cls: "slash-insert-table-form" });
    const countInput = (label) => {
      const wrapper = form.createEl("label");
      const input = wrapper.createEl("input", {
        attr: { type: "number", min: "1", max: String(maximumTableSize), required: "", "aria-label": label + "数" }
      });
      wrapper.createSpan({ text: label });
      return input;
    };
    const columnInput = countInput("列");
    const rowInput = countInput("行");
    form.createEl("button", { cls: "slash-insert-confirm", text: "插入表格", attr: { type: "submit" } });
    this.refreshGrid = () => {
      current.value = this.columns + " 列 × " + this.rows + " 行";
      if (this.doc.activeElement !== columnInput) columnInput.value = String(this.columns);
      if (this.doc.activeElement !== rowInput) rowInput.value = String(this.rows);
      for (const { button, column, row } of cells) {
        const selected = column <= this.columns && row <= this.rows;
        button.classList.toggle("is-covered", selected);
        button.classList.toggle("is-header", selected && row === 1);
        button.classList.toggle("is-corner", column === this.columns && row === this.rows);
      }
    };
    const readSize = () => {
      const columns2 = columnInput.valueAsNumber;
      const rows = rowInput.valueAsNumber;
      return validSize(columns2) && validSize(rows) ? { kind: "table", columns: columns2, rows } : null;
    };
    form.addEventListener("input", () => {
      const size = readSize();
      if (size) this.setSize(size.columns, size.rows);
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const size = readSize();
      if (size) this.apply(size);
    });
    this.refreshGrid();
    this.footer(this.secondary, [["↑↓←→", "定尺寸"], ["↵", "插入"], ["Esc", "返回"]]);
  }
  setSize(columns2, rows) {
    this.columns = Math.max(1, Math.min(maximumTableSize, columns2));
    this.rows = Math.max(1, Math.min(maximumTableSize, rows));
    this.refreshGrid?.();
  }
  back(focus = true) {
    this.cancelSubmenuClose();
    this.group = null;
    this.groupRow = null;
    this.setSubmenuOffset(0);
    this.secondary.hidden = true;
    this.secondary.empty();
    this.subButtons = [];
    this.refreshGrid = void 0;
    this.popup.classList.remove("has-secondary");
    this.paintSelection();
    if (focus && this.trigger) this.view.focus();
    this.position();
  }
  apply(choice) {
    if (!this.trigger) return;
    const anchor = anchorAt(this.view, this.trigger);
    this.close();
    this.view.focus();
    if (anchor) void this.host.apply(anchor, choice);
  }
  setInputMethod(method) {
    if (this.inputMethod === method) return;
    this.inputMethod = method;
    this.popup.classList.toggle("is-pointer", method === "pointer");
    if (method === "keyboard") this.cancelSubmenuClose();
    this.paintSelection();
  }
  paintSelection(scroll = false) {
    const selected = this.inputMethod === "keyboard" ? (this.group ? this.subButtons[this.subIndex] : this.mainButtons[this.mainIndex])?.button : void 0;
    for (const button of this.popup.querySelectorAll(".is-selected")) {
      if (button !== selected) button.classList.remove("is-selected");
    }
    selected?.classList.add("is-selected");
    if (scroll) selected?.scrollIntoView({ block: "nearest" });
  }
  handleKey(event) {
    if (!this.trigger || event.isComposing || this.view.composing || event.metaKey || event.ctrlKey || event.altKey) return false;
    const { key } = event;
    if (key === "Escape") {
      if (this.group) {
        this.setInputMethod("keyboard");
        this.back();
      } else {
        this.close();
        this.view.focus();
      }
      return true;
    }
    if (this.group?.id === "table") {
      if (key === "Enter") {
        this.setInputMethod("keyboard");
        this.apply({ kind: "table", columns: this.columns, rows: this.rows });
        return true;
      }
      const directions = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1]
      };
      const delta = directions[key];
      if (delta) {
        this.setInputMethod("keyboard");
        this.setSize(this.columns + delta[0], this.rows + delta[1]);
        return true;
      }
    }
    if (!this.group && (key === "Enter" || key === "ArrowRight")) {
      const row = this.mainButtons[this.mainIndex < 0 ? this.firstMainIndex : this.mainIndex];
      if (row && (key === "Enter" || row.expandable)) {
        this.setInputMethod("keyboard");
        row.choose();
        return true;
      }
      if (key === "Enter") this.close();
      return false;
    }
    if (this.group && key === "Enter") {
      this.setInputMethod("keyboard");
      this.subButtons[this.subIndex < 0 ? 0 : this.subIndex]?.choose();
      return true;
    }
    const calloutGrid = this.group?.id === "callout";
    if (this.group && !calloutGrid && key === "ArrowLeft") {
      this.setInputMethod("keyboard");
      this.back();
      return true;
    }
    if (this.group && key === "Tab" && !event.shiftKey && this.view.hasFocus) {
      const input = this.secondary.querySelector("input");
      if (input) {
        this.setInputMethod("keyboard");
        input.focus();
        return true;
      }
    }
    const vertical = key === "ArrowUp" || key === "ArrowDown";
    const horizontal = calloutGrid && (key === "ArrowLeft" || key === "ArrowRight");
    if (!vertical && !horizontal) return false;
    const buttons = this.group ? this.subButtons : this.mainButtons;
    if (!buttons.length) return true;
    const current = this.group ? this.subIndex : this.mainIndex;
    const step = calloutGrid && vertical ? 2 : 1;
    const backwards = key === "ArrowUp" || key === "ArrowLeft";
    const first = this.group ? 0 : this.firstMainIndex;
    const next = current < 0 ? first - (backwards ? 1 : 0) : current + (backwards ? -step : step);
    const index = (next + buttons.length) % buttons.length;
    this.setInputMethod("keyboard");
    if (this.group) this.subIndex = index;
    else this.mainIndex = index;
    this.paintSelection(true);
    return true;
  }
};

// src/main.ts
var SlashInsertPlugin = class extends import_obsidian4.Plugin {
  constructor() {
    super(...arguments);
    this.recent = [];
    this.writeQueue = Promise.resolve();
    this.stopped = false;
  }
  async onload() {
    const data = await this.loadData();
    if (Array.isArray(data?.recent)) {
      this.recent = data.recent.map(parseChoice).filter((choice) => choice !== null).slice(0, 4);
    }
    this.registerEditorExtension(createMenuExtension(this));
  }
  onunload() {
    this.stopped = true;
  }
  async apply(anchor, choice) {
    const stillCurrent = () => !this.stopped && sameEditor(anchor) && this.app.workspace.getActiveFile() === anchor.file;
    const insert = (markdown, block) => stillCurrent() && insertTemplate(anchor, markdown, block);
    if (!stillCurrent()) return;
    try {
      switch (choice.kind) {
        case "table": {
          const { plugins } = this.app;
          const dreamTable = plugins?.getPlugin?.("dream-table-personal") ?? plugins?.getPlugin?.("dream-table");
          const format = dreamTable ? "dreamtable" : "markdown";
          if (insert(tableMarkdown(choice.columns, choice.rows, format), true)) this.record(choice);
          return;
        }
        case "code":
          if (insert(codeMarkdown(choice.language), true)) this.record(choice);
          return;
        case "item":
          break;
      }
      const item2 = getItem(choice.id);
      if (!item2) return;
      const { action } = item2;
      switch (action.type) {
        case "template":
          if (insert(action.markdown, action.block)) this.record(choice);
          return;
        case "footnote":
          if (insertFootnote(anchor)) this.record(choice);
          return;
        case "properties":
          if (this.addProperties(anchor)) this.record(choice);
          return;
        case "diagram": {
          const diagram = await createSequenceDiagram(this.app.vault, anchor.file, stillCurrent);
          if (!diagram) return;
          const link = this.app.fileManager.generateMarkdownLink(diagram, anchor.file.path);
          if (insert("!" + link, true)) {
            this.record(choice);
          } else {
            new import_obsidian4.Notice("已创建 " + diagram.path + "。笔记已变化，可通过「嵌入已有时序图」插入。", 7e3);
          }
          return;
        }
        case "file": {
          const saved = choice.path ? this.app.vault.getFileByPath(choice.path) : null;
          const remembered = saved && matchesFamily(saved, action.family) ? saved : null;
          const file2 = remembered || await chooseFile(this.app, action.family);
          if (!file2 || !stillCurrent()) return;
          const subpath = remembered && choice.subpath !== void 0 ? choice.subpath : await chooseSubpath(this.app, file2, action.mode);
          if (subpath === null || !stillCurrent()) return;
          const link = this.fileLink(file2, anchor.file.path, subpath, action.mode);
          const embed = action.mode.startsWith("embed") || action.mode === "pdf-page";
          if (insert(link, embed)) this.record({ ...choice, path: file2.path, subpath });
        }
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      new import_obsidian4.Notice("插入「" + choiceLabel(choice) + "」失败。 " + reason, 6500);
    }
  }
  fileLink(file2, sourcePath, subpath, mode) {
    const link = this.app.fileManager.generateMarkdownLink(file2, sourcePath, subpath);
    if (mode === "pdf-page") return "!" + link.replace(/(page=)1\b/, "$1" + cursorMark + "1" + cursorMark);
    return mode.startsWith("embed") ? "!" + link : link;
  }
  addProperties(anchor) {
    const frontmatter = (0, import_obsidian4.getFrontMatterInfo)(anchor.doc.toString());
    const commands = this.app.commands;
    const command = "markdown:add-metadata-property";
    if (commands?.commands?.[command] && removeTrigger(anchor)) {
      commands.executeCommandById(command);
      return true;
    }
    return insertProperties(anchor, frontmatter.exists, frontmatter.from);
  }
  record(choice) {
    const key = JSON.stringify(choice);
    this.recent = [choice, ...this.recent.filter((item2) => JSON.stringify(item2) !== key)].slice(0, 4);
    const snapshot = this.recent;
    this.writeQueue = this.writeQueue.then(() => this.saveData({ recent: snapshot })).catch(() => {
      new import_obsidian4.Notice("无法保存斜杠菜单的最近使用记录。");
    });
  }
};

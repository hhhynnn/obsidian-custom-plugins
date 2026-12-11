export type FileFamily = "diagram" | "note" | "image" | "media" | "pdf" | "canvas" | "attachment";
export type FileMode = "link" | "embed" | "heading" | "block" | "embed-heading" | "embed-block" | "pdf-page";

type Template = { type: "template"; markdown: string; block: boolean };
type FileAction = { type: "file"; family: FileFamily; mode: FileMode };
export type Action = Template | FileAction | { type: "diagram" | "footnote" | "properties" };

export type Choice =
  | { kind: "item"; id: string; path?: string; subpath?: string }
  | { kind: "table"; columns: number; rows: number }
  | { kind: "code"; language: string };

export interface Item {
  id: string;
  label: string;
  detail: string;
  icon: string;
  tone: string;
  aliases: string[];
  action: Action;
}

export interface Group {
  id: string;
  label: string;
  detail: string;
  icon: string;
  tone: string;
  aliases: string[];
  items?: Item[];
}

export const cursorMark = "\uE000";
export const fence = String.fromCharCode(96).repeat(3);
const tick = fence[0];
const mark = cursorMark;
export const maximumTableSize = 99;

function template(markdown: string, block = false): Template {
  return { type: "template", markdown, block };
}

function item(id: string, label: string, detail: string, icon: string, tone: string, action: Action, aliases = [] as string[]): Item {
  return { id, label, detail, icon, tone, action, aliases };
}

function file(id: string, label: string, detail: string, family: FileFamily, mode: FileMode, aliases = [] as string[]): Item {
  return item(id, label, detail, "link", "teal", { type: "file", family, mode }, aliases);
}

const code = (language: string, body: string) => fence + language + "\n" + body + "\n" + fence;

const calloutTypes: [string, string, string, string, string[]][] = [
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

function columns(count: 2 | 3): Template {
  const sections = Array.from({ length: count }, (_, index) =>
    "> > [!column] 第 " + (index + 1) + " 栏\n> > " + (index === 0 ? mark : ""));
  return template("> [!columns]\n" + sections.join("\n>\n"), true);
}

export const catalog: Group[] = [
  { id: "table", label: "表格", detail: "选择几列 × 几行", icon: "table-2", tone: "teal", aliases: ["table", "bg", "行列"] },
  { id: "diagram", label: "UML 时序图", detail: "新建或嵌入 draw.io 时序图", icon: "arrow-left-right", tone: "violet",
    aliases: ["uml", "drawio", "draw.io", "sequence", "时序"],
    items: [
      item("new-diagram", "新建时序图", "创建可编辑的 draw.io 文件", "file-plus", "violet", { type: "diagram" }, ["创建", "drawio"]),
      file("existing-diagram", "嵌入已有时序图", "选择 .drawio、.drawio.svg 或 .drawio.png", "diagram", "embed", ["drawio", "已有图"])
    ] },
  { id: "callout", label: "高亮块", detail: "13 种原生提示框样式", icon: "message-square", tone: "amber",
    aliases: ["callout", "glk", "提示框", "提示块"],
    items: calloutTypes.map(([id, label, icon, tone, aliases]) =>
      item("callout-" + id, label, "[!" + id + "]", icon, tone,
        template("> [!" + id + "]\n> " + mark, true), [id, ...aliases])) },
  { id: "fold", label: "折叠块", detail: "默认收起或默认展开", icon: "list-collapse", tone: "violet",
    aliases: ["fold", "collapse", "zdk", "可折叠"],
    items: [
      item("fold-closed", "默认收起", "[!note]-", "chevron-right", "violet",
        template("> [!note]- " + mark + "标题" + mark + "\n> ", true), ["折叠", "收起", "closed"]),
      item("fold-open", "默认展开", "[!note]+", "chevron-down", "violet",
        template("> [!note]+ " + mark + "标题" + mark + "\n> ", true), ["展开", "open"])
    ] },
  { id: "code", label: "代码块", detail: "三反引号与语言标记", icon: "code-xml", tone: "blue", aliases: ["code", "fence", "代码"] },
  { id: "math", label: "公式与图表", detail: "行内公式、独立公式、Mermaid", icon: "sigma", tone: "rose",
    aliases: ["math", "图表", "数学", "公式"],
    items: [
      item("inline-math", "行内公式", "$ … $", "sigma", "rose", template("$" + mark + "$"), ["latex", "katex", "行内"]),
      item("display-math", "独立公式", "$$ … $$", "sigma", "rose", template("$$\n" + mark + "\n$$", true), ["latex", "katex", "块公式"]),
      item("mermaid", "Mermaid 图表", "流程图模板", "workflow", "violet",
        template(code("mermaid", "flowchart LR\n  A[" + mark + "开始" + mark + "] --> B[处理]"), true), ["mermaid", "流程图"])
    ] },
  { id: "links", label: "链接与嵌入", detail: "笔记、图片、音视频、PDF、附件", icon: "link", tone: "teal",
    aliases: ["link", "embed", "媒体", "文档"],
    items: [
      file("wiki", "内部链接", "[[笔记]]", "note", "link", ["wiki", "wikilink"]),
      file("heading-link", "标题链接", "[[笔记#标题]]", "note", "heading", ["heading link"]),
      file("block-link", "块链接", "[[笔记#^块ID]]", "note", "block", ["block link", "块引用"]),
      item("url", "外部链接", "[文字](地址)", "external-link", "teal",
        template("[链接文字](" + mark + "https://" + mark + ")"), ["url", "外链", "邮件链接"]),
      file("note-embed", "嵌入笔记", "![[笔记]]", "note", "embed", ["embed", "笔记"]),
      file("heading-embed", "嵌入章节", "![[笔记#标题]]", "note", "embed-heading", ["笔记片段", "embed heading"]),
      file("block-embed", "嵌入块", "![[笔记#^块ID]]", "note", "embed-block", ["笔记片段", "embed block"]),
      file("image", "图片", "嵌入仓库图片", "image", "embed", ["image", "插图"]),
      item("external-image", "外链图片", "![描述](地址)", "image", "teal",
        template("![图片描述](" + mark + "https://" + mark + ")", true), ["image url", "外部图片"]),
      file("media", "音频或视频", "![[媒体文件]]", "media", "embed", ["audio", "video", "音视频", "视频", "音频"]),
      file("pdf", "PDF", "嵌入 PDF 文件", "pdf", "embed", ["pdf"]),
      file("pdf-page", "PDF 指定页", "![[文件.pdf#page=页码]]", "pdf", "pdf-page", ["pdf", "页码"]),
      file("attachment", "附件链接", "[[本地文件]]", "attachment", "link", ["attachment", "文件"]),
      file("canvas-base", "Canvas 或 Base", "嵌入画布或多维表格", "canvas", "embed", ["canvas", "bases", "画布", "多维表格"]),
      item("web-embed", "嵌入网页", "<iframe>", "globe", "teal",
        template('<iframe src="' + mark + 'https://' + mark + '" title="参考网页"></iframe>', true), ["iframe", "网页", "网站"]),
      item("query-embed", "嵌入搜索结果", fence + "query", "search", "teal",
        template(code("query", mark), true), ["query", "嵌入搜索", "查询"])
    ] },
  { id: "format", label: "文本样式", detail: "粗斜体、删除线、高亮、行内代码", icon: "type", tone: "blue",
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
    ] },
  { id: "annotation", label: "脚注与注释", detail: "脚注、隐藏注释、块 ID、标签", icon: "asterisk", tone: "amber",
    aliases: ["note", "footnote", "comment", "引用标记"],
    items: [
      item("footnote", "脚注", "[^1] + 文末脚注定义", "asterisk", "amber", { type: "footnote" }, ["footnote"]),
      item("inline-footnote", "行内脚注", "^[脚注内容]", "asterisk", "amber", template("^[" + mark + "]"), ["inline footnote"]),
      item("comment", "隐藏注释", "%% 注释 %%", "message-square", "amber", template("%%\n" + mark + "\n%%", true), ["comment", "块注释"]),
      item("inline-comment", "行内注释", "%% 注释 %%", "message-square", "amber", template("%% " + mark + " %%"), ["inline comment"]),
      item("block-id", "块 ID", "^块ID", "hash", "gray", template(" ^" + mark), ["block id", "锚点"]),
      item("tag", "标签", "#标签", "tag", "gray", template("#" + mark), ["tag", "主题标签"])
    ] },
  { id: "layout", label: "布局与属性", detail: "分割线、分栏、YAML 属性", icon: "layout-panel-top", tone: "gray",
    aliases: ["layout", "properties", "frontmatter", "yaml", "分隔线"],
    items: [
      item("separator", "分割线", "---", "minus", "gray", template("---", true), ["divider", "rule", "fgx", "分隔线"]),
      item("columns-2", "两栏", "分栏布局", "columns-2", "gray", columns(2), ["分栏", "columns", "2列"]),
      item("columns-3", "三栏", "分栏布局", "columns-3", "gray", columns(3), ["分栏", "columns", "3列"]),
      item("properties", "笔记属性", "YAML · 笔记顶部", "list", "gray", { type: "properties" }, ["yaml", "frontmatter", "properties"])
    ] }
];

export const standardLanguages = [
  ["", "纯文本"], ["java", "Java"], ["python", "Python"], ["javascript", "JavaScript"], ["typescript", "TypeScript"],
  ["sql", "SQL"], ["bash", "Bash"], ["json", "JSON"], ["yaml", "YAML"], ["xml", "XML"],
  ["html", "HTML"], ["css", "CSS"], ["rust", "Rust"], ["go", "Go"], ["markdown", "Markdown"]
] as const;

const items = new Map(catalog.flatMap(group => (group.items || []).map(entry => [entry.id, entry] as const)));

export function getItem(id: string): Item | undefined {
  return items.get(id);
}

export const validLanguage = (value: string) => /^[A-Za-z0-9_+.#-]{0,28}$/.test(value);
export const validSize = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= maximumTableSize;

export function parseChoice(value: unknown): Choice | null {
  if (!value || typeof value !== "object") return null;
  const saved = value as Record<string, unknown>;
  if (saved.kind === "table" && validSize(saved.columns) && validSize(saved.rows)) {
    return { kind: "table", columns: saved.columns, rows: saved.rows };
  }
  if (saved.kind === "code" && typeof saved.language === "string" && validLanguage(saved.language)) {
    return { kind: "code", language: saved.language.toLowerCase() };
  }
  if (saved.kind === "item" && typeof saved.id === "string") {
    const entry = getItem(saved.id);
    if (!entry) return null;
    const choice: Choice = { kind: "item", id: saved.id };
    if (entry.action.type === "file" && typeof saved.path === "string") {
      choice.path = saved.path;
      if (typeof saved.subpath === "string" && saved.subpath.startsWith("#")) choice.subpath = saved.subpath;
    }
    return choice;
  }
  return null;
}

export function choiceLabel(choice: Choice): string {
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

export type Result = { group: Group; item?: Item; choice?: Choice };

const normalize = (value: string) => value.toLowerCase().normalize("NFKC").replace(/\s+/g, "");

function match(term: string, words: string[]): number {
  const normalized = words.map(normalize);
  if (normalized.includes(term)) return 0;
  if (normalized.some(word => word.startsWith(term))) return 1;
  return normalized.some(word => word.includes(term)) ? 2 : Infinity;
}

export function searchCatalog(query: string): Result[] {
  const term = normalize(query);
  if (!term) return catalog.map(group => ({ group }));
  const results: { result: Result; rank: number }[] = [];
  for (const group of catalog) {
    results.push({ result: { group }, rank: match(term, [group.id, group.label, ...group.aliases]) });
    for (const entry of group.items || []) {
      results.push({
        result: { group, item: entry, choice: { kind: "item", id: entry.id } },
        rank: match(term, [entry.label, entry.id, ...entry.aliases])
      });
    }
  }
  const codeGroup = catalog.find(group => group.id === "code")!;
  for (const [language, label] of standardLanguages) {
    results.push({ result: { group: codeGroup, choice: { kind: "code", language } }, rank: match(term, [language, label]) });
  }
  return results.filter(hit => Number.isFinite(hit.rank)).sort((first, second) => first.rank - second.rank).map(hit => hit.result);
}

export function tableChoice(query: string): Choice | null {
  const dimension = query.trim().match(/^(?:表格|table)?\s*(\d{1,2})\s*[×x*]\s*(\d{1,2})$/i);
  if (!dimension) return null;
  const columns = Number(dimension[1]);
  const rows = Number(dimension[2]);
  return validSize(columns) && validSize(rows) ? { kind: "table", columns, rows } : null;
}

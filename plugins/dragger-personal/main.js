var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/plugin/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => DragNDropPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian8 = require("obsidian");

// src/platform/codemirror/obsidian-dragger.ts
var import_state8 = require("@codemirror/state");
var import_view9 = require("@codemirror/view");
var import_obsidian4 = require("obsidian");

// ../md-dragger/dist/npm/adapter/codemirror.mjs
var import_view = require("@codemirror/view");
var import_state = require("@codemirror/state");
var import_view2 = require("@codemirror/view");
var import_state2 = require("@codemirror/state");
var import_view3 = require("@codemirror/view");
var import_state3 = require("@codemirror/state");
var import_view4 = require("@codemirror/view");
var import_state4 = require("@codemirror/state");
var HANDLE_CLASS = "md-dragger-handle";
var EDITOR_CLASS = "md-dragger-editor";
function resolveConfig(config) {
  const raw = typeof config === "function" ? config() : config;
  if (!(raw.tabSize > 0)) {
    throw new Error(`mdDragger: config.tabSize must be positive, got ${String(raw.tabSize)}`);
  }
  if (!(raw.listIndentUnit > 0)) {
    throw new Error(`mdDragger: config.listIndentUnit must be positive, got ${String(raw.listIndentUnit)}`);
  }
  return raw;
}
function resolvePerView(option, view) {
  if (option === void 0) return void 0;
  return typeof option === "function" ? option(view) : option;
}
function isDraggerEnabled(options, view) {
  return options.enabled ? options.enabled(view) : true;
}
function resolveTabSize(options) {
  return resolveConfig(options.config).tabSize;
}
function resolveListIndentUnit(options) {
  return resolveConfig(options.config).listIndentUnit;
}
function resolveListIndentWidthPx(options, view) {
  const raw = typeof options.listIndentWidthPx === "function" ? options.listIndentWidthPx(view) : options.listIndentWidthPx;
  if (!Number.isFinite(raw) || raw < 0) {
    throw new Error(`mdDragger: listIndentWidthPx must be a finite non-negative number, got ${String(raw)}`);
  }
  return raw;
}
function contentLeft(options, view) {
  if (options.contentLeft !== void 0) {
    const raw = typeof options.contentLeft === "function" ? options.contentLeft(view) : options.contentLeft;
    if (!Number.isFinite(raw)) {
      throw new Error(`mdDragger: contentLeft must be a finite number, got ${String(raw)}`);
    }
    return raw;
  }
  return view.contentDOM.getBoundingClientRect().left;
}
function isHorizontalRuleLine(text) {
  if (!text) return false;
  const trimmed = text.trim();
  if (trimmed.length < 3) return false;
  return /^([-*_])(?:\s*\1){2,}$/.test(trimmed);
}
function isBlockquoteLine(text) {
  if (!text) return false;
  return /^(> ?)+/.test(text.trimStart());
}
function isCalloutLine(text) {
  if (!text) return false;
  return /^(\s*> ?)+\s*\[!/.test(text.trimStart());
}
function isTableLine(text) {
  if (!text) return false;
  return text.trimStart().startsWith("|");
}
function isMathFenceLine(text) {
  if (!text) return false;
  return text.trimStart().startsWith("$$");
}
function isCodeFenceLine(text) {
  if (!text) return false;
  return text.trimStart().startsWith("```");
}
var fenceLazyScanCache = /* @__PURE__ */ new WeakMap();
function isSingleLineMathFence(lineText) {
  const trimmed = lineText.trimStart();
  if (!trimmed.startsWith("$$")) return false;
  return trimmed.slice(2).includes("$$");
}
function assignFenceRangeByLine(rangeByLine, startLine, endLine) {
  const range = { startLine, endLine };
  for (let i = startLine; i <= endLine; i++) {
    rangeByLine.set(i, range);
  }
}
function createFenceLazyScanState() {
  return {
    scannedUntilLine: 0,
    openCodeStartLine: 0,
    openCodeLength: 0,
    openMathStartLine: 0,
    fullyScanned: false,
    codeRangeByLine: /* @__PURE__ */ new Map(),
    mathRangeByLine: /* @__PURE__ */ new Map()
  };
}
function getFenceLazyScanState(doc) {
  const cached = fenceLazyScanCache.get(doc);
  if (cached) return cached;
  const created = createFenceLazyScanState();
  fenceLazyScanCache.set(doc, created);
  return created;
}
function scanFenceLine(state, lineNumber, text) {
  var _a;
  if (state.openCodeStartLine !== 0) {
    const closing = (_a = /^(\x60+)[ \t]*$/.exec(text.trimStart())) == null ? void 0 : _a[1];
    if (closing && closing.length >= state.openCodeLength) {
      assignFenceRangeByLine(state.codeRangeByLine, state.openCodeStartLine, lineNumber);
      state.openCodeStartLine = 0;
    }
    return;
  }
  if (state.openMathStartLine !== 0) {
    if (isMathFenceLine(text)) {
      assignFenceRangeByLine(state.mathRangeByLine, state.openMathStartLine, lineNumber);
      state.openMathStartLine = 0;
    }
    return;
  }
  if (isCodeFenceLine(text)) {
    state.openCodeStartLine = lineNumber;
    state.openCodeLength = /^\x60+/.exec(text.trimStart())[0].length;
    return;
  }
  if (isMathFenceLine(text)) {
    if (isSingleLineMathFence(text)) {
      assignFenceRangeByLine(state.mathRangeByLine, lineNumber, lineNumber);
    } else {
      state.openMathStartLine = lineNumber;
    }
  }
}
function finalizeFenceStateAtDocEnd(state) {
  if (state.openCodeStartLine !== 0) {
    assignFenceRangeByLine(state.codeRangeByLine, state.openCodeStartLine, state.openCodeStartLine);
    state.openCodeStartLine = 0;
  }
  state.openMathStartLine = 0;
  state.fullyScanned = true;
}
function ensureFenceScanComplete(doc) {
  const state = getFenceLazyScanState(doc);
  if (state.fullyScanned) return state;
  let cursor = state.scannedUntilLine + 1;
  while (cursor <= doc.lines) {
    scanFenceLine(state, cursor, doc.line(cursor).text);
    cursor++;
  }
  state.scannedUntilLine = Math.max(state.scannedUntilLine, cursor - 1);
  finalizeFenceStateAtDocEnd(state);
  return state;
}
function findMathBlockRange(doc, lineNumber) {
  var _a;
  if (lineNumber < 1 || lineNumber > doc.lines) return null;
  const state = ensureFenceScanComplete(doc);
  return (_a = state.mathRangeByLine.get(lineNumber)) != null ? _a : null;
}
function findCodeBlockRange(doc, lineNumber) {
  var _a;
  if (lineNumber < 1 || lineNumber > doc.lines) return null;
  const state = ensureFenceScanComplete(doc);
  return (_a = state.codeRangeByLine.get(lineNumber)) != null ? _a : null;
}
function indentWidth(raw, tabSize) {
  let width = 0;
  for (const ch of raw) {
    width += ch === "	" ? tabSize : 1;
  }
  return width;
}
function splitQuote(line) {
  const match = line.match(/^(\s*> ?)+/);
  if (!match) return { prefix: "", depth: 0, rest: line };
  const prefix = match[0];
  return {
    prefix,
    depth: (prefix.match(/>/g) || []).length,
    rest: line.slice(prefix.length)
  };
}
function parseMarkerAndBody(rest) {
  var _a;
  const indentMatch = rest.match(/^(\s*)/);
  const indentRaw = (_a = indentMatch == null ? void 0 : indentMatch[1]) != null ? _a : "";
  const afterIndent = rest.slice(indentRaw.length);
  const headingMatch = afterIndent.match(/^(#{1,6})\s+/);
  if (headingMatch) {
    const text = headingMatch[0];
    const level = headingMatch[1].length;
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "heading", text, level },
      body: afterIndent.slice(text.length)
    };
  }
  if (isHorizontalRuleLine(afterIndent)) {
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "hr", text: afterIndent },
      body: ""
    };
  }
  if (isCodeFenceLine(afterIndent)) {
    const info = afterIndent.replace(/^```\s*/, "").trim() || void 0;
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "fence", text: afterIndent, fence: "code", info },
      body: ""
    };
  }
  if (isMathFenceLine(afterIndent)) {
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "fence", text: afterIndent, fence: "math" },
      body: ""
    };
  }
  if (isTableLine(afterIndent)) {
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "table-row", text: afterIndent },
      body: ""
    };
  }
  if (isCalloutLine(afterIndent) || /^\[![^\]]+\]/.test(afterIndent)) {
    const m = afterIndent.match(/^\[!([^\]]+)\]\s*/);
    if (m) {
      return {
        indent: { raw: indentRaw, width: 0 },
        marker: { kind: "callout", text: m[0], calloutType: m[1] },
        body: afterIndent.slice(m[0].length)
      };
    }
  }
  const taskMatch = afterIndent.match(/^([-*+])\s\[([ xX])\]\s+/);
  if (taskMatch) {
    const text = taskMatch[0];
    const checked = taskMatch[2] !== " ";
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "list", text, markerType: "task", checked },
      body: afterIndent.slice(text.length)
    };
  }
  const unorderedMatch = afterIndent.match(/^([-*+])\s+/);
  if (unorderedMatch) {
    const text = unorderedMatch[0];
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "list", text, markerType: "unordered" },
      body: afterIndent.slice(text.length)
    };
  }
  const orderedMatch = afterIndent.match(/^(\d+)[.)]\s+/);
  if (orderedMatch) {
    const text = orderedMatch[0];
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "list", text, markerType: "ordered" },
      body: afterIndent.slice(text.length)
    };
  }
  return {
    indent: { raw: indentRaw, width: 0 },
    marker: null,
    body: afterIndent
  };
}
function parseLine(text, tabSize) {
  const { prefix, depth, rest } = splitQuote(text);
  const { indent, marker, body } = parseMarkerAndBody(rest);
  return {
    raw: text,
    quote: { depth, prefix },
    indent: {
      raw: indent.raw,
      width: indentWidth(indent.raw, tabSize)
    },
    marker,
    body
  };
}
function isListLine(p) {
  var _a;
  return ((_a = p.marker) == null ? void 0 : _a.kind) === "list";
}
function listMarkerText(p) {
  var _a;
  return ((_a = p.marker) == null ? void 0 : _a.kind) === "list" ? p.marker.text : "";
}
function listMarkerType(p) {
  var _a;
  return ((_a = p.marker) == null ? void 0 : _a.kind) === "list" ? p.marker.markerType : null;
}
function formatIndent(width, tabSize, sample = " ") {
  const safeWidth = Math.max(0, width);
  if (safeWidth === 0) return "";
  if (sample.includes("	")) {
    const tabs = Math.floor(safeWidth / tabSize);
    const spaces = safeWidth - tabs * tabSize;
    return "	".repeat(tabs) + " ".repeat(spaces);
  }
  return " ".repeat(safeWidth);
}
var lineMapCache = /* @__PURE__ */ new WeakMap();
var EMPTY_LINE_META = {
  isEmpty: true,
  isList: false,
  isQuote: false,
  isCallout: false,
  isTable: false,
  isHr: false,
  indentWidth: 0,
  quoteDepth: 0
};
function createLineMetaFromText(text, tabSize) {
  const parsed = parseLine(text, tabSize);
  const isEmpty = text.trim().length === 0;
  return {
    isEmpty,
    isList: isListLine(parsed),
    isQuote: parsed.quote.depth > 0,
    isCallout: isCalloutLine(text),
    isTable: text.trimStart().startsWith("|"),
    isHr: isHorizontalRuleLine(text),
    indentWidth: parsed.indent.width,
    quoteDepth: parsed.quote.depth
  };
}
function createLineMetaArray(doc, tabSize) {
  var _a;
  const lineMeta = Array(doc.lines + 1);
  lineMeta[0] = EMPTY_LINE_META;
  for (let i = 1; i <= doc.lines; i++) {
    lineMeta[i] = createLineMetaFromText((_a = doc.line(i).text) != null ? _a : "", tabSize);
  }
  return lineMeta;
}
function buildLineMapIndexes(lineMeta, totalLines) {
  var _a, _b, _c;
  const prevNonEmpty2 = new Int32Array(totalLines + 2);
  const nextNonEmpty2 = new Int32Array(totalLines + 2);
  const prevListLine = new Int32Array(totalLines + 2);
  const listParentLine = new Int32Array(totalLines + 2);
  const listSubtreeEndLine = new Int32Array(totalLines + 2);
  let previous = 0;
  let previousList = 0;
  const listStack = [];
  for (let i = 1; i <= totalLines; i++) {
    const meta = (_a = lineMeta[i]) != null ? _a : EMPTY_LINE_META;
    if (!meta.isEmpty) {
      previous = i;
    }
    prevNonEmpty2[i] = previous;
    if (meta.isEmpty) {
      prevListLine[i] = previousList;
      continue;
    }
    while (listStack.length > 0) {
      const topLine = listStack[listStack.length - 1];
      const topMeta = (_b = lineMeta[topLine]) != null ? _b : EMPTY_LINE_META;
      if (meta.indentWidth > topMeta.indentWidth) {
        break;
      }
      listStack.pop();
    }
    for (const ancestorLine of listStack) {
      listSubtreeEndLine[ancestorLine] = i;
    }
    prevListLine[i] = previousList;
    if (!meta.isList) {
      continue;
    }
    listParentLine[i] = listStack.length > 0 ? listStack[listStack.length - 1] : 0;
    listSubtreeEndLine[i] = i;
    listStack.push(i);
    previousList = i;
  }
  let next = 0;
  for (let i = totalLines; i >= 1; i--) {
    const meta = (_c = lineMeta[i]) != null ? _c : EMPTY_LINE_META;
    if (!meta.isEmpty) {
      next = i;
    }
    nextNonEmpty2[i] = next;
  }
  return {
    prevNonEmpty: prevNonEmpty2,
    nextNonEmpty: nextNonEmpty2,
    prevListLine,
    listParentLine,
    listSubtreeEndLine
  };
}
function createLineMapFromMeta(doc, tabSize, lineMeta) {
  const indexes = buildLineMapIndexes(lineMeta, doc.lines);
  return {
    doc,
    lineMeta,
    prevNonEmpty: indexes.prevNonEmpty,
    nextNonEmpty: indexes.nextNonEmpty,
    prevListLine: indexes.prevListLine,
    listParentLine: indexes.listParentLine,
    listSubtreeEndLine: indexes.listSubtreeEndLine,
    tabSize
  };
}
function buildLineMap(doc, options) {
  const tabSize = options.tabSize;
  const lineMeta = createLineMetaArray(doc, tabSize);
  return createLineMapFromMeta(doc, tabSize, lineMeta);
}
function getCachedLineMapForDoc(doc, tabSize) {
  var _a, _b;
  if (!doc || typeof doc !== "object") return null;
  return (_b = (_a = lineMapCache.get(doc)) == null ? void 0 : _a.get(tabSize)) != null ? _b : null;
}
function setCachedLineMapForDoc(doc, tabSize, lineMap) {
  const byTabSize = lineMapCache.get(doc);
  if (byTabSize) {
    byTabSize.set(tabSize, lineMap);
    return;
  }
  lineMapCache.set(doc, /* @__PURE__ */ new Map([[tabSize, lineMap]]));
}
function getLineMap(doc, options) {
  const tabSize = options.tabSize;
  if (!doc || typeof doc !== "object") {
    return buildLineMap(doc, { tabSize });
  }
  const cached = getCachedLineMapForDoc(doc, tabSize);
  if (cached) {
    return cached;
  }
  const built = buildLineMap(doc, { tabSize });
  setCachedLineMapForDoc(doc, tabSize, built);
  return built;
}
function peekCachedLineMap(doc, options) {
  const tabSize = options.tabSize;
  if (!doc || typeof doc !== "object") return null;
  return getCachedLineMapForDoc(doc, tabSize);
}
function getLineMetaAt(lineMap, lineNumber) {
  var _a;
  if (lineNumber < 1 || lineNumber >= lineMap.lineMeta.length) return null;
  return (_a = lineMap.lineMeta[lineNumber]) != null ? _a : null;
}
function listLineAtOrAbove(lineMap, lineNumber) {
  if (lineMap.doc.lines <= 0) return null;
  const clamped = Math.max(1, Math.min(lineMap.doc.lines, lineNumber));
  const meta = getLineMetaAt(lineMap, clamped);
  if (meta == null ? void 0 : meta.isList) return clamped;
  const prevListLine = lineMap.prevListLine[clamped];
  return prevListLine > 0 ? prevListLine : null;
}
function detectBlockType(lineText, tabSize) {
  var _a, _b, _c, _d, _e, _f;
  const p = parseLine(lineText, tabSize);
  if (((_a = p.marker) == null ? void 0 : _a.kind) === "heading") return "heading";
  if (((_b = p.marker) == null ? void 0 : _b.kind) === "hr") return "hr";
  if (((_c = p.marker) == null ? void 0 : _c.kind) === "list") return "list-item";
  if (((_d = p.marker) == null ? void 0 : _d.kind) === "fence") {
    return p.marker.fence === "code" ? "code-block" : "math-block";
  }
  if (((_e = p.marker) == null ? void 0 : _e.kind) === "table-row") return "table";
  if (((_f = p.marker) == null ? void 0 : _f.kind) === "callout") return "callout";
  if (p.quote.depth > 0) return "blockquote";
  if (p.body.trim().length === 0 && !p.marker) return "unknown";
  return "paragraph";
}
function isCalloutHeaderLine(text, tabSize) {
  var _a;
  return ((_a = parseLine(text, tabSize).marker) == null ? void 0 : _a.kind) === "callout";
}
function isInsideCalloutContainer(doc, lineNumber, depth, tabSize) {
  var _a;
  for (let i = lineNumber; i >= 1; i--) {
    const text = doc.line(i).text;
    const p = parseLine(text, tabSize);
    if (p.quote.depth === 0 || p.quote.depth < depth) break;
    if (((_a = p.marker) == null ? void 0 : _a.kind) === "callout" || isCalloutHeaderLine(text, tabSize)) return true;
  }
  return false;
}
function getBlockquoteContainerRange(doc, lineNumber, depth, tabSize) {
  let startLine = lineNumber;
  for (let i = lineNumber - 1; i >= 1; i--) {
    const d = parseLine(doc.line(i).text, tabSize).quote.depth;
    if (d === 0 || d < depth) break;
    startLine = i;
  }
  let endLine = lineNumber;
  for (let i = lineNumber + 1; i <= doc.lines; i++) {
    const d = parseLine(doc.line(i).text, tabSize).quote.depth;
    if (d === 0 || d < depth) break;
    endLine = i;
  }
  return { startLine, endLine };
}
function getListItemSubtreeRange(doc, lineNumber, tabSize) {
  const current = parseLine(doc.line(lineNumber).text, tabSize);
  const currentIndent = current.indent.width;
  let endLine = lineNumber;
  for (let i = lineNumber + 1; i <= doc.lines; i++) {
    const nextText = doc.line(i).text;
    if (nextText.trim().length === 0) {
      const lookahead = findNextNonEmptyLine(doc, i + 1, tabSize);
      if (!lookahead || lookahead.isList && lookahead.indentWidth <= currentIndent || lookahead.indentWidth <= currentIndent) {
        break;
      }
      endLine = i;
      continue;
    }
    const next = parseLine(nextText, tabSize);
    if (isListLine(next) && next.indent.width <= currentIndent) {
      break;
    }
    if (isListLine(next) || next.indent.width > currentIndent) {
      endLine = i;
      continue;
    }
    break;
  }
  return { startLine: lineNumber, endLine };
}
function findNextNonEmptyLine(doc, fromLine, tabSize) {
  for (let i = fromLine; i <= doc.lines; i++) {
    const text = doc.line(i).text;
    if (text.trim().length === 0) continue;
    const p = parseLine(text, tabSize);
    return { isList: isListLine(p), indentWidth: p.indent.width };
  }
  return null;
}
var blockDetectionCache = /* @__PURE__ */ new WeakMap();
var LINE_MAP_EAGER_MAX = 3e4;
var YAML_FENCE_RE = /^-{3}\s*$/;
var yamlEndCache = /* @__PURE__ */ new WeakMap();
function yamlEndLine(doc) {
  const cached = yamlEndCache.get(doc);
  if (cached !== void 0) return cached;
  let endLine = 0;
  if (doc.lines >= 2 && YAML_FENCE_RE.test(doc.line(1).text)) {
    for (let i = 2; i <= doc.lines; i++) {
      if (YAML_FENCE_RE.test(doc.line(i).text)) {
        endLine = i;
        break;
      }
    }
  }
  yamlEndCache.set(doc, endLine);
  return endLine;
}
function inYamlFrontmatter(doc, lineNumber) {
  const endLine = yamlEndLine(doc);
  return endLine > 0 && lineNumber >= 1 && lineNumber <= endLine;
}
function detectBlockUncached(doc, lineNumber, tabSize) {
  if (lineNumber < 1 || lineNumber > doc.lines) {
    return null;
  }
  if (inYamlFrontmatter(doc, lineNumber)) {
    return null;
  }
  const lineText = doc.line(lineNumber).text;
  let blockType = detectBlockType(lineText, tabSize);
  const codeRange = findCodeBlockRange(doc, lineNumber);
  const mathRange = findMathBlockRange(doc, lineNumber);
  if (codeRange) {
    blockType = "code-block";
  }
  if (mathRange) {
    blockType = "math-block";
  }
  if (blockType === "unknown") {
    return null;
  }
  let startLine = lineNumber;
  let endLine = lineNumber;
  if (blockType === "code-block" && codeRange) {
    startLine = codeRange.startLine;
    endLine = codeRange.endLine;
  }
  if (blockType === "math-block" && mathRange) {
    startLine = mathRange.startLine;
    endLine = mathRange.endLine;
  }
  if (blockType === "list-item") {
    let lineMap = peekCachedLineMap(doc, { tabSize });
    if (!lineMap && doc.lines <= LINE_MAP_EAGER_MAX) {
      lineMap = getLineMap(doc, { tabSize });
    }
    const lineMeta = lineMap ? getLineMetaAt(lineMap, lineNumber) : null;
    const subtreeEndLine = (lineMeta == null ? void 0 : lineMeta.isList) && lineMap ? lineMap.listSubtreeEndLine[lineNumber] : 0;
    if (subtreeEndLine >= lineNumber) {
      endLine = subtreeEndLine;
    } else {
      endLine = getListItemSubtreeRange(doc, lineNumber, tabSize).endLine;
    }
  }
  if (blockType === "blockquote" || blockType === "callout") {
    const quoteDepth = parseLine(lineText, tabSize).quote.depth;
    const inCallout = blockType === "callout" || isInsideCalloutContainer(doc, lineNumber, quoteDepth, tabSize);
    if (inCallout) {
      const range = getBlockquoteContainerRange(doc, lineNumber, quoteDepth, tabSize);
      startLine = range.startLine;
      endLine = range.endLine;
      blockType = "callout";
    } else {
      startLine = lineNumber;
      endLine = lineNumber;
      blockType = "blockquote";
    }
  }
  if (blockType === "table") {
    for (let i = lineNumber - 1; i >= 1; i--) {
      if (isTableLine(doc.line(i).text)) startLine = i;
      else break;
    }
    for (let i = lineNumber + 1; i <= doc.lines; i++) {
      if (isTableLine(doc.line(i).text)) endLine = i;
      else break;
    }
  }
  return {
    type: blockType,
    lines: { startLine, endLine }
  };
}
function detectBlock(doc, lineNumber, options) {
  var _a;
  const tabSize = options.tabSize;
  let cacheByTabSize = blockDetectionCache.get(doc);
  if (!cacheByTabSize) {
    cacheByTabSize = /* @__PURE__ */ new Map();
    blockDetectionCache.set(doc, cacheByTabSize);
  }
  let perDocCache = cacheByTabSize.get(tabSize);
  if (!perDocCache) {
    perDocCache = /* @__PURE__ */ new Map();
    cacheByTabSize.set(tabSize, perDocCache);
  }
  if (perDocCache.has(lineNumber)) {
    return (_a = perDocCache.get(lineNumber)) != null ? _a : null;
  }
  const block = detectBlockUncached(doc, lineNumber, tabSize);
  perDocCache.set(lineNumber, block);
  return block;
}
var COLUMNS_LANGUAGE = "columns";
var MAX_COLUMNS = 6;
function isColumnsOpening(line) {
  return /^ {0,3}\x60{3,}columns[ \t]*$/.test(line);
}
function parseColumns(source) {
  var _a;
  const lines = source.replace(/\r\n?/g, "\n").trimEnd().split("\n");
  let header;
  try {
    header = JSON.parse((_a = lines[0]) != null ? _a : "");
  } catch (e) {
    return null;
  }
  if (!header || header.dragger !== 1 || !Array.isArray(header.widths) || typeof header.separator !== "string" || !/^<!-- column(?::\d+)? -->$/.test(header.separator) || header.widths.length < 2 || header.widths.length > MAX_COLUMNS || !header.widths.every((weight) => typeof weight === "number" && Number.isFinite(weight) && weight > 0 && weight <= 1e4)) {
    return null;
  }
  if (lines[1] !== header.separator || lines[lines.length - 1] !== header.separator) return null;
  const columns = [];
  let first = 2;
  for (let i = first; i < lines.length; i++) {
    if (lines[i] !== header.separator) continue;
    const weight = header.widths[columns.length];
    if (weight === void 0) return null;
    columns.push({ markdown: lines.slice(first, i).join("\n"), weight });
    first = i + 1;
  }
  return columns.length === header.widths.length ? columns : null;
}
function formatColumns(columns) {
  var _a;
  if (columns.length === 1) return columns[0].markdown;
  const lines = new Set(columns.flatMap((column) => column.markdown.split("\n")));
  let separator = "<!-- column -->";
  for (let i = 1; lines.has(separator); i++) separator = "<!-- column:" + i + " -->";
  const scale = Math.max(1, ...columns.map((column) => column.weight / 1e4));
  const body = [
    JSON.stringify({ dragger: 1, widths: columns.map((column) => column.weight / scale), separator }),
    separator,
    ...columns.flatMap((column) => [column.markdown, separator])
  ].join("\n");
  let length = 3;
  for (const line of lines) {
    const mark = (_a = /^\s*(\x60{3,})/.exec(line)) == null ? void 0 : _a[1];
    if (mark) length = Math.max(length, mark.length + 1);
  }
  const fence = String.fromCharCode(96).repeat(length);
  return fence + COLUMNS_LANGUAGE + "\n" + body + "\n" + fence;
}
function readColumnsAt(doc, line) {
  const range = findCodeBlockRange(doc, line);
  if (!range || range.endLine <= range.startLine || !isColumnsOpening(doc.line(range.startLine).text)) return null;
  const opening = doc.line(range.startLine);
  const closing = doc.line(range.endLine);
  const columns = parseColumns(doc.sliceString(opening.to + 1, closing.from - 1));
  return columns && { ...range, columns, from: opening.from, to: closing.to };
}
function columnTargetAt(doc, line, tabSize, options = {}) {
  var _a;
  const block = detectBlock(doc, line, { tabSize });
  if (!block || block.type === "hr") return null;
  const first = doc.line(block.lines.startLine);
  const parsed = parseLine(first.text, tabSize);
  if (parsed.quote.depth > 1 || parsed.indent.width >= tabSize) return null;
  if (block.type === "list-item" && parsed.indent.width > 0) return null;
  if (parsed.quote.depth && block.type !== "blockquote" && block.type !== "callout") return null;
  if (options.includeHeadingSection && ((_a = parsed.marker) == null ? void 0 : _a.kind) === "heading" && block.type === "heading") {
    const startLine2 = block.lines.startLine;
    const endLine2 = headingSectionEnd(doc, startLine2, parsed.marker.level, tabSize);
    return { ...block, lines: { startLine: startLine2, endLine: endLine2 } };
  }
  if (block.type !== "paragraph" && block.type !== "blockquote") return block;
  let { startLine, endLine } = block.lines;
  const continues = (row) => {
    var _a2;
    if (((_a2 = detectBlock(doc, row, { tabSize })) == null ? void 0 : _a2.type) !== block.type) return false;
    const text = doc.line(row).text;
    return block.type === "blockquote" || !/^\s*(?:!?\[\[|!\[)/.test(text);
  };
  if (continues(line)) {
    while (startLine > 1 && continues(startLine - 1)) startLine--;
    while (endLine < doc.lines && continues(endLine + 1)) endLine++;
  }
  return { ...block, lines: { startLine, endLine } };
}
function headingSectionEnd(doc, startLine, level, tabSize) {
  var _a;
  let endLine = startLine;
  for (let line = startLine + 1; line <= doc.lines; line++) {
    const text = doc.line(line).text;
    if (!text.trim()) continue;
    const { marker, quote, indent } = parseLine(text, tabSize);
    if ((marker == null ? void 0 : marker.kind) === "heading" && marker.level <= level && quote.depth === 0 && indent.width < tabSize && ((_a = detectBlock(doc, line, { tabSize })) == null ? void 0 : _a.type) === "heading") break;
    endLine = line;
  }
  return endLine;
}
function resolveInsertionRule(input) {
  const { sourceType, slotContext } = input;
  switch (slotContext) {
    case "inside_code_block":
    case "inside_math_block":
    case "callout_after":
    case "table_before":
    case "hr_before":
      return { allowDrop: false, rejectReason: slotContext };
    case "inside_list":
      return sourceType === "list-item" ? { allowDrop: true, rejectReason: null } : { allowDrop: false, rejectReason: "inside_list" };
    case "inside_quote_run":
      return sourceType === "blockquote" ? { allowDrop: true, rejectReason: null } : { allowDrop: false, rejectReason: "inside_quote_run" };
    case "quote_before":
      return sourceType === "callout" ? { allowDrop: false, rejectReason: "quote_boundary" } : { allowDrop: true, rejectReason: null };
    case "quote_after":
      return sourceType === "blockquote" ? { allowDrop: true, rejectReason: null } : { allowDrop: false, rejectReason: "quote_boundary" };
    default:
      return { allowDrop: true, rejectReason: null };
  }
}
function getImmediateLineText(doc, lineNumber) {
  if (lineNumber < 1 || lineNumber > doc.lines) return null;
  return doc.line(lineNumber).text;
}
function getActiveLineMap(doc, options) {
  var _a;
  return (_a = options.lineMap) != null ? _a : getLineMap(doc, { tabSize: options.tabSize });
}
function prevNonEmpty(doc, lineNumber, lineMap) {
  if (doc.lines <= 0) return null;
  const clampedLine = Math.max(1, Math.min(doc.lines, lineNumber));
  const prev = lineMap.prevNonEmpty[clampedLine];
  return prev > 0 ? prev : null;
}
function nextNonEmpty(doc, lineNumber, lineMap) {
  if (doc.lines <= 0) return null;
  const clampedLine = Math.max(1, Math.min(doc.lines, lineNumber));
  const next = lineMap.nextNonEmpty[clampedLine];
  return next > 0 ? next : null;
}
function findEnclosingListBlock(doc, lineNumber, options) {
  if (lineNumber < 1 || lineNumber > doc.lines) return null;
  const lineMap = getActiveLineMap(doc, options);
  const radius = 8;
  const minLine = Math.max(1, lineNumber - radius);
  const maxLine = Math.min(doc.lines, lineNumber + radius);
  let best = null;
  for (let ln = minLine; ln <= maxLine; ln++) {
    const meta = getLineMetaAt(lineMap, ln);
    if (meta && !meta.isList) continue;
    const block = detectBlock(doc, ln, { tabSize: lineMap.tabSize });
    if (!block || block.type !== "list-item") continue;
    const blockStart = block.lines.startLine;
    const blockEnd = block.lines.endLine;
    if (lineNumber < blockStart || lineNumber > blockEnd) continue;
    if (!best || block.lines.endLine - block.lines.startLine > best.lines.endLine - best.lines.startLine) {
      best = block;
    }
  }
  return best;
}
function isTableBlockStartAtLine(doc, lineNumber, options) {
  if (lineNumber < 1 || lineNumber > doc.lines) return false;
  const block = detectBlock(doc, lineNumber, options);
  return !!block && block.type === "table" && block.lines.startLine === lineNumber;
}
function isHorizontalRuleAtLine(doc, lineNumber, options) {
  if (lineNumber < 1 || lineNumber > doc.lines) return false;
  const block = detectBlock(doc, lineNumber, options);
  if (block) {
    return block.type === "hr" && block.lines.startLine === lineNumber;
  }
  return isHorizontalRuleLine(doc.line(lineNumber).text);
}
function isCalloutAfterBoundary(doc, prevImmediateLine, nextIsQuoteLike, options) {
  if (prevImmediateLine < 1 || prevImmediateLine > doc.lines) return false;
  if (nextIsQuoteLike) return false;
  const prevBlock = detectBlock(doc, prevImmediateLine, options);
  return !!prevBlock && prevBlock.type === "callout" && prevBlock.lines.endLine === prevImmediateLine;
}
function listSlotAt(doc, targetLineNumber, options) {
  if (doc.lines <= 0) return null;
  const lineMap = getActiveLineMap(doc, options);
  const candidates = [
    targetLineNumber - 1,
    targetLineNumber,
    targetLineNumber + 1,
    prevNonEmpty(doc, targetLineNumber - 1, lineMap),
    nextNonEmpty(doc, targetLineNumber, lineMap)
  ].filter((v) => typeof v === "number" && v >= 1 && v <= doc.lines);
  const seen = /* @__PURE__ */ new Set();
  let best = null;
  for (const line of candidates) {
    if (seen.has(line)) continue;
    seen.add(line);
    const lineMeta = getLineMetaAt(lineMap, line);
    if (lineMeta && !lineMeta.isList) continue;
    const block = findEnclosingListBlock(doc, line, {
      lineMap,
      tabSize: options.tabSize
    });
    if (!block) continue;
    const blockTopBoundary = block.lines.startLine;
    const blockBottomBoundary = block.lines.endLine + 1;
    const isInsideContainer = targetLineNumber > blockTopBoundary && targetLineNumber < blockBottomBoundary;
    if (!isInsideContainer) continue;
    if (!best || block.lines.endLine - block.lines.startLine > best.lines.endLine - best.lines.startLine) {
      best = block;
    }
  }
  if (!best) return null;
  return { type: "list-item", block: best };
}
function slotAt(doc, targetLineNumber, options) {
  const lineMap = getActiveLineMap(doc, options);
  const clampedTarget = Math.max(1, Math.min(doc.lines + 1, targetLineNumber));
  const prevImmediateLine = clampedTarget - 1;
  const nextImmediateLine = clampedTarget <= doc.lines ? clampedTarget : null;
  const prevMeta = getLineMetaAt(lineMap, prevImmediateLine);
  const nextMeta = nextImmediateLine === null ? null : getLineMetaAt(lineMap, nextImmediateLine);
  const prevImmediateText = prevMeta ? null : getImmediateLineText(doc, prevImmediateLine);
  const nextImmediateText = nextMeta || nextImmediateLine === null ? null : getImmediateLineText(doc, nextImmediateLine);
  const prevIsQuoteLike = prevMeta ? prevMeta.isQuote : isBlockquoteLine(prevImmediateText);
  const nextIsQuoteLike = nextMeta ? nextMeta.isQuote : isBlockquoteLine(nextImmediateText);
  const detectOptions = { tabSize: options.tabSize };
  const targetBlock = detectBlock(doc, clampedTarget, detectOptions);
  if (targetBlock && (targetBlock.type === "code-block" || targetBlock.type === "math-block") && clampedTarget > targetBlock.lines.startLine && clampedTarget <= targetBlock.lines.endLine) {
    return targetBlock.type === "math-block" ? "inside_math_block" : "inside_code_block";
  }
  if (isCalloutAfterBoundary(doc, prevImmediateLine, nextIsQuoteLike, detectOptions)) {
    return "callout_after";
  }
  if (nextImmediateLine !== null && isTableBlockStartAtLine(doc, nextImmediateLine, detectOptions)) {
    return "table_before";
  }
  if (nextImmediateLine !== null && isHorizontalRuleAtLine(doc, nextImmediateLine, detectOptions)) {
    return "hr_before";
  }
  if (prevIsQuoteLike && nextIsQuoteLike) {
    return "inside_quote_run";
  }
  if (!prevIsQuoteLike && nextIsQuoteLike) {
    return "quote_before";
  }
  if (prevIsQuoteLike && !nextIsQuoteLike) {
    return "quote_after";
  }
  const listContext = listSlotAt(doc, clampedTarget, { lineMap, tabSize: options.tabSize });
  if (listContext) {
    return "inside_list";
  }
  return "outside";
}
function canDropAt(doc, sourceBlock, targetLineNumber, options) {
  var _a;
  const lineMap = (_a = options.lineMap) != null ? _a : getLineMap(doc, { tabSize: options.tabSize });
  const slotContext = slotAt(doc, targetLineNumber, { lineMap, tabSize: options.tabSize });
  return resolveInsertionRule({
    sourceType: sourceBlock.type,
    slotContext
  });
}
function normalizeLineRange(docLines, startLine, endLine) {
  if (docLines <= 0) {
    return { startLine: 1, endLine: 1 };
  }
  const safeStart = Math.max(1, Math.min(docLines, Math.min(startLine, endLine)));
  const safeEnd = Math.max(1, Math.min(docLines, Math.max(startLine, endLine)));
  return { startLine: safeStart, endLine: safeEnd };
}
function mergeLineRanges(docLines, ranges) {
  const normalized = ranges.map((range) => normalizeLineRange(docLines, range.startLine, range.endLine)).sort((a, b) => a.startLine - b.startLine || a.endLine - b.endLine);
  const merged = [];
  for (const range of normalized) {
    const last = merged[merged.length - 1];
    if (!last || range.startLine > last.endLine + 1) {
      merged.push({ ...range });
      continue;
    }
    if (range.endLine > last.endLine) {
      last.endLine = range.endLine;
    }
  }
  return merged;
}
function isLineNumberInRanges(line, ranges) {
  for (const range of ranges) {
    if (line >= range.startLine && line <= range.endLine) return true;
  }
  return false;
}
function blockKey(block) {
  return `${block.lines.startLine}:${block.lines.endLine}`;
}
function selectOne(block) {
  return { blocks: [block] };
}
function selectBlocks(blocks) {
  const sorted = [...blocks].sort(
    (a, b) => a.lines.startLine - b.lines.startLine || a.lines.endLine - b.lines.endLine
  );
  return { blocks: sorted };
}
function addBlocks(selection, blocks) {
  const map = new Map(selection.blocks.map((b) => [blockKey(b), b]));
  for (const block of blocks) {
    map.set(blockKey(block), block);
  }
  return selectBlocks([...map.values()]);
}
function removeBlocks(selection, blocks) {
  const remove = new Set(blocks.map(blockKey));
  return selectBlocks(selection.blocks.filter((b) => !remove.has(blockKey(b))));
}
function hasBlock(selection, block) {
  const key = blockKey(block);
  return selection.blocks.some((b) => blockKey(b) === key);
}
function selectionLineRanges(docLines, selection) {
  return mergeLineRanges(
    docLines,
    selection.blocks.map((block) => block.lines)
  );
}
function moveSelectionLineRanges(doc, selection) {
  const ranges = [];
  for (const range of selectionLineRanges(doc.lines, selection)) {
    const previous = ranges[ranges.length - 1];
    if (previous && doc.sliceString(doc.line(previous.endLine).to, doc.line(range.startLine).from).trim() === "") {
      previous.endLine = range.endLine;
    } else {
      ranges.push(range);
    }
  }
  return ranges;
}
function isListSelection(params) {
  var _a;
  const { doc, source, parse, ranges } = params;
  if (((_a = source.blocks[0]) == null ? void 0 : _a.type) !== "list-item") return false;
  for (const range of ranges) {
    let foundContent = false;
    for (let lineNumber = range.startLine; lineNumber <= range.endLine; lineNumber++) {
      const text = doc.line(lineNumber).text;
      if (text.trim().length === 0) continue;
      foundContent = true;
      if (!isListLine(parse(text))) return false;
    }
    if (!foundContent) return false;
  }
  return true;
}
function selfDrop(params) {
  var _a;
  const { doc, source, targetLineNumber, parseLineWithQuote: parse, lineMap, position, tabSize, indentUnit } = params;
  const sourceBlock = source.blocks[0];
  if (!sourceBlock) {
    return { inSelfRange: false, allowInPlaceIndentChange: false, rejectReason: "self_range_blocked" };
  }
  const sourceRanges = selectionLineRanges(doc.lines, source);
  if (sourceRanges.length === 0) {
    return { inSelfRange: false, allowInPlaceIndentChange: false };
  }
  const effectiveSourceRange = {
    startLine: sourceRanges[0].startLine,
    endLine: sourceRanges[sourceRanges.length - 1].endLine
  };
  const inSelectedRange = isLineNumberInRanges(targetLineNumber, sourceRanges);
  const inSelfRange = inSelectedRange || targetLineNumber === effectiveSourceRange.endLine + 1;
  if (!inSelfRange) {
    return { inSelfRange: false, allowInPlaceIndentChange: false };
  }
  if (!position) {
    return {
      inSelfRange: true,
      allowInPlaceIndentChange: false,
      rejectReason: "self_range_blocked"
    };
  }
  const targetIndentWidth = dropIndentWidth(position, { tabSize, indentUnit });
  const hasListIntent = ((_a = position.parent) == null ? void 0 : _a.type) === "list-item" || sourceBlock.type === "list-item";
  if (!hasListIntent) {
    return {
      inSelfRange: true,
      allowInPlaceIndentChange: false,
      rejectReason: "self_range_blocked"
    };
  }
  if (!isListSelection({ doc, source, parse, ranges: sourceRanges })) {
    return {
      inSelfRange: true,
      allowInPlaceIndentChange: false,
      rejectReason: "self_range_blocked"
    };
  }
  const sourceLineNumber = effectiveSourceRange.startLine;
  const sourceLineMeta = lineMap ? getLineMetaAt(lineMap, sourceLineNumber) : null;
  if (sourceLineMeta && !sourceLineMeta.isList) {
    return {
      inSelfRange: true,
      allowInPlaceIndentChange: false,
      rejectReason: "self_range_blocked"
    };
  }
  const sourceParsed = parse(doc.line(sourceLineNumber).text);
  if (!isListLine(sourceParsed)) {
    return {
      inSelfRange: true,
      allowInPlaceIndentChange: false,
      rejectReason: "self_range_blocked"
    };
  }
  const sourceIndent = sourceParsed.indent.width;
  const isAfterSelf = targetLineNumber === effectiveSourceRange.endLine + 1;
  const isSameLine = targetLineNumber === effectiveSourceRange.startLine;
  if (isAfterSelf && position.parent && isLineNumberInRanges(position.parent.lines.startLine, sourceRanges) && targetIndentWidth > sourceIndent) {
    return {
      inSelfRange: true,
      allowInPlaceIndentChange: false,
      rejectReason: "self_embedding",
      targetIndentWidth
    };
  }
  const allowInPlaceIndentChange = isAfterSelf && targetIndentWidth !== sourceIndent || isSameLine && targetIndentWidth !== sourceIndent || !isAfterSelf && targetIndentWidth < sourceIndent;
  if (!allowInPlaceIndentChange) {
    return {
      inSelfRange: true,
      allowInPlaceIndentChange: false,
      rejectReason: "self_range_blocked",
      targetIndentWidth
    };
  }
  return {
    inSelfRange: true,
    allowInPlaceIndentChange: true,
    targetIndentWidth
  };
}
function resolveInsertionChange(doc, targetLineNumber, insertText, options) {
  var _a;
  if (targetLineNumber <= doc.lines) {
    return {
      pos: doc.line(targetLineNumber).from,
      text: insertText
    };
  }
  const normalized = insertText.endsWith("\n") ? insertText.slice(0, -1) : insertText;
  if (!normalized.length) {
    return { pos: doc.length, text: normalized };
  }
  const lengthAfterDelete = (_a = options == null ? void 0 : options.lengthAfterDelete) != null ? _a : doc.length;
  if (lengthAfterDelete <= 0) {
    return { pos: 0, text: normalized };
  }
  return {
    pos: doc.length,
    text: `
${normalized}`
  };
}
function resolveDeleteRange(doc, sourceFrom, sourceTo) {
  if (sourceTo < doc.length) {
    return {
      from: sourceFrom,
      to: Math.min(sourceTo + 1, doc.length)
    };
  }
  if (sourceFrom > 0) {
    return {
      from: sourceFrom - 1,
      to: sourceTo
    };
  }
  return {
    from: sourceFrom,
    to: sourceTo
  };
}
function getSourceListBase(lines, parse) {
  for (const line of lines) {
    const parsed = parse(line);
    if (isListLine(parsed)) {
      return { indentWidth: parsed.indent.width, indentRaw: parsed.indent.raw };
    }
  }
  return null;
}
function relevelListText(params) {
  const { sourceContent, parse, formatIndentFn, targetIndentWidth } = params;
  const lines = sourceContent.split("\n");
  const sourceBase = getSourceListBase(lines, parse);
  if (!sourceBase) return sourceContent;
  const delta = targetIndentWidth - sourceBase.indentWidth;
  if (delta === 0) return sourceContent;
  return lines.map((line) => {
    if (line.trim().length === 0) return line;
    const parsed = parse(line);
    const markerText = parsed.marker && parsed.marker.kind === "list" ? parsed.marker.text : "";
    const afterIndent = markerText + parsed.body;
    if (!isListLine(parsed)) {
      if (parsed.indent.width >= sourceBase.indentWidth) {
        const newIndent2 = formatIndentFn(sourceBase.indentRaw, Math.max(0, parsed.indent.width + delta));
        return `${parsed.quote.prefix}${newIndent2}${afterIndent}`;
      }
      return line;
    }
    const newIndent = formatIndentFn(sourceBase.indentRaw, Math.max(0, parsed.indent.width + delta));
    return `${parsed.quote.prefix}${newIndent}${markerText}${parsed.body}`;
  }).join("\n");
}
function insertTextForMove(params) {
  var _a;
  const { sourceBlock, sourceContent, position, tabSize, indentUnit } = params;
  const parse = (line) => parseLine(line, tabSize);
  let text = sourceContent;
  const nestList = sourceBlock.type === "list-item" || ((_a = position.parent) == null ? void 0 : _a.type) === "list-item";
  if (sourceBlock.type !== "blockquote" && nestList) {
    const targetIndentWidth = dropIndentWidth(position, { tabSize, indentUnit });
    text = relevelListText({
      sourceContent: text,
      parse,
      formatIndentFn: (sample, width) => formatIndent(width, tabSize, sample),
      targetIndentWidth
    });
  }
  return text.endsWith("\n") ? text : `${text}
`;
}
function reject(reason) {
  return { type: "reject", reason };
}
function renumberList(doc, parse, line) {
  if (line < 1 || line > doc.lines) return [];
  const at = (n2) => {
    const p = parse(doc.line(n2).text);
    if (!isListLine(p) || listMarkerType(p) !== "ordered") return null;
    return { indent: p.indent.width, quote: p.quote.depth, p };
  };
  let seed = at(line);
  if (!seed && line > 1) seed = at(line - 1);
  if (!seed && line < doc.lines) seed = at(line + 1);
  if (!seed) return [];
  let start = line;
  while (start > 1) {
    const prev = at(start - 1);
    if (!prev || prev.indent !== seed.indent || prev.quote !== seed.quote) break;
    start -= 1;
  }
  let end = line;
  while (end < doc.lines) {
    const next = at(end + 1);
    if (!next || next.indent !== seed.indent || next.quote !== seed.quote) break;
    end += 1;
  }
  const changes = [];
  let n = 1;
  for (let i = start; i <= end; i++) {
    const row = at(i);
    if (!row) continue;
    const lineObj = doc.line(i);
    const marker = listMarkerText(row.p);
    const from = lineObj.from + row.p.quote.prefix.length + row.p.indent.raw.length;
    const to = from + marker.length;
    const insert = `${n}. `;
    if (marker !== insert) {
      changes.push({ from, to, insert });
    }
    n += 1;
  }
  return changes;
}
function renumberRunsNear(doc, parse, anchors) {
  const changes = [];
  const seen = /* @__PURE__ */ new Set();
  for (const anchor of anchors) {
    for (const c of renumberList(doc, parse, anchor)) {
      const key = `${c.from}:${c.to}:${c.insert}`;
      if (seen.has(key)) continue;
      seen.add(key);
      changes.push(c);
    }
  }
  return changes;
}
function buildPosMapper(changes, originalLength) {
  const sorted = [...changes].sort((a, b) => a.from - b.from);
  const segments = [];
  let m = 0;
  let o = 0;
  for (const c of sorted) {
    if (c.from > o) {
      segments.push({ mStart: m, oStart: o, len: c.from - o, insert: false });
      m += c.from - o;
    }
    if (c.insert.length > 0) {
      segments.push({ mStart: m, oStart: c.from, len: c.insert.length, insert: true });
      m += c.insert.length;
    }
    o = c.to;
  }
  if (o < originalLength) {
    const len = originalLength - o;
    segments.push({ mStart: m, oStart: o, len, insert: false });
    m += len;
  }
  const deleted = sorted.filter((c) => c.to > c.from);
  const findSegment = (mPos) => {
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      if (mPos >= s.mStart && mPos < s.mStart + s.len) return i;
    }
    return -1;
  };
  return {
    forward: (pos) => {
      for (const c of deleted) {
        if (pos >= c.from && pos < c.to) return null;
      }
      for (const s of segments) {
        if (s.insert) continue;
        if (pos >= s.oStart && pos < s.oStart + s.len) return s.mStart + (pos - s.oStart);
      }
      return m;
    },
    backward: (pos) => {
      const i = findSegment(pos);
      if (i >= 0) {
        const s = segments[i];
        return s.insert ? "insert" : s.oStart + (pos - s.mStart);
      }
      const last = segments[segments.length - 1];
      return last ? last.insert ? "insert" : last.oStart + last.len : pos;
    }
  };
}
function stringDoc(text) {
  const parts = text.length === 0 ? [""] : text.split("\n");
  const starts = [0];
  for (let i = 0; i < parts.length - 1; i++) {
    starts.push(starts[i] + parts[i].length + 1);
  }
  const lineCount = parts.length;
  const line = (n) => {
    if (n < 1 || n > lineCount) {
      throw new Error(`stringDoc.line: ${n} not in 1..${lineCount}`);
    }
    const from = starts[n - 1];
    const to = n < lineCount ? starts[n] - 1 : text.length;
    return { text: text.slice(from, to), from, to };
  };
  return {
    lines: lineCount,
    length: text.length,
    line,
    lineAt: (pos) => {
      const p = Math.max(0, Math.min(text.length, pos));
      for (let i = lineCount; i >= 1; i--) {
        if (starts[i - 1] <= p) return { number: i };
      }
      return { number: 1 };
    },
    sliceString: (from, to) => text.slice(from, to)
  };
}
function captureMoveSource(doc, selection) {
  const ranges = moveSelectionLineRanges(doc, selection);
  if (ranges.length === 0) return null;
  const segments = ranges.map((range) => {
    const start = doc.line(range.startLine);
    const end = doc.line(range.endLine);
    const deleteRange = resolveDeleteRange(doc, start.from, end.to);
    return {
      lines: range,
      from: start.from,
      to: end.to,
      deleteFrom: deleteRange.from,
      deleteTo: deleteRange.to
    };
  });
  const content = segments.map((s) => doc.sliceString(s.from, s.to)).join("\n");
  const first = ranges[0];
  const last = ranges[ranges.length - 1];
  return {
    block: {
      type: selection.blocks[0].type,
      lines: { startLine: first.startLine, endLine: last.endLine }
    },
    payload: { content, ranges, segments }
  };
}
function moveTx(params) {
  const { sourceDoc, plan } = params;
  const targetDoc = plan.position.doc;
  const parse = (text) => parseLine(text, plan.tabSize);
  const insertText = insertTextForMove({
    doc: targetDoc,
    sourceBlock: plan.captured.block,
    targetLineNumber: plan.position.line,
    sourceContent: plan.captured.payload.content,
    position: plan.position,
    tabSize: plan.tabSize,
    indentUnit: plan.indentUnit
  });
  if (!insertText.length) return reject("no_insert_text");
  if (sourceDoc !== targetDoc) {
    const insert = geometryInsert(targetDoc, plan.position.line, insertText);
    const del = geometryDelete(plan.captured.payload);
    return [compileDocEdit(targetDoc, insert, parse), compileDocEdit(sourceDoc, del, parse)];
  }
  const geometry = geometrySameDoc({
    doc: targetDoc,
    payload: plan.captured.payload,
    targetLine: plan.position.line,
    insertText,
    allowInPlace: plan.allowIndent
  });
  if ("type" in geometry) return geometry;
  return [compileDocEdit(targetDoc, geometry, parse)];
}
function compileDocEdit(doc, geometry, parse) {
  if (geometry.length === 0) {
    return { doc, changes: [] };
  }
  const changes = sortChanges(geometry);
  const edited = stringDoc(applyChanges(doc, changes));
  const anchors = renumberAnchors(doc, changes, edited, parse);
  const renumber = renumberRunsNear(edited, parse, anchors);
  if (renumber.length === 0) {
    return { doc, changes };
  }
  return { doc, changes: composeOnOriginal(doc, changes, renumber) };
}
function renumberAnchors(doc, geometry, edited, parse) {
  const sorted = [...geometry].sort((a, b) => a.from - b.from);
  const mapper = buildPosMapper(sorted, doc.length);
  const anchors = /* @__PURE__ */ new Set();
  const addRow = (mPos) => {
    const p = Math.max(0, Math.min(edited.length, mPos));
    anchors.add(edited.lineAt(p).number);
  };
  for (const c of sorted) {
    if (c.insert.length > 0) {
      const start = c.from + editedDeltaBefore(sorted, c.from);
      const end = start + c.insert.length;
      const first = firstContentLine(c.insert);
      const last = lastContentLine(c.insert);
      if (start > 0 && isOrderedListItem(parse(first))) {
        const above = parse(lineTextAt(edited, start - 1));
        if (sameListRun(parse(first), above)) addRow(start - 1);
      }
      if (end < edited.length && isOrderedListItem(parse(last))) {
        const below = parse(lineTextAt(edited, end));
        if (sameListRun(parse(last), below)) addRow(end);
      }
    }
    if (c.to > c.from) {
      const after = mapper.forward(c.to);
      if (c.from > 0) {
        const before = mapper.forward(c.from - 1);
        if (before !== null) {
          const r1 = parse(lineTextAt(edited, before));
          const lastDeleted = parse(lineTextAt(doc, c.to - 1));
          if (isOrderedListItem(lastDeleted) && sameListRun(r1, lastDeleted)) addRow(before);
          if (after !== null && sameListRun(r1, parse(lineTextAt(edited, after)))) addRow(before);
        }
      }
      if (after !== null) {
        const r2 = parse(lineTextAt(edited, after));
        const firstDeleted = parse(lineTextAt(doc, c.from));
        if (isOrderedListItem(firstDeleted) && sameListRun(firstDeleted, r2)) addRow(after);
      }
    }
  }
  return [...anchors];
}
function lineTextAt(doc, pos) {
  return doc.line(doc.lineAt(pos).number).text;
}
function composeOnOriginal(doc, geometry, renumber) {
  var _a;
  const sorted = [...geometry].sort((a, b) => a.from - b.from);
  const mapper = buildPosMapper(sorted, doc.length);
  let insert = null;
  let insertStart = 0;
  let insertEnd = 0;
  for (const c of sorted) {
    if (c.insert.length > 0) {
      insert = c;
      insertStart = c.from + editedDeltaBefore(sorted, c.from);
      insertEnd = insert.to;
      break;
    }
  }
  let insertText = (_a = insert == null ? void 0 : insert.insert) != null ? _a : "";
  const mapped = [];
  for (const r of renumber) {
    const from = mapper.backward(r.from);
    const to = mapper.backward(r.to);
    if (insert && from === "insert" && to === "insert") {
      const offA = r.from - insertStart;
      const offB = r.to - insertStart;
      insertText = insertText.slice(0, offA) + r.insert + insertText.slice(offB);
    } else if (typeof from === "number" && typeof to === "number") {
      if (insert && insert.from === insert.to && from === insert.from) {
        insertText = insertText + r.insert;
        insertEnd = Math.max(insertEnd, to);
      } else {
        mapped.push({ from, to, insert: r.insert });
      }
    }
  }
  const out = [];
  for (const c of sorted) {
    if (c === insert) {
      out.push({ from: insert.from, to: insertEnd, insert: insertText });
    } else {
      out.push(c);
    }
  }
  return sortChanges([...out, ...mapped]);
}
function editedDeltaBefore(sorted, from) {
  let delta = 0;
  for (const c of sorted) {
    if (c.from >= from) break;
    delta += c.insert.length - (c.to - c.from);
  }
  return delta;
}
function firstContentLine(text) {
  for (const line of text.split("\n")) {
    if (line.trim().length > 0) return line;
  }
  return "";
}
function lastContentLine(text) {
  const lines = text.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].trim().length > 0) return lines[i];
  }
  return "";
}
function isOrderedListItem(p) {
  return isListLine(p) && listMarkerType(p) === "ordered";
}
function sameListRun(a, b) {
  return isListLine(a) && isListLine(b) && a.indent.width === b.indent.width && a.quote.depth === b.quote.depth;
}
function applyChanges(doc, changes) {
  let out = "";
  let pos = 0;
  for (const c of [...changes].sort((a, b) => a.from - b.from)) {
    out += doc.sliceString(pos, c.from) + c.insert;
    pos = c.to;
  }
  return out + doc.sliceString(pos, doc.length);
}
function geometryInsert(doc, targetLine, insertText) {
  const insertion = resolveInsertionChange(doc, targetLine, insertText, {
    lengthAfterDelete: doc.length
  });
  return [{ from: insertion.pos, to: insertion.pos, insert: insertion.text }];
}
function geometryDelete(payload) {
  return payload.segments.map((s) => ({
    from: s.deleteFrom,
    to: s.deleteTo,
    insert: ""
  }));
}
function geometrySameDoc(params) {
  const { doc, payload, targetLine, insertText, allowInPlace } = params;
  const deletedLen = payload.segments.reduce((sum, s) => sum + (s.deleteTo - s.deleteFrom), 0);
  const insertion = resolveInsertionChange(doc, targetLine, insertText, {
    lengthAfterDelete: doc.length - deletedLen
  });
  if (payload.segments.some((s) => insertion.pos > s.deleteFrom && insertion.pos < s.deleteTo)) {
    return reject("insertion_inside_deleted_range");
  }
  const first = payload.segments[0];
  if (allowInPlace && insertion.pos === first.deleteFrom) {
    return [
      {
        from: first.deleteFrom,
        to: first.deleteTo,
        insert: insertion.text
      }
    ];
  }
  return [{ from: insertion.pos, to: insertion.pos, insert: insertion.text }, ...geometryDelete(payload)];
}
function sortChanges(changes) {
  const key = (c) => `${c.from}:${c.to}:${c.insert}`;
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const c of [...changes].sort((a, b) => b.from - a.from || b.to - a.to)) {
    const k = key(c);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(c);
  }
  return out;
}
function planMove(input) {
  var _a, _b, _c;
  const targetDoc = input.position.doc;
  const captured = (_a = input.captured) != null ? _a : captureMoveSource(input.sourceDoc, input.selection);
  if (!captured) return { type: "reject", reason: "empty_selection" };
  const line = Math.max(1, Math.min(targetDoc.lines + 1, input.position.line));
  const position = {
    doc: targetDoc,
    line,
    parent: input.position.parent
  };
  const lineMap = getLineMap(targetDoc, { tabSize: input.tabSize });
  const decision = canDropAt(targetDoc, captured.block, line, {
    lineMap,
    tabSize: input.tabSize
  });
  if (!decision.allowDrop) {
    return {
      type: "reject",
      reason: (_b = decision.rejectReason) != null ? _b : "container_policy"
    };
  }
  let allowIndent = false;
  if (input.sourceDoc === targetDoc) {
    const parse = (text) => parseLine(text, input.tabSize);
    const self = selfDrop({
      doc: targetDoc,
      source: selectOne(captured.block),
      targetLineNumber: line,
      parseLineWithQuote: parse,
      lineMap,
      position,
      tabSize: input.tabSize,
      indentUnit: input.indentUnit
    });
    if (self.inSelfRange && !self.allowInPlaceIndentChange) {
      return {
        type: "reject",
        reason: (_c = self.rejectReason) != null ? _c : "self_range_blocked"
      };
    }
    allowIndent = self.allowInPlaceIndentChange;
  }
  return {
    type: "ok",
    value: {
      position,
      captured,
      allowIndent,
      tabSize: input.tabSize,
      indentUnit: input.indentUnit
    }
  };
}
function locateDropPosition(input) {
  var _a, _b;
  const { doc, selection, hitLine, belowMid: belowMid2, sourceIndentWidth, targetIndentWidth, tabSize, indentUnit } = input;
  const line = Math.max(1, Math.min(doc.lines + 1, belowMid2 ? hitLine + 1 : hitLine));
  if (indentUnit <= 0) {
    return { doc, line, parent: null };
  }
  const requested = quantizeIndent(targetIndentWidth, indentUnit);
  const sourceIndent = quantizeIndent(sourceIndentWidth, indentUnit);
  const minimum = sourceIndent - indentUnit;
  const want = Math.max(requested, minimum);
  const sameDoc = input.sourceDoc === void 0 || input.sourceDoc === doc;
  const liftFromParent = input.listGripTargeting && sameDoc && requested < sourceIndent;
  if (want <= 0 && !liftFromParent) return { doc, line, parent: null };
  const lineMap = getLineMap(doc, { tabSize });
  const source = selection.blocks[0];
  if (liftFromParent && (source == null ? void 0 : source.type) === "list-item") {
    const parentLine2 = lineMap.listParentLine[source.lines.startLine];
    const endLine = lineMap.listSubtreeEndLine[parentLine2];
    if (parentLine2 > 0 && line > parentLine2 && line <= endLine + 1 && selection.blocks.every(
      (block) => block.type === "list-item" && lineMap.listParentLine[block.lines.startLine] === parentLine2
    )) {
      const outerLine = lineMap.listParentLine[parentLine2];
      const parent2 = outerLine > 0 ? listItemAt(doc, outerLine, tabSize) : null;
      return { doc, line: endLine + 1, parent: parent2 };
    }
  }
  if (want <= 0) return { doc, line, parent: null };
  const sourceLines = sameDoc ? selectionLineRanges(doc.lines, selection) : [];
  const hovered = input.listGripTargeting ? getLineMetaAt(lineMap, hitLine) : null;
  if (hovered == null ? void 0 : hovered.isList) {
    const childIndent = hovered.indentWidth + indentUnit;
    if (requested >= childIndent && childIndent >= minimum && !isLineNumberInRanges(hitLine, sourceLines)) {
      const parent2 = listItemAt(doc, hitLine, tabSize);
      if (parent2) return { doc, line: parent2.lines.endLine + 1, parent: parent2 };
    }
  }
  if (line <= 1) return { doc, line, parent: null };
  const above = line - 1;
  let parentLine = listLineAtOrAbove(lineMap, above);
  if (parentLine === null || lineMap.listSubtreeEndLine[parentLine] < above) {
    return { doc, line, parent: null };
  }
  const desiredParentIndent = want - indentUnit;
  while (parentLine > 0) {
    const meta = getLineMetaAt(lineMap, parentLine);
    if (!(meta == null ? void 0 : meta.isList)) {
      parentLine = 0;
      break;
    }
    if (sameDoc && isLineNumberInRanges(parentLine, sourceLines)) {
      parentLine = (_a = lineMap.listParentLine[parentLine]) != null ? _a : 0;
      continue;
    }
    if (meta.indentWidth > desiredParentIndent) {
      parentLine = (_b = lineMap.listParentLine[parentLine]) != null ? _b : 0;
      continue;
    }
    break;
  }
  if (parentLine <= 0) {
    return { doc, line, parent: null };
  }
  const parent = listItemAt(doc, parentLine, tabSize);
  return { doc, line, parent };
}
function quantizeIndent(width, indentUnit) {
  if (!(width > 0) || !(indentUnit > 0)) return 0;
  return Math.max(0, Math.round(width / indentUnit) * indentUnit);
}
function listItemAt(doc, listHeadLine, tabSize) {
  const block = detectBlock(doc, listHeadLine, { tabSize });
  if (!block || block.type !== "list-item") return null;
  return block;
}
function dropIndentWidth(position, options) {
  var _a, _b;
  if (((_a = position.parent) == null ? void 0 : _a.type) === "list-item") {
    const lineMap = getLineMap(position.doc, { tabSize: options.tabSize });
    const meta = getLineMetaAt(lineMap, position.parent.lines.startLine);
    const base = (_b = meta == null ? void 0 : meta.indentWidth) != null ? _b : 0;
    return base + options.indentUnit;
  }
  return 0;
}
function listLevel(lineText, tabSize, indentUnit) {
  var _a;
  if (!Number.isFinite(indentUnit) || indentUnit <= 0) {
    throw new RangeError("md-dragger: indentUnit must be finite and greater than zero");
  }
  const parsed = parseLine(lineText, tabSize);
  if (((_a = parsed.marker) == null ? void 0 : _a.kind) !== "list" || parsed.quote.prefix.length > 0) return 0;
  const level = Math.round(parsed.indent.width / indentUnit);
  if (!Number.isFinite(level)) throw new RangeError("md-dragger: list level must be finite");
  return level;
}
var NO_SNAP_REASONS = /* @__PURE__ */ new Set(["self_range_blocked", "self_embedding"]);
var SNAP_RADIUS = 4;
function snapDrop(input) {
  const { raw, sourceDoc, selection, sourceIndentWidth, targetIndentWidth, tabSize, indentUnit } = input;
  const doc = raw.doc;
  const seam = raw.line;
  const maxLine = doc.lines + 1;
  const plan = (position) => planMove({ sourceDoc, selection, position, tabSize, indentUnit });
  const rawPlan = plan(raw);
  if (rawPlan.type === "ok" || NO_SNAP_REASONS.has(rawPlan.reason)) return raw;
  const candidates = [];
  const push = (line) => {
    if (line < 1 || line > maxLine || candidates.includes(line)) return;
    candidates.push(line);
  };
  for (const probe of [seam, seam - 1]) {
    const block = detectBlock(doc, probe, { tabSize });
    if (!block) continue;
    push(block.lines.startLine);
    push(block.lines.endLine + 1);
  }
  for (let d = 1; d <= SNAP_RADIUS; d++) {
    push(seam - d);
    push(seam + d);
  }
  const byDistance = [...candidates].sort((a, b) => Math.abs(a - seam) - Math.abs(b - seam) || b - a);
  for (const line of byDistance) {
    const position = locateDropPosition({
      doc,
      sourceDoc,
      selection,
      hitLine: line,
      belowMid: false,
      sourceIndentWidth,
      targetIndentWidth,
      tabSize,
      indentUnit
    });
    const planned = plan(position);
    if (planned.type === "ok" || NO_SNAP_REASONS.has(planned.reason)) return position;
  }
  return raw;
}
function contains(x, y, width, height) {
  return x >= 0 && y >= 0 && x <= width && y <= height;
}
function pointInViewport(origin, clientX, clientY, screenX, screenY, viewports) {
  if (origin && contains(clientX, clientY, origin.width, origin.height)) {
    return { viewport: origin, x: clientX, y: clientY };
  }
  for (const viewport of viewports) {
    if (origin && viewport.id === origin.id) continue;
    const x = screenX - viewport.left;
    const y = screenY - viewport.top;
    if (!contains(x, y, viewport.width, viewport.height)) continue;
    return { viewport, x, y };
  }
  if (!origin) return null;
  return { viewport: origin, x: clientX, y: clientY };
}
function selectionFromOutputs(outputs) {
  let selection = null;
  for (const output of outputs) {
    if (output.type === "selection_changed" || output.type === "drag_source_changed" || output.type === "drag_over") {
      selection = output.selection;
    } else if (output.type === "cancelled" || output.type === "terminal" || output.type === "dropped") {
      selection = null;
    }
  }
  return selection;
}
function dropSeamState(outputs, doc) {
  let position = null;
  let invalid = false;
  for (const output of outputs) {
    if (output.type === "drag_over") {
      const onView = output.drop.position && output.drop.position.doc === doc ? output.drop.position : null;
      position = onView;
      invalid = onView !== null && output.drop.rejectReason != null;
    } else if (output.type === "dropped" || output.type === "cancelled" || output.type === "terminal") {
      position = null;
    }
  }
  return { position, invalid };
}
function dragSelectionDoc(outputs) {
  let doc = null;
  for (const output of outputs) {
    if (output.type === "drag_source_changed") {
      doc = output.sourceDoc;
    } else if (output.type === "drag_over") {
      doc = output.sourceDoc;
    } else if (output.type === "cancelled" || output.type === "terminal" || output.type === "dropped") {
      doc = null;
    }
  }
  return doc;
}
function samePointer(a, b) {
  return a.id === b.id;
}
function isPromiseLike(value) {
  return value !== void 0 && typeof value.then === "function";
}
var DEFAULT_GESTURE_CONFIG = {
  dragArmMs: 0,
  multiSelectMs: 500,
  dragStartMoveThresholdPx: 4,
  dragCancelMoveThresholdPx: 12,
  multiSelectEnabled: false
};
function notifyModules(modules, hook, ctx, result) {
  var _a, _b, _c, _d;
  for (const module2 of modules) {
    if (hook === "onDragEnd") {
      (_a = module2.onDragEnd) == null ? void 0 : _a.call(module2, ctx, result);
      continue;
    }
    if (hook === "onDragStart") (_b = module2.onDragStart) == null ? void 0 : _b.call(module2, ctx);
    else if (hook === "onDragMove") (_c = module2.onDragMove) == null ? void 0 : _c.call(module2, ctx);
    else if (hook === "onCancel") (_d = module2.onCancel) == null ? void 0 : _d.call(module2, ctx);
  }
}
var DefaultUx = class {
  constructor(deps) {
    this.deps = deps;
    this.disposables = [];
    this.pressSession = null;
    this.destroyed = false;
    var _a;
    this.modules = (_a = deps.modules) != null ? _a : [];
  }
  mount() {
    const input = this.deps.input;
    this.disposables.push(input.onPress((e) => this.handlePress(e)));
    this.disposables.push(input.onMove((e) => this.handleMove(e)));
    this.disposables.push(input.onRelease((e) => this.handleRelease(e)));
    if (input.onCancel) {
      this.disposables.push(input.onCancel((e) => this.handleCancel(e.pointer, e.releaseCapture)));
    }
    if (input.onEscape) {
      this.disposables.push(input.onEscape(() => this.runtime().clearSelectionOrCancel("keyboard_escape")));
    }
  }
  destroy() {
    var _a, _b, _c;
    this.destroyed = true;
    this.clearTimers();
    (_b = (_a = this.pressSession) == null ? void 0 : _a.releaseCapture) == null ? void 0 : _b.call(_a);
    this.pressSession = null;
    for (const module2 of this.modules) (_c = module2.destroy) == null ? void 0 : _c.call(module2);
    for (const dispose of this.disposables) dispose();
    this.disposables.length = 0;
  }
  runtime() {
    return this.deps.runtime;
  }
  cfg() {
    return this.deps.gestureConfig();
  }
  handlePress(input) {
    var _a, _b, _c;
    if (input.button !== void 0 && input.button !== 0) return;
    if (this.runtime().isCommitPending()) return;
    const lineNumber = this.deps.sourceLineFromInput(input);
    if (lineNumber === null) {
      this.runtime().clearSelectionOrCancel();
      return;
    }
    const block = detectBlock(this.deps.getDoc(), lineNumber, { tabSize: this.deps.tabSize });
    if (!block) return;
    if (this.runtime().isGestureActive()) {
      this.cancelPress("session_interrupted", input.pointer.type);
    } else {
      this.clearPress();
    }
    const cfg = this.cfg();
    const sessionId = this.runtime().createSessionId();
    const supplied = (_c = (_b = (_a = this.deps).selectionFromInput) == null ? void 0 : _b.call(_a, input, block)) != null ? _c : null;
    const selectOnPress = supplied !== null && "selectOnPress" in supplied;
    const suppliedSelection = selectOnPress ? supplied.selectOnPress : supplied;
    const usesSuppliedSelection = suppliedSelection !== null && suppliedSelection.blocks.length > 0;
    const selection = usesSuppliedSelection ? suppliedSelection : selectOne(block);
    const activateSelection = selectOnPress && usesSuppliedSelection;
    if (activateSelection) this.runtime().setSelection(selection);
    const existing = this.currentSelection();
    const canSweep = cfg.multiSelectEnabled && !usesSuppliedSelection;
    const pressedSelectedBlock = existing !== null && !usesSuppliedSelection && hasBlock(existing, block);
    if (existing && (activateSelection || pressedSelectedBlock && (canSweep || cfg.dragSelectionImmediately))) {
      const groupArmMs = canSweep ? Math.max(cfg.dragArmMs, cfg.multiSelectMs) : 0;
      const timer = groupArmMs > 0 ? this.deps.scheduler.setTimer(
        () => this.markSelectedDragReady(sessionId, input.pointer),
        groupArmMs
      ) : null;
      this.pressSession = this.makeSession({
        sessionId,
        pointer: input.pointer,
        start: input.point,
        anchorBlock: block,
        selection: existing,
        baseSelection: existing,
        ready: false,
        selectedDragCandidate: true,
        selectedDragReady: groupArmMs <= 0,
        armTimer: timer,
        multiSelectTimer: null,
        releaseCapture: input.releaseCapture
      });
      return;
    }
    if (existing && canSweep) {
      this.pressSession = this.makeSession({
        sessionId,
        pointer: input.pointer,
        start: input.point,
        anchorBlock: block,
        selection: existing,
        baseSelection: existing,
        ready: false,
        selectedDragCandidate: false,
        selectedDragReady: false,
        armTimer: null,
        multiSelectTimer: null,
        releaseCapture: input.releaseCapture
      });
      this.startToggleSweep(this.pressSession);
      return;
    }
    this.runtime().beginHold(sessionId, selection, input.pointer.type);
    if (canSweep) {
      const multiMs = Math.max(0, cfg.multiSelectMs);
      const armMs2 = Math.max(0, cfg.dragArmMs);
      const multiSelectTimer = multiMs > 0 ? this.deps.scheduler.setTimer(
        () => this.startRangeSweepIfCurrent(sessionId, input.pointer),
        multiMs
      ) : null;
      const armTimer2 = armMs2 > 0 ? this.deps.scheduler.setTimer(() => this.markReady(sessionId, input.pointer), armMs2) : null;
      this.pressSession = this.makeSession({
        sessionId,
        pointer: input.pointer,
        start: input.point,
        anchorBlock: block,
        selection,
        baseSelection: { blocks: [] },
        ready: armMs2 <= 0,
        selectedDragCandidate: false,
        selectedDragReady: false,
        armTimer: armTimer2,
        multiSelectTimer,
        releaseCapture: input.releaseCapture
      });
      if (armMs2 <= 0) this.runtime().markHoldReady(sessionId, input.pointer.type);
      if (multiMs <= 0) this.startRangeSweep(this.pressSession);
      return;
    }
    const armMs = Math.max(0, cfg.dragArmMs);
    const armTimer = armMs > 0 ? this.deps.scheduler.setTimer(() => this.markReady(sessionId, input.pointer), armMs) : null;
    this.pressSession = this.makeSession({
      sessionId,
      pointer: input.pointer,
      start: input.point,
      anchorBlock: block,
      selection,
      baseSelection: { blocks: [] },
      ready: armMs <= 0,
      selectedDragCandidate: false,
      selectedDragReady: false,
      armTimer,
      multiSelectTimer: null,
      releaseCapture: input.releaseCapture
    });
    if (armMs <= 0) this.markReady(sessionId, input.pointer);
  }
  handleMove(input) {
    var _a, _b;
    const session = this.pressSession;
    if (!session || !samePointer(session.pointer, input.pointer)) return;
    if (input.buttons === 0) {
      this.handleCancel(input.pointer);
      return;
    }
    if (this.runtime().isGestureActive()) {
      this.runtime().moveDrag(session.sessionId, input.point, input.pointer, input.pointer.type);
      this.emitModule("onDragMove", session, input.point, input.pointer);
      return;
    }
    const distance = distanceBetween(session.start, input.point);
    const cfg = this.cfg();
    if (session.selectedDragReady || session.selectedDragCandidate && cfg.dragSelectionImmediately) {
      if (distance < cfg.dragStartMoveThresholdPx) return;
      const state = this.runtime().state;
      if (state.type !== "selecting" || state.selection.selection.blocks.length === 0) return;
      (_a = input.claim) == null ? void 0 : _a.call(input);
      this.clearTimers();
      this.startDrag(session, state.selection.selection, input.point, input.pointer);
      return;
    }
    if (session.selectedDragCandidate && !session.toggleSweep && !session.rangeActive) {
      if (distance < cfg.dragStartMoveThresholdPx) return;
      this.startToggleSweep(session);
    }
    if (session.toggleSweep) {
      this.updateToggleSelection(session, input.point);
      return;
    }
    if (session.rangeActive) {
      this.updateRangeSelection(session, input.point);
      return;
    }
    if (!session.ready) {
      if (distance > cfg.dragCancelMoveThresholdPx) {
        this.cancelPress("press_cancelled", input.pointer.type);
      }
      return;
    }
    if (distance < cfg.dragStartMoveThresholdPx) return;
    (_b = input.claim) == null ? void 0 : _b.call(input);
    this.clearTimers();
    if (this.runtime().state.type === "holding") {
      this.runtime().markHoldReady(session.sessionId, input.pointer.type);
    }
    this.startDrag(session, session.selection, input.point, input.pointer);
  }
  handleRelease(input) {
    const session = this.pressSession;
    if (this.runtime().isGestureActive() && session && samePointer(session.pointer, input.pointer)) {
      const result = this.runtime().commitDrop(session.sessionId, input.point, input.pointer, input.pointer.type);
      if (isPromiseLike(result)) {
        void result.then((resolved) => {
          if (this.destroyed) return;
          this.emitModule("onDragEnd", session, input.point, input.pointer, resolved);
        });
      } else {
        this.emitModule("onDragEnd", session, input.point, input.pointer, result != null ? result : { kind: "rejected" });
      }
      this.pressSession = null;
      return;
    }
    if (!(session && samePointer(session.pointer, input.pointer))) return;
    if (session.rangeActive || session.toggleSweep) {
      this.clearPress();
      return;
    }
    if (session.selectedDragCandidate && !session.selectedDragReady) {
      const next = removeBlocks(session.baseSelection, [session.anchorBlock]);
      if (next.blocks.length === 0) this.runtime().clearSelection();
      else this.runtime().setSelection(next);
      this.clearPress();
      return;
    }
    if (session.selectedDragCandidate) {
      this.clearPress();
      return;
    }
    this.cancelPress("press_cancelled", input.pointer.type);
  }
  handleCancel(pointer, releaseCapture) {
    const session = this.pressSession;
    releaseCapture == null ? void 0 : releaseCapture();
    if (this.runtime().isGestureActive()) {
      if (session) {
        this.emitModule("onCancel", session, session.start, pointer);
      }
      this.runtime().cancel("pointer_cancelled", pointer.type);
      this.pressSession = null;
    } else if (session && samePointer(session.pointer, pointer)) {
      this.cancelPress("pointer_cancelled", pointer.type);
    }
  }
  startDrag(session, selection, point, pointer) {
    session.selection = selection;
    session.dragActive = true;
    this.runtime().beginDrag(session.sessionId, selection, point, pointer, pointer.type, session.releaseCapture);
    session.releaseCapture = void 0;
    this.emitModule("onDragStart", session, point, pointer);
  }
  emitModule(hook, session, point, pointer, result) {
    if (this.modules.length === 0) return;
    const ctx = {
      selection: session.selection,
      point,
      pointer
    };
    notifyModules(this.modules, hook, ctx, result);
  }
  markReady(sessionId, pointer) {
    const session = this.pressSession;
    if (!session || session.sessionId !== sessionId || !samePointer(session.pointer, pointer)) return;
    session.ready = true;
    if (session.armTimer !== null) {
      this.deps.scheduler.clearTimer(session.armTimer);
      session.armTimer = null;
    }
    this.runtime().markHoldReady(sessionId, pointer.type);
  }
  markSelectedDragReady(sessionId, pointer) {
    const session = this.pressSession;
    if (!session || session.sessionId !== sessionId || !samePointer(session.pointer, pointer)) return;
    if (!session.selectedDragCandidate) return;
    if (session.armTimer !== null) {
      this.deps.scheduler.clearTimer(session.armTimer);
      session.armTimer = null;
    }
    session.selectedDragReady = true;
  }
  startRangeSweepIfCurrent(sessionId, pointer) {
    const session = this.pressSession;
    if (!session || session.sessionId !== sessionId || !samePointer(session.pointer, pointer)) return;
    this.startRangeSweep(session);
  }
  startRangeSweep(session) {
    if (session.rangeActive || session.toggleSweep) return;
    this.clearTimers();
    session.rangeActive = true;
    session.selectedDragReady = false;
    session.ready = false;
    if (this.runtime().state.type === "holding" || this.runtime().state.type === "ready_to_drag") {
      this.runtime().cancel("session_interrupted", session.pointer.type);
    }
    this.runtime().setSelection(selectOne(session.anchorBlock));
    session.selection = selectOne(session.anchorBlock);
    session.baseSelection = { blocks: [] };
  }
  startToggleSweep(session) {
    if (session.toggleSweep || session.rangeActive) return;
    this.clearTimers();
    session.toggleSweep = true;
    session.selectedDragCandidate = false;
    session.selectedDragReady = false;
    session.ready = false;
    this.applyToggleRange(session, session.anchorBlock);
  }
  updateToggleSelection(session, point) {
    const lineNumber = this.deps.lineFromPoint(point);
    if (lineNumber === null) return;
    const focus = detectBlock(this.deps.getDoc(), lineNumber, { tabSize: this.deps.tabSize });
    if (!focus) return;
    this.applyToggleRange(session, focus);
  }
  applyToggleRange(session, focus) {
    const range = blocksBetween(this.deps.getDoc(), this.deps.tabSize, session.anchorBlock, focus);
    const next = xorSelection(session.baseSelection, range);
    session.selection = next;
    if (next.blocks.length === 0) this.runtime().clearSelection();
    else this.runtime().setSelection(next);
  }
  updateRangeSelection(session, point) {
    const lineNumber = this.deps.lineFromPoint(point);
    if (lineNumber === null) return;
    const doc = this.deps.getDoc();
    const focus = detectBlock(doc, lineNumber, { tabSize: this.deps.tabSize });
    if (!focus) return;
    const blocks = blocksBetween(doc, this.deps.tabSize, session.anchorBlock, focus);
    const selection = selectBlocks(blocks);
    session.selection = selection;
    this.runtime().setSelection(selection);
  }
  currentSelection() {
    const state = this.runtime().state;
    if (state.type !== "selecting") return null;
    return state.selection.selection;
  }
  cancelPress(reason, pointerType) {
    const session = this.pressSession;
    if (session == null ? void 0 : session.dragActive) {
      this.emitModule("onCancel", session, session.start, session.pointer);
    }
    this.clearPress();
    this.runtime().cancel(reason, pointerType);
  }
  clearPress() {
    var _a, _b;
    if (!this.pressSession) return;
    this.clearTimers();
    (_b = (_a = this.pressSession).releaseCapture) == null ? void 0 : _b.call(_a);
    this.pressSession = null;
  }
  /** One press-session shape for every branch — only the differing fields
   * are passed; the shared defaults (no range/toggle sweep yet, not an
   * active drag) live here. */
  makeSession(params) {
    return {
      ...params,
      rangeActive: false,
      toggleSweep: false,
      dragActive: false
    };
  }
  clearTimers() {
    const session = this.pressSession;
    if (!session) return;
    if (session.armTimer !== null) {
      this.deps.scheduler.clearTimer(session.armTimer);
      session.armTimer = null;
    }
    if (session.multiSelectTimer !== null) {
      this.deps.scheduler.clearTimer(session.multiSelectTimer);
      session.multiSelectTimer = null;
    }
  }
};
function distanceBetween(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}
function blocksBetween(doc, tabSize, anchor, focus) {
  const start = Math.min(anchor.lines.startLine, focus.lines.startLine);
  const end = Math.max(anchor.lines.endLine, focus.lines.endLine);
  const blocks = [];
  let cursor = start;
  while (cursor <= end) {
    const block = detectBlock(doc, cursor, { tabSize });
    if (!block) {
      cursor += 1;
      continue;
    }
    blocks.push(block);
    cursor = block.lines.endLine + 1;
  }
  return blocks;
}
function xorSelection(base, range) {
  let next = base;
  for (const block of range) {
    next = hasBlock(next, block) ? removeBlocks(next, [block]) : addBlocks(next, [block]);
  }
  return next;
}
function sourceForMove(input) {
  const { selection, sourceDoc, tabSize } = input;
  const single = selection.blocks.length === 1 ? selection.blocks[0] : null;
  if ((single == null ? void 0 : single.columnIndex) !== void 0) {
    const block = readColumnsAt(sourceDoc, single.lines.startLine);
    const index = single.columnIndex;
    const column = block == null ? void 0 : block.columns[index];
    if (!block || !column) return null;
    const remaining = block.columns.filter((_, i) => i !== index);
    return {
      columns: [column],
      changes: [{ from: block.from, to: block.to, insert: formatColumns(remaining) }],
      origin: { block, index }
    };
  }
  const expanded = single && (single.type === "paragraph" || single.type === "blockquote" || single.type === "heading") ? columnTargetAt(sourceDoc, single.lines.startLine, tabSize, { includeHeadingSection: true }) : null;
  const captured = captureMoveSource(sourceDoc, expanded ? { blocks: [expanded] } : selection);
  if (!captured) return null;
  const layout = single && readColumnsAt(sourceDoc, single.lines.startLine);
  const markdown = captured.payload.segments.map((segment) => sourceDoc.sliceString(segment.from, segment.to)).join("\n\n");
  const columnText = (single == null ? void 0 : single.type) === "list-item" ? insertTextForMove({
    doc: sourceDoc,
    sourceBlock: single,
    sourceContent: markdown,
    targetLineNumber: input.position.line,
    position: { ...input.position, parent: null },
    tabSize,
    indentUnit: input.indentUnit
  }).replace(/\n$/, "") : markdown;
  return {
    columns: layout ? layout.columns : [{ markdown: columnText, weight: 1 }],
    changes: captured.payload.segments.map((segment) => ({ from: segment.deleteFrom, to: segment.deleteTo, insert: "" }))
  };
}
function hasOverlap(a, b) {
  return a.from < b.to && b.from < a.to;
}
function besideBlock(input, source, drop2) {
  var _a, _b;
  const { position, sourceDoc, selection, tabSize } = input;
  const { target: anchor, index } = drop2;
  const doc = position.doc;
  const target = anchor.type === "heading" && ((_a = selection.blocks[0]) == null ? void 0 : _a.type) === "heading" ? columnTargetAt(doc, anchor.lines.startLine, tabSize, { includeHeadingSection: true }) : anchor;
  if (!target) return reject("no_target");
  const layout = readColumnsAt(doc, target.lines.startLine);
  const from = doc.line(target.lines.startLine).from;
  const to = doc.line(target.lines.endLine).to;
  const targetRange = { from, to, insert: "" };
  const sameLayout = sourceDoc === doc && ((_b = source.origin) == null ? void 0 : _b.block.from) === from;
  const columns = layout ? [...layout.columns] : [{ markdown: doc.sliceString(from, to), weight: 1 }];
  if (index < 0 || index > columns.length) return reject("no_target");
  if (sameLayout && source.origin) {
    const sourceIndex = source.origin.index;
    if (index === sourceIndex || index === sourceIndex + 1) return reject("self_range_blocked");
    const [column] = columns.splice(sourceIndex, 1);
    columns.splice(index > sourceIndex ? index - 1 : index, 0, column);
    return [{ doc, changes: [{ from, to, insert: formatColumns(columns) }] }];
  }
  if (sourceDoc === doc && source.changes.some((change) => hasOverlap(change, targetRange))) {
    return reject("self_embedding");
  }
  if (columns.length + source.columns.length > MAX_COLUMNS) return reject("container_policy");
  const average = columns.reduce((sum, column) => sum + column.weight, 0) / columns.length;
  const sourceTotal = source.columns.reduce((sum, column) => sum + column.weight, 0);
  const incoming = source.columns.map((column) => ({
    ...column,
    weight: column.weight * (average * source.columns.length) / sourceTotal
  }));
  columns.splice(index, 0, ...incoming);
  const before = target.lines.startLine > 1 && doc.line(target.lines.startLine - 1).text.trim() ? "\n" : "";
  const after = target.lines.endLine < doc.lines && doc.line(target.lines.endLine + 1).text.trim() ? "\n" : "";
  return replaceColumnTarget(input, source, { from, to, insert: before + formatColumns(columns) + after });
}
function appendToColumn(input, source, { target, index }) {
  const { position: { doc }, sourceDoc } = input;
  const layout = readColumnsAt(doc, target.lines.startLine);
  const pane = layout == null ? void 0 : layout.columns[index];
  if (!layout || !pane) return reject("no_target");
  if (source.origin || source.columns.length !== 1) return reject("container_policy");
  const { from, to } = layout;
  const replacement = { from, to, insert: "" };
  if (sourceDoc === doc && source.changes.some((change) => hasOverlap(change, replacement))) {
    return reject("self_embedding");
  }
  const incoming = source.columns[0].markdown;
  if (!incoming.trim()) return reject("no_insert_text");
  const { markdown } = pane;
  let separator = "";
  if (markdown && !markdown.endsWith("\n\n")) {
    separator = markdown.endsWith("\n") ? "\n" : "\n\n";
  }
  const columns = [...layout.columns];
  columns[index] = { ...pane, markdown: markdown + separator + incoming };
  replacement.insert = formatColumns(columns);
  return replaceColumnTarget(input, source, replacement);
}
function replaceColumnTarget(input, source, change) {
  const { position: { doc }, sourceDoc } = input;
  if (sourceDoc !== doc) return [{ doc, changes: [change] }, { doc: sourceDoc, changes: source.changes }];
  if (source.origin) return [{ doc, changes: [change, ...source.changes].sort((a, b) => a.from - b.from) }];
  return [compileDocEdit(doc, [change, ...source.changes], (text) => parseLine(text, input.tabSize))];
}
function extractColumn(input, source, origin) {
  var _a;
  const { position, sourceDoc } = input;
  const doc = position.doc;
  const markdown = source.columns[0].markdown;
  if (!markdown.trim()) return reject("no_insert_text");
  const contents = stringDoc(markdown);
  const first = detectBlock(contents, 1, { tabSize: input.tabSize });
  const list = (first == null ? void 0 : first.type) === "list-item" && first.lines.endLine === contents.lines;
  if (position.parent && !list) return reject("inside_list");
  const block = first != null ? first : { type: "paragraph", lines: { startLine: 1, endLine: contents.lines } };
  const decision = canDropAt(doc, block, position.line, { tabSize: input.tabSize });
  if (!decision.allowDrop) return reject((_a = decision.rejectReason) != null ? _a : "container_policy");
  const text = list && first ? insertTextForMove({
    doc,
    sourceBlock: first,
    sourceContent: markdown,
    targetLineNumber: position.line,
    position,
    tabSize: input.tabSize,
    indentUnit: input.indentUnit
  }) : markdown + "\n";
  const before = !list && position.line > 1 && doc.line(position.line - 1).text.trim() ? "\n" : "";
  const after = !list && position.line <= doc.lines && doc.line(position.line).text.trim() ? "\n" : "";
  const insertion = resolveInsertionChange(doc, position.line, before + text + after);
  const change = { from: insertion.pos, to: insertion.pos, insert: insertion.text };
  if (sourceDoc !== doc) return [{ doc, changes: [change] }, { doc: sourceDoc, changes: source.changes }];
  const [replacement] = source.changes;
  if (insertion.pos > replacement.from && insertion.pos < replacement.to) {
    return reject("insertion_inside_deleted_range");
  }
  const beforeOrigin = insertion.pos <= replacement.from;
  const insertedFrom = insertion.pos + (beforeOrigin ? 0 : replacement.insert.length - (replacement.to - replacement.from));
  const originFrom = replacement.from + (beforeOrigin ? insertion.text.length : 0);
  const movedFrom = insertedFrom + before.length + Number(position.line > doc.lines);
  return [{
    doc,
    changes: insertion.pos === replacement.from ? [{ ...replacement, insert: insertion.text + replacement.insert }] : beforeOrigin ? [change, replacement] : [replacement, change],
    columnReturn: {
      moved: { from: movedFrom, to: movedFrom + text.length - 1 },
      inserted: { from: insertedFrom, to: insertedFrom + insertion.text.length },
      origin: { from: originFrom, to: originFrom + replacement.insert.length },
      index: origin.index,
      weight: source.columns[0].weight,
      remainingWeight: origin.block.columns.length === 2 ? origin.block.columns[1 - origin.index].weight : void 0
    }
  }];
}
function returnColumn(input, slot) {
  const { doc } = input.position;
  const { origin, moved, inserted, index, weight, remainingWeight } = slot;
  if (doc !== input.sourceDoc || moved.from < 0 || moved.to <= moved.from || moved.to > doc.length || origin.from < 0 || origin.to < origin.from || origin.to > doc.length) return reject("no_target");
  const markdown = doc.sliceString(moved.from, moved.to);
  if (!markdown.trim()) return reject("no_insert_text");
  const layout = readColumnsAt(doc, doc.lineAt(origin.from).number);
  const columns = remainingWeight !== void 0 ? [{ markdown: doc.sliceString(origin.from, origin.to), weight: remainingWeight }] : layout && layout.from === origin.from && layout.to === origin.to ? [...layout.columns] : null;
  if (!columns || index < 0 || index > columns.length || columns.length >= MAX_COLUMNS) return reject("no_target");
  columns.splice(index, 0, { markdown, weight });
  const usePadding = inserted.from >= 0 && inserted.from <= moved.from && moved.to <= inserted.to && inserted.to <= doc.length && !doc.sliceString(inserted.from, moved.from).trim() && !doc.sliceString(moved.to, inserted.to).trim();
  const remove = { ...usePadding ? inserted : resolveDeleteRange(doc, moved.from, moved.to), insert: "" };
  const replace = { ...origin, insert: formatColumns(columns) };
  if (hasOverlap(remove, replace)) return reject("self_embedding");
  return [{ doc, changes: [remove, replace].sort((a, b) => a.from - b.from) }];
}
function columnMoveTx(input) {
  const drop2 = input.position.columns;
  if (drop2 == null ? void 0 : drop2.returnSlot) return returnColumn(input, drop2.returnSlot);
  const source = sourceForMove(input);
  if (!source) return reject("empty_selection");
  if (drop2) return drop2.inside ? appendToColumn(input, source, drop2) : besideBlock(input, source, drop2);
  return source.origin ? extractColumn(input, source, source.origin) : reject("unsupported_command");
}
var IDLE_PIPELINE_STATE = { type: "idle" };
var DragPipeline = class {
  constructor(options = {}) {
    this.options = options;
    this.currentState = IDLE_PIPELINE_STATE;
  }
  get state() {
    return this.currentState;
  }
  enter(event) {
    var _a, _b;
    const previous = this.currentState;
    const transition = transitionPipelineState(previous, event);
    this.currentState = transition.state;
    const output = {
      outputs: this.decorateOutputs(previous, this.currentState, event, transition.outputs)
    };
    (_b = (_a = this.options).onChange) == null ? void 0 : _b.call(_a, output);
    return output;
  }
  clear() {
    return this.enter({ type: "destroy" });
  }
  decorateOutputs(previous, current, event, outputs) {
    const decorated = [...outputs];
    if (shouldClearSelectionVisual(previous, current) && !hasSelectionClearOutput(decorated)) {
      decorated.push({ type: "selection_changed", selection: null });
    }
    if (previous.type !== "dragging" && current.type === "dragging") {
      decorated.push({
        type: "drag_source_changed",
        selection: current.drag.selection,
        sourceDoc: current.drag.sourceDoc
      });
    }
    if (previous.type === "dragging" && current.type !== "dragging" && current.type !== "idle") {
      decorated.push({ type: "drag_source_changed", selection: null, sourceDoc: null });
    }
    if (previous.type !== "idle" && current.type === "idle") {
      decorated.push({ type: "drag_source_changed", selection: null, sourceDoc: null });
    }
    const terminalReason = resolveTerminalReason(previous, current, event);
    if (terminalReason) {
      decorated.push({ type: "terminal", reason: terminalReason });
    }
    return decorated;
  }
};
function shouldClearSelectionVisual(previous, current) {
  return previous.type === "selecting" && current.type !== "selecting";
}
function hasSelectionClearOutput(outputs) {
  return outputs.some((output) => output.type === "selection_changed" && output.selection === null);
}
function resolveTerminalReason(previous, current, event) {
  if (previous.type === "idle" || current.type !== "idle") return null;
  switch (event.type) {
    case "drop":
      return "drop";
    case "cancel":
      return "cancel";
    case "destroy":
      return "destroy";
    default:
      return null;
  }
}
function transitionPipelineState(state, event) {
  var _a;
  switch (event.type) {
    case "hold_start":
      return onHoldStart(state, event);
    case "hold_ready":
      return onHoldReady(state, event);
    case "selection_set":
      return onSelectionSet(state, event);
    case "selection_clear":
      return clearSelection(state);
    case "drag_start":
      return onDragStart(state, event);
    case "drag_over":
      return onDragOver(state, event);
    case "drop":
      return onDrop(state, event);
    case "cancel":
      return cancelPipeline(state, event.reason, (_a = event.pointerType) != null ? _a : null);
    case "destroy":
      return destroyPipeline();
  }
}
function onHoldStart(_state, event) {
  const next = {
    type: "holding",
    hold: {
      sessionId: event.sessionId,
      selection: event.selection
    }
  };
  return {
    state: next,
    outputs: [{ type: "state_changed", state: next }]
  };
}
function onHoldReady(state, event) {
  if (state.type !== "holding" || state.hold.sessionId !== event.sessionId) {
    return { state, outputs: [] };
  }
  const next = {
    type: "ready_to_drag",
    hold: state.hold
  };
  return {
    state: next,
    outputs: [{ type: "state_changed", state: next }]
  };
}
function onSelectionSet(_state, event) {
  const next = {
    type: "selecting",
    selection: {
      selection: event.selection
    }
  };
  return {
    state: next,
    outputs: [
      { type: "state_changed", state: next },
      { type: "selection_changed", selection: event.selection }
    ]
  };
}
function dragSourceFrom(state) {
  switch (state.type) {
    case "ready_to_drag":
      return state.hold.selection;
    case "selecting":
      return state.selection.selection;
    default:
      return null;
  }
}
function onDragStart(state, event) {
  var _a;
  if (state.type !== "ready_to_drag" && state.type !== "selecting") {
    return { state, outputs: [] };
  }
  const source = dragSourceFrom(state);
  if (source === null) {
    return { state, outputs: [] };
  }
  const sessionId = state.type === "ready_to_drag" ? state.hold.sessionId : event.sessionId;
  if (sessionId !== event.sessionId) {
    return { state, outputs: [] };
  }
  const next = {
    type: "dragging",
    drag: {
      sessionId: event.sessionId,
      selection: source,
      drop: event.drop,
      sourceDoc: event.sourceDoc
    }
  };
  return {
    state: next,
    outputs: [
      { type: "state_changed", state: next },
      ...dragOver({
        selection: next.drag.selection,
        drop: event.drop,
        sourceDoc: next.drag.sourceDoc,
        pointerType: (_a = event.pointerType) != null ? _a : null
      })
    ]
  };
}
function onDragOver(state, event) {
  var _a;
  if (state.type !== "dragging" || state.drag.sessionId !== event.sessionId) {
    return { state, outputs: [] };
  }
  const next = {
    type: "dragging",
    drag: {
      ...state.drag,
      drop: event.drop
    }
  };
  return {
    state: next,
    outputs: [
      { type: "state_changed", state: next },
      ...dragOver({
        selection: next.drag.selection,
        drop: event.drop,
        sourceDoc: next.drag.sourceDoc,
        pointerType: (_a = event.pointerType) != null ? _a : null
      })
    ]
  };
}
function onDrop(state, event) {
  var _a;
  if (state.type !== "dragging" || state.drag.sessionId !== event.sessionId) {
    return { state, outputs: [] };
  }
  return {
    state: IDLE_PIPELINE_STATE,
    outputs: [
      { type: "state_changed", state: IDLE_PIPELINE_STATE },
      ...drop({
        selection: state.drag.selection,
        resolution: event.resolution,
        pointerType: (_a = event.pointerType) != null ? _a : null
      })
    ]
  };
}
function dragOver(params) {
  return [
    {
      type: "drag_over",
      selection: params.selection,
      drop: params.drop,
      sourceDoc: params.sourceDoc,
      pointerType: params.pointerType
    }
  ];
}
function drop(params) {
  var _a, _b;
  if (params.resolution.type === "cancel") {
    return cancelDrop({
      selection: params.selection,
      reason: (_b = (_a = params.resolution.reason) != null ? _a : params.resolution.drop.rejectReason) != null ? _b : "no_target",
      pointerType: params.pointerType
    });
  }
  return [
    {
      type: "dropped",
      selection: params.selection,
      drop: params.resolution.drop,
      pointerType: params.pointerType
    }
  ];
}
function cancelDrop(params) {
  return [
    {
      type: "cancelled",
      selection: params.selection,
      reason: params.reason,
      pointerType: params.pointerType
    }
  ];
}
function cancelPipeline(state, reason, pointerType) {
  if (state.type === "idle") {
    return { state, outputs: [] };
  }
  const source = state.type === "holding" || state.type === "ready_to_drag" ? state.hold.selection : state.type === "selecting" ? state.selection.selection : state.drag.selection;
  return {
    state: IDLE_PIPELINE_STATE,
    outputs: [
      { type: "state_changed", state: IDLE_PIPELINE_STATE },
      ...cancelDrop({
        selection: source,
        reason,
        pointerType
      })
    ]
  };
}
function clearSelection(state) {
  if (state.type !== "selecting") {
    return { state, outputs: [] };
  }
  return {
    state: IDLE_PIPELINE_STATE,
    outputs: [
      { type: "selection_changed", selection: null },
      { type: "state_changed", state: IDLE_PIPELINE_STATE }
    ]
  };
}
function destroyPipeline() {
  return {
    state: IDLE_PIPELINE_STATE,
    outputs: [{ type: "state_changed", state: IDLE_PIPELINE_STATE }]
  };
}
function samePosition(before, after) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p;
  if (before === after) return true;
  return before !== null && after !== null && before.doc === after.doc && before.line === after.line && ((_a = before.columns) == null ? void 0 : _a.index) === ((_b = after.columns) == null ? void 0 : _b.index) && ((_c = before.columns) == null ? void 0 : _c.inside) === ((_d = after.columns) == null ? void 0 : _d.inside) && ((_e = before.columns) == null ? void 0 : _e.returnSlot) === ((_f = after.columns) == null ? void 0 : _f.returnSlot) && ((_g = before.columns) == null ? void 0 : _g.target.lines.startLine) === ((_h = after.columns) == null ? void 0 : _h.target.lines.startLine) && ((_i = before.columns) == null ? void 0 : _i.target.lines.endLine) === ((_j = after.columns) == null ? void 0 : _j.target.lines.endLine) && ((_k = before.parent) == null ? void 0 : _k.type) === ((_l = after.parent) == null ? void 0 : _l.type) && ((_m = before.parent) == null ? void 0 : _m.lines.startLine) === ((_n = after.parent) == null ? void 0 : _n.lines.startLine) && ((_o = before.parent) == null ? void 0 : _o.lines.endLine) === ((_p = after.parent) == null ? void 0 : _p.lines.endLine);
}
var DraggerRuntime = class {
  constructor(options) {
    this.options = options;
    this.activeDragSession = null;
    this.mounted = false;
    this.nextSessionNumber = 1;
    this.ux = null;
    this.pendingCommitSessionId = null;
    this.pipeline = new DragPipeline({
      onChange: (result) => {
        var _a, _b;
        return (_b = (_a = this.options).onChange) == null ? void 0 : _b.call(_a, result);
      }
    });
  }
  get state() {
    return this.pipeline.state;
  }
  mount() {
    if (this.mounted) return;
    this.mounted = true;
    this.ux = this.buildUx();
    this.ux.mount();
  }
  destroy() {
    var _a;
    (_a = this.ux) == null ? void 0 : _a.destroy();
    this.ux = null;
    this.pendingCommitSessionId = null;
    this.endDragSession();
    this.pipeline.clear();
    this.mounted = false;
  }
  isGestureActive() {
    return this.pipeline.state.type === "dragging";
  }
  isCommitPending() {
    return this.pendingCommitSessionId !== null;
  }
  createSessionId() {
    const sessionId = `runtime-${this.nextSessionNumber}`;
    this.nextSessionNumber += 1;
    return sessionId;
  }
  beginHold(sessionId, selection, pointerType) {
    if (this.isCommitPending()) return;
    this.pipeline.enter({ type: "hold_start", sessionId, selection, pointerType });
  }
  markHoldReady(sessionId, pointerType) {
    if (this.pipeline.state.type !== "holding") return;
    if (this.pipeline.state.hold.sessionId !== sessionId) return;
    this.pipeline.enter({ type: "hold_ready", sessionId, pointerType });
  }
  beginDrag(sessionId, selection, point, pointer, pointerType, releaseCapture) {
    if (this.isCommitPending()) return;
    this.endDragSession();
    const position = this.resolvePosition(point, selection);
    const sourceDoc = this.options.document.getDoc();
    const drag = { sessionId, pointer, selection, sourceDoc, position, point, releaseCapture };
    this.activeDragSession = drag;
    this.pipeline.enter({
      type: "drag_start",
      sessionId,
      drop: this.buildDropSnapshot(drag, pointerType),
      sourceDoc,
      pointerType
    });
  }
  moveDrag(sessionId, point, pointer, pointerType) {
    const drag = this.activeDragSession;
    if (!drag || drag.sessionId !== sessionId || !samePointer(drag.pointer, pointer)) return;
    drag.point = point;
    drag.position = this.resolvePosition(point, drag.selection);
    this.publishDragOver(drag, pointerType);
  }
  /** A scroll can move the drop target even when the pointer is stationary. */
  refreshPreview() {
    var _a;
    const drag = this.activeDragSession;
    if (!this.options.previewEdits || !drag || drag.pointer.type === "touch" || this.isCommitPending()) return;
    const position = this.resolvePosition(drag.point, drag.selection);
    if (samePosition(position, drag.position) && ((_a = drag.prepared) == null ? void 0 : _a.sourceDoc) === this.options.document.getDoc()) return;
    drag.position = position;
    this.publishDragOver(drag, drag.pointer.type);
  }
  publishDragOver(drag, pointerType) {
    this.pipeline.enter({
      type: "drag_over",
      sessionId: drag.sessionId,
      drop: this.buildDropSnapshot(drag, pointerType),
      pointerType
    });
  }
  commitDrop(sessionId, point, pointer, pointerType) {
    var _a, _b, _c, _d;
    if (this.isCommitPending()) return;
    const drag = this.activeDragSession;
    if (!drag || drag.sessionId !== sessionId || !samePointer(drag.pointer, pointer)) return;
    drag.position = this.resolvePosition(point, drag.selection);
    const { edits: plannedEdits, ...dropSnapshot } = this.prepareDrop(drag);
    if (!plannedEdits) {
      this.pipeline.enter({
        type: "drop",
        sessionId: drag.sessionId,
        resolution: this.cancelDrop(dropSnapshot, (_a = dropSnapshot.rejectReason) != null ? _a : "commit_failed"),
        pointerType
      });
      this.endDragSession();
      return { kind: "rejected" };
    }
    try {
      const application = (_c = (_b = this.options.commit).apply) == null ? void 0 : _c.call(_b, plannedEdits);
      if (isPromiseLike(application)) {
        this.pendingCommitSessionId = drag.sessionId;
        (_d = drag.releaseCapture) == null ? void 0 : _d.call(drag);
        drag.releaseCapture = void 0;
        return application.then(
          () => this.finishDrop(drag.sessionId, dropSnapshot, pointerType, {
            kind: "applied",
            edits: plannedEdits
          }),
          () => this.finishDrop(drag.sessionId, dropSnapshot, pointerType, { kind: "rejected" })
        );
      }
      return this.finishDrop(drag.sessionId, dropSnapshot, pointerType, { kind: "applied", edits: plannedEdits });
    } catch (e) {
      return this.finishDrop(drag.sessionId, dropSnapshot, pointerType, { kind: "rejected" });
    }
  }
  setSelection(selection) {
    this.pipeline.enter({ type: "selection_set", selection });
  }
  clearSelection() {
    this.pipeline.enter({ type: "selection_clear" });
  }
  cancel(reason = "press_cancelled", pointerType = null) {
    if (this.isCommitPending()) return;
    this.endDragSession();
    this.pipeline.enter({ type: "cancel", reason, pointerType });
  }
  clearSelectionOrCancel(reason = "press_cancelled") {
    if (this.isCommitPending()) return true;
    if (!this.isGestureActive() && this.pipeline.state.type === "selecting") {
      this.clearSelection();
      return true;
    }
    if (this.pipeline.state.type === "idle") return false;
    this.cancel(reason);
    return true;
  }
  buildUx() {
    var _a, _b, _c;
    if (typeof this.options.ux === "function") return this.options.ux(this);
    const uxConfig = (_a = this.options.ux) != null ? _a : {};
    const scheduler = (_b = this.options.scheduler) != null ? _b : {
      setTimer: (cb, ms) => setTimeout(cb, ms),
      clearTimer: (token) => clearTimeout(token)
    };
    return new DefaultUx({
      input: this.options.input,
      runtime: this,
      getDoc: () => this.options.document.getDoc(),
      sourceLineFromInput: (input) => this.options.locate.sourceLineFromInput(input),
      lineFromPoint: (point) => {
        var _a2, _b2, _c2;
        return (_c2 = (_b2 = (_a2 = this.options.locate).lineFromPoint) == null ? void 0 : _b2.call(_a2, point)) != null ? _c2 : null;
      },
      tabSize: this.config().tabSize,
      gestureConfig: () => this.resolveGestureConfig(uxConfig),
      selectionFromInput: uxConfig.selectionFromInput,
      scheduler,
      modules: (_c = uxConfig.modules) != null ? _c : []
    });
  }
  finishDrop(sessionId, drop2, pointerType, result) {
    var _a;
    if (((_a = this.activeDragSession) == null ? void 0 : _a.sessionId) !== sessionId) return { kind: "rejected" };
    this.pendingCommitSessionId = null;
    this.pipeline.enter({
      type: "drop",
      sessionId,
      resolution: result.kind === "applied" ? { type: "platform_commit", drop: drop2 } : this.cancelDrop(drop2, "commit_failed"),
      pointerType
    });
    this.endDragSession();
    return result;
  }
  resolveGestureConfig(uxConfig) {
    const raw = typeof uxConfig.gesture === "function" ? uxConfig.gesture() : uxConfig.gesture;
    return { ...DEFAULT_GESTURE_CONFIG, ...raw };
  }
  endDragSession() {
    var _a, _b;
    (_b = (_a = this.activeDragSession) == null ? void 0 : _a.releaseCapture) == null ? void 0 : _b.call(_a);
    this.activeDragSession = null;
  }
  resolvePosition(point, selection) {
    const position = this.options.locate.resolveDropPosition(point, { selection });
    if (!position) return null;
    const doc = position.doc;
    const line = Math.max(1, Math.min(doc.lines + 1, position.line));
    return {
      doc,
      line,
      parent: position.parent,
      columns: position.columns
    };
  }
  plan(selection, position, sourceDoc, config = this.config()) {
    if (position === null || sourceDoc === null) return { type: "reject", reason: "no_target" };
    return planMove({
      sourceDoc,
      selection,
      position,
      tabSize: config.tabSize,
      indentUnit: config.listIndentUnit
    });
  }
  sourceForDrop(position, sourceDoc) {
    const resolve = this.options.document.sourceForDrop;
    return position && resolve ? resolve(position.doc) : sourceDoc;
  }
  buildDropSnapshot(drag, pointerType) {
    var _a, _b;
    if (this.options.previewEdits && pointerType !== "touch") return this.prepareDrop(drag);
    if (((_a = drag.position) == null ? void 0 : _a.columns) || ((_b = drag.selection.blocks[0]) == null ? void 0 : _b.columnIndex) !== void 0) {
      const { edits: _, ...snapshot } = this.prepareDrop(drag);
      return snapshot;
    }
    const source = this.sourceForDrop(drag.position, this.options.document.getDoc());
    const planned = this.plan(drag.selection, drag.position, source);
    return { position: drag.position, rejectReason: planned.type === "ok" ? null : planned.reason };
  }
  prepareDrop(drag) {
    var _a;
    const sourceDoc = this.options.document.getDoc();
    const config = this.config();
    const { position, prepared } = drag;
    if ((prepared == null ? void 0 : prepared.sourceDoc) === sourceDoc && prepared.config.tabSize === config.tabSize && prepared.config.listIndentUnit === config.listIndentUnit && samePosition(prepared.snapshot.position, position)) {
      return prepared.snapshot;
    }
    const source = this.sourceForDrop(position, sourceDoc);
    let edits;
    if (!source) {
      edits = { type: "reject", reason: "no_target" };
    } else if (position && (position.columns || ((_a = drag.selection.blocks[0]) == null ? void 0 : _a.columnIndex) !== void 0)) {
      edits = drag.sourceDoc === sourceDoc ? columnMoveTx({
        sourceDoc: source,
        selection: drag.selection,
        position,
        tabSize: config.tabSize,
        indentUnit: config.listIndentUnit
      }) : { type: "reject", reason: "container_policy" };
    } else {
      const planned = this.plan(drag.selection, position, source, config);
      edits = planned.type === "ok" ? moveTx({ sourceDoc: source, plan: planned.value }) : planned;
    }
    const snapshot = Array.isArray(edits) ? { position, rejectReason: null, edits } : { position, rejectReason: edits.reason };
    drag.prepared = { sourceDoc, config, snapshot };
    return snapshot;
  }
  cancelDrop(drop2, reason) {
    return {
      type: "cancel",
      drop: drop2,
      reason
    };
  }
  config() {
    const raw = typeof this.options.config === "function" ? this.options.config() : this.options.config;
    if (!raw) {
      throw new Error("DraggerRuntime: config is required (tabSize, listIndentUnit)");
    }
    if (!(raw.tabSize > 0)) {
      throw new Error(`DraggerRuntime: config.tabSize must be positive, got ${String(raw.tabSize)}`);
    }
    if (!(raw.listIndentUnit > 0)) {
      throw new Error(
        `DraggerRuntime: config.listIndentUnit must be positive, got ${String(raw.listIndentUnit)}`
      );
    }
    return raw;
  }
};
function lineBand(view, line, options) {
  var _a;
  const doc = view.state.doc;
  if (line < 1 || line > doc.lines) return null;
  const docLine = doc.line(line);
  const parsed = parseLine(docLine.text, view.state.facet(import_state2.EditorState.tabSize));
  const bandFrom = docLine.from + parsed.quote.prefix.length + parsed.indent.raw.length;
  let left;
  if (((_a = parsed.marker) == null ? void 0 : _a.kind) === "list" && parsed.quote.prefix.length === 0) {
    const level = parsed.indent.width / resolveListIndentUnit(options);
    left = contentLeft(options, view) + level * resolveListIndentWidthPx(options, view);
  } else {
    const content = view.coordsAtPos(bandFrom, 1);
    if (!content) return null;
    left = content.left;
  }
  const block = view.lineBlockAt(docLine.from);
  return {
    left,
    right: Math.max(left, view.contentDOM.getBoundingClientRect().right),
    top: view.documentTop + block.top,
    bottom: view.documentTop + block.bottom
  };
}
function dropSeam(view, position, options) {
  const doc = position.doc;
  const targetLine = position.line;
  const bandLine = targetLine <= 1 ? 1 : Math.min(targetLine - 1, doc.lines);
  if (bandLine < 1 || bandLine > doc.lines) return null;
  let left;
  if (position.parent) {
    const anchor = lineBand(view, position.parent.lines.startLine, options);
    if (!anchor) return null;
    left = anchor.left + resolveListIndentWidthPx(options, view);
  } else {
    left = contentLeft(options, view);
  }
  const block = view.lineBlockAt(doc.line(bandLine).from);
  return {
    left,
    right: Math.max(left, view.contentDOM.getBoundingClientRect().right),
    y: view.documentTop + (targetLine <= 1 ? block.top : block.bottom)
  };
}
var DROP_SEAM_CLASS = "md-dragger-drop-seam";
var DROP_SEAM_TOP_CLASS = "md-dragger-drop-seam-top";
var DROP_SEAM_BELOW_CLASS = "md-dragger-drop-seam-below";
var INVALID_CLASS = "is-invalid";
var DRAG_SOURCE_LINE_CLASS = "md-dragger-drag-source";
var SOURCE_LEVEL_STYLE_VAR = "--d-source-level";
var listIndentUnitFacet = import_state.Facet.define({
  combine: (values) => values[values.length - 1]
});
function sourceHighlightDecoration(outputs, state, includeInterBlockWhitespace = false) {
  const selection = selectionFromOutputs(outputs);
  if (selection === null) return import_view2.Decoration.none;
  const sourceDoc = dragSelectionDoc(outputs);
  if (sourceDoc !== null && sourceDoc !== state.doc) return import_view2.Decoration.none;
  const tabSize = state.facet(import_state.EditorState.tabSize);
  const indentUnit = state.facet(listIndentUnitFacet);
  if (!(indentUnit > 0)) {
    throw new Error(
      "mdDragger: listIndentUnitFacet is not configured \u2014 mdDragger() registers it; when composing manually, add listIndentUnitFacet.of(config.listIndentUnit) to the extension array"
    );
  }
  const ranges = includeInterBlockWhitespace ? moveSelectionLineRanges(state.doc, selection) : selectionLineRanges(state.doc.lines, selection);
  const decorations = [];
  for (const range of ranges) {
    for (let line = range.startLine; line <= range.endLine; line++) {
      if (line < 1 || line > state.doc.lines) continue;
      decorations.push(
        import_view2.Decoration.line({
          class: DRAG_SOURCE_LINE_CLASS,
          attributes: {
            style: `${SOURCE_LEVEL_STYLE_VAR}: ${listLevel(state.doc.line(line).text, tabSize, indentUnit)}`
          }
        }).range(state.doc.line(line).from)
      );
    }
  }
  return import_view2.Decoration.set(decorations);
}
function dropSeamDecoration(outputs, state) {
  const { position, invalid } = dropSeamState(outputs, state.doc);
  if (position === null || position.columns) return import_view2.Decoration.none;
  const top = position.line <= 1;
  const seamRow = top ? 1 : Math.min(position.line - 1, state.doc.lines);
  return import_view2.Decoration.set([
    import_view2.Decoration.line({
      class: `${DROP_SEAM_CLASS} ${top ? DROP_SEAM_TOP_CLASS : DROP_SEAM_BELOW_CLASS}${invalid ? ` ${INVALID_CLASS}` : ""}`
    }).range(state.doc.line(seamRow).from)
  ]);
}
function seamOffset(view, position, options) {
  const seam = dropSeam(view, position, options);
  if (!seam) return null;
  const left = contentLeft(options, view);
  return {
    left: Math.max(0, seam.left - left),
    width: Math.max(0, seam.right - seam.left)
  };
}
function createDefaultHandle(doc) {
  const handle = doc.createElement("button");
  handle.type = "button";
  handle.className = HANDLE_CLASS;
  handle.setAttribute("aria-label", "Drag markdown block");
  handle.textContent = "\u22EE\u22EE";
  return handle;
}
var BlockHandleMarker = class _BlockHandleMarker extends import_view3.GutterMarker {
  constructor(startLine, render) {
    super();
    this.startLine = startLine;
    this.render = render;
  }
  eq(other) {
    return other instanceof _BlockHandleMarker && other.startLine === this.startLine && other.render === this.render;
  }
  toDOM(view) {
    var _a, _b;
    const doc = view.dom.ownerDocument;
    const handle = (_b = (_a = this.render) == null ? void 0 : _a.call(this, doc)) != null ? _b : createDefaultHandle(doc);
    handle.setAttribute("data-block-start", String(this.startLine));
    return handle;
  }
};
function dragHandleGutter(options) {
  var _a;
  return (0, import_view3.gutter)({
    class: "md-dragger-gutter",
    side: (_a = options.handle) == null ? void 0 : _a.side,
    lineMarker: (view, line) => {
      var _a2;
      if (!isDraggerEnabled(options, view)) return null;
      const startLine = blockStartLine(view, line, options);
      if (startLine === null) return null;
      return new BlockHandleMarker(startLine, (_a2 = options.handle) == null ? void 0 : _a2.render);
    }
  });
}
function blockStartLine(view, line, options) {
  const docLine = view.state.doc.lineAt(line.from);
  if (docLine.from !== line.from) return null;
  const block = detectBlock(view.state.doc, docLine.number, {
    tabSize: resolveTabSize(options)
  });
  if (!block || block.lines.startLine !== docLine.number) return null;
  return block.lines.startLine;
}
var liveViews = /* @__PURE__ */ new Set();
function registerView(view) {
  liveViews.add(view);
  return () => {
    liveViews.delete(view);
  };
}
function broadcastToLiveViews(dispatch) {
  for (const view of liveViews) dispatch(view);
}
function viewForDoc(doc) {
  for (const view of liveViews) {
    if (view.state.doc === doc) return view;
  }
  return null;
}
function sourceDocForDrop(source, target, documentKey) {
  const sourceDoc = source.state.doc;
  const targetDoc = target.state.doc;
  if (sourceDoc === targetDoc || !documentKey) return sourceDoc;
  const key = documentKey(source);
  if (key === null || key !== documentKey(target)) return sourceDoc;
  return sourceDoc.eq(targetDoc) ? targetDoc : null;
}
function liveViewWindows() {
  const wins = /* @__PURE__ */ new Set();
  for (const view of liveViews) {
    const win = view.dom.ownerDocument.defaultView;
    if (win) wins.add(win);
  }
  return [...wins];
}
var pointerDoc = null;
function withPointerDocument(doc, run) {
  const prev = pointerDoc;
  pointerDoc = doc;
  try {
    return run();
  } finally {
    pointerDoc = prev;
  }
}
function pointerDocument() {
  return pointerDoc;
}
function frameScale(frame) {
  const rect = frame.getBoundingClientRect();
  return {
    rect,
    sx: frame.offsetWidth > 0 && rect.width > 0 ? rect.width / frame.offsetWidth : 1,
    sy: frame.offsetHeight > 0 && rect.height > 0 ? rect.height / frame.offsetHeight : 1
  };
}
function pointInChildFrame(frame, x, y) {
  const doc = frame.contentDocument;
  if (!doc) return null;
  const { rect, sx, sy } = frameScale(frame);
  return {
    doc,
    x: (x - rect.left) / sx - frame.clientLeft,
    y: (y - rect.top) / sy - frame.clientTop
  };
}
function pointInParentFrame(frame, x, y) {
  const { rect, sx, sy } = frameScale(frame);
  return {
    doc: frame.ownerDocument,
    x: rect.left + (frame.clientLeft + x) * sx,
    y: rect.top + (frame.clientTop + y) * sy
  };
}
function pointInTopDocument(doc, x, y) {
  var _a, _b;
  let frame = (_a = doc.defaultView) == null ? void 0 : _a.frameElement;
  while (frame) {
    const next = pointInParentFrame(frame, x, y);
    doc = next.doc;
    x = next.x;
    y = next.y;
    frame = (_b = doc.defaultView) == null ? void 0 : _b.frameElement;
  }
  return { doc, x, y };
}
function locateEditor(x, y, doc, depth = 0) {
  var _a;
  if (liveViews.size === 0 || depth > 4) return null;
  const hit = doc.elementFromPoint(x, y);
  if (hit) {
    for (const view of liveViews) {
      if (view.dom.contains(hit)) return { view, x, y };
    }
    const frame2 = hit.tagName === "IFRAME" ? hit : null;
    const inner = frame2 ? pointInChildFrame(frame2, x, y) : null;
    if (inner) {
      const found = locateEditor(inner.x, inner.y, inner.doc, depth + 1);
      if (found) return found;
    }
  }
  for (const view of liveViews) {
    if (view.dom.ownerDocument !== doc) continue;
    const rect = view.dom.getBoundingClientRect();
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
      return { view, x, y };
    }
  }
  if (hit) return null;
  const frame = (_a = doc.defaultView) == null ? void 0 : _a.frameElement;
  if (!frame) return null;
  const parent = pointInParentFrame(frame, x, y);
  return locateEditor(parent.x, parent.y, parent.doc, depth + 1);
}
function applyCommit(edits) {
  for (const edit of edits) {
    const view = viewForDoc(edit.doc);
    if (!view) continue;
    dispatchChanges(view, edit.changes);
  }
}
function dispatchChanges(view, changes) {
  if (changes.length === 0) return;
  view.dispatch({ changes });
}
var theWindow = (win) => win;
var itsDocument = (win) => win.document;
function pointerInput(view) {
  const bindings = /* @__PURE__ */ new Set();
  let pointerDown = false;
  const ownerWindow = () => {
    const win = view.dom.ownerDocument.defaultView;
    if (!win) throw new Error("md-dragger: editor document has no window");
    return win;
  };
  const capture = (options) => ({
    capture: typeof options === "boolean" ? options : options.capture === true
  });
  const syncWindows = () => {
    const next = /* @__PURE__ */ new Set([ownerWindow(), ...liveViewWindows()]);
    for (const binding of bindings) {
      for (const win of binding.windows) {
        if (next.has(win)) continue;
        binding.on(win).removeEventListener(binding.type, binding.listener, capture(binding.options));
        binding.windows.delete(win);
      }
      for (const win of next) {
        if (binding.windows.has(win)) continue;
        binding.on(win).addEventListener(binding.type, binding.listener, binding.options);
        binding.windows.add(win);
      }
    }
  };
  const listen = (on, type, handler, options) => {
    const binding = {
      on,
      type,
      listener: handler,
      options,
      windows: /* @__PURE__ */ new Set()
    };
    bindings.add(binding);
    syncWindows();
    return () => {
      bindings.delete(binding);
      for (const win of binding.windows) {
        binding.on(win).removeEventListener(binding.type, binding.listener, capture(binding.options));
      }
      binding.windows.clear();
    };
  };
  const deliver = (event, run) => {
    var _a;
    const win = event.view;
    withPointerDocument((_a = win == null ? void 0 : win.document) != null ? _a : null, run);
  };
  const measure = (win) => ({
    id: win,
    left: win.screenX,
    top: win.screenY,
    width: win.innerWidth,
    height: win.innerHeight
  });
  const deliverPointer = (event, run) => {
    var _a, _b, _c, _d;
    const originWin = (_a = event.view) != null ? _a : null;
    const viewports = liveViewWindows().map(measure);
    const origin = originWin ? (_b = viewports.find((viewport) => viewport.id === originWin)) != null ? _b : measure(originWin) : null;
    const space = pointInViewport(origin, event.clientX, event.clientY, event.screenX, event.screenY, viewports);
    const doc = (_d = (_c = space == null ? void 0 : space.viewport.id.document) != null ? _c : originWin == null ? void 0 : originWin.document) != null ? _d : null;
    const point = space ? { x: space.x, y: space.y } : { x: event.clientX, y: event.clientY };
    withPointerDocument(doc, () => run(point));
  };
  return {
    onPress: (handler) => {
      const listener = (event) => {
        pointerDown = true;
        syncWindows();
        deliver(
          event,
          () => handler({
            point: { x: event.clientX, y: event.clientY },
            pointer: { id: event.pointerId, type: event.pointerType },
            button: event.button,
            modifiers: {
              altKey: event.altKey,
              ctrlKey: event.ctrlKey,
              metaKey: event.metaKey,
              shiftKey: event.shiftKey
            },
            native: event,
            claim: () => claimPointerEvent(event),
            capture: () => capturePointer(view.dom, event.pointerId),
            releaseCapture: () => releasePointerCapture(view.dom, event.pointerId)
          })
        );
      };
      view.dom.addEventListener("pointerdown", listener, true);
      return () => view.dom.removeEventListener("pointerdown", listener, true);
    },
    onMove: (handler) => {
      const listener = (event) => {
        if (event.buttons === 0) pointerDown = false;
        deliverPointer(
          event,
          (point) => handler({
            point,
            pointer: { id: event.pointerId, type: event.pointerType },
            buttons: event.buttons,
            native: event,
            claim: () => claimPointerEvent(event)
          })
        );
      };
      return listen(theWindow, "pointermove", listener, { capture: true, passive: false });
    },
    onRelease: (handler) => {
      const listener = (event) => {
        pointerDown = false;
        deliverPointer(
          event,
          (point) => handler({
            point,
            pointer: { id: event.pointerId, type: event.pointerType },
            native: event,
            claim: () => claimPointerEvent(event),
            releaseCapture: () => releasePointerCapture(view.dom, event.pointerId)
          })
        );
      };
      return listen(theWindow, "pointerup", listener, { capture: true, passive: false });
    },
    onCancel: (handler) => {
      const pointerCancelListener = (event) => {
        releasePointerCapture(view.dom, event.pointerId);
        const win = event.view;
        const retarget = pointerDown && (!!(win == null ? void 0 : win.frameElement) || liveViewWindows().some((other) => other !== win));
        if (retarget) return;
        pointerDown = false;
        handler({
          pointer: { id: event.pointerId, type: event.pointerType },
          reason: "pointer_cancelled",
          native: event,
          releaseCapture: () => releasePointerCapture(view.dom, event.pointerId)
        });
      };
      const cancelFallback = () => {
        pointerDown = false;
        handler({
          pointer: { id: -1, type: null },
          reason: "pointer_cancelled"
        });
      };
      const onWindowBlur = () => {
        if (pointerDown) return;
        cancelFallback();
      };
      const onVisibilityChange = () => {
        if (view.dom.ownerDocument.visibilityState === "hidden") cancelFallback();
      };
      const unlisten = [
        listen(theWindow, "pointercancel", pointerCancelListener, { capture: true, passive: false }),
        listen(theWindow, "blur", onWindowBlur, false),
        listen(itsDocument, "visibilitychange", onVisibilityChange, false)
      ];
      return () => {
        for (const off of unlisten) off();
      };
    },
    onEscape: (handler) => {
      const listener = (event) => {
        if (event.key !== "Escape") return;
        if (handler()) {
          event.preventDefault();
          event.stopPropagation();
        }
      };
      return listen(theWindow, "keydown", listener, true);
    }
  };
}
function nativePointerEvent(value) {
  return typeof value === "object" && value !== null && typeof value.pointerId === "number" ? value : null;
}
function elementTarget(event) {
  if (typeof event !== "object" || event === null || !("target" in event)) return null;
  const target = event.target;
  return typeof target === "object" && target !== null && target.nodeType === 1 ? target : null;
}
function claimPointerEvent(event) {
  event.preventDefault();
  event.stopPropagation();
}
function capturePointer(target, pointerId) {
  try {
    target.setPointerCapture(pointerId);
  } catch (e) {
  }
}
function releasePointerCapture(target, pointerId) {
  try {
    target.releasePointerCapture(pointerId);
  } catch (e) {
  }
}
function sourceLineFromInput(view, input) {
  var _a;
  const target = elementTarget(nativePointerEvent(input.native));
  const handle = (_a = target == null ? void 0 : target.closest(`.${HANDLE_CLASS}`)) != null ? _a : null;
  if (!handle || !view.dom.contains(handle)) return null;
  const fromAttr = Number(handle.getAttribute("data-block-start"));
  if (Number.isInteger(fromAttr) && fromAttr >= 1 && fromAttr <= view.state.doc.lines) {
    return fromAttr;
  }
  return lineAtPoint(view, input.point);
}
function lineAtPoint(view, point) {
  const contentRect = view.contentDOM.getBoundingClientRect();
  if (point.y <= contentRect.top) return 1;
  if (point.y >= contentRect.bottom) return view.state.doc.lines + 1;
  const pos = view.posAtCoords({ x: Math.max(contentRect.left + 1, point.x), y: point.y }, false);
  if (typeof pos !== "number") return null;
  return view.state.doc.lineAt(pos).number;
}
function resolveDropPosition(view, point, selection, sourceIndentWidth, targetIndentWidth, options, sourceDoc, listGripTargeting = false) {
  const hitLine = lineAtPoint(view, point);
  if (hitLine === null) return null;
  const doc = view.state.doc;
  const tabSize = view.state.facet(import_state4.EditorState.tabSize);
  const indentUnit = resolveListIndentUnit(options);
  const inDoc = hitLine >= 1 && hitLine <= doc.lines;
  return locateDropPosition({
    doc,
    sourceDoc,
    selection,
    hitLine,
    belowMid: inDoc ? belowMid(view, hitLine, point.y) : hitLine > doc.lines,
    sourceIndentWidth,
    targetIndentWidth,
    tabSize,
    indentUnit,
    listGripTargeting
  });
}
function resolveDropPositionAtPoint(sourceView, point, selection, options) {
  var _a, _b, _c, _d;
  const source = selection.blocks[0];
  if (!source) return null;
  const sourceDoc = sourceView.state.doc;
  if (source.lines.startLine < 1 || source.lines.startLine > sourceDoc.lines) return null;
  const indentUnit = resolveListIndentUnit(options);
  const sourceIndentWidth = source.type === "list-item" ? parseLine(sourceDoc.line(source.lines.startLine).text, sourceView.state.facet(import_state4.EditorState.tabSize)).indent.width : 0;
  const gripOffset = source.type === "list-item" ? (_a = options.listGripOffsetPx) == null ? void 0 : _a.call(options, sourceView, sourceIndentWidth) : void 0;
  const space = (_b = pointerDocument()) != null ? _b : sourceView.dom.ownerDocument;
  const sourceBounds = gripOffset !== void 0 && sourceIndentWidth > 0 && space === sourceView.dom.ownerDocument ? sourceView.dom.getBoundingClientRect() : null;
  let targetHit = locateEditor(point.x, point.y, space);
  if (!targetHit && sourceBounds && point.x < sourceBounds.left && point.y >= sourceBounds.top && point.y <= sourceBounds.bottom && point.x >= sourceBounds.left - resolveListIndentWidthPx(options, sourceView)) {
    targetHit = { view: sourceView, x: point.x, y: point.y };
  }
  if (!targetHit) return null;
  const targetPoint = { x: targetHit.x, y: targetHit.y };
  const moveSource = sourceDocForDrop(sourceView, targetHit.view, options.documentKey);
  if (!moveSource) return null;
  const y = (_d = (_c = options.reorderProbeY) == null ? void 0 : _c.call(options, sourceView, targetHit.view, targetPoint, selection)) != null ? _d : targetPoint.y;
  let targetIndentWidth = sourceIndentWidth;
  if (source.type === "list-item") {
    const stepPx = resolveListIndentWidthPx(options, targetHit.view);
    if (stepPx > 0) {
      const left = contentLeft(options, targetHit.view);
      let horizontalSteps = Math.max(0, Math.round((targetPoint.x + (gripOffset != null ? gripOffset : 0) - left) / stepPx));
      if (sourceBounds && gripOffset !== void 0 && targetHit.view === sourceView) {
        const sourceStep = sourceIndentWidth / indentUnit;
        const gripX = left + sourceStep * stepPx - gripOffset;
        const outdentDistance = Math.min(stepPx / 2, Math.max(4, gripX - sourceBounds.left - 1));
        if (targetPoint.x <= gripX - outdentDistance) {
          horizontalSteps = Math.min(horizontalSteps, Math.max(0, Math.round(sourceStep) - 1));
        }
      }
      targetIndentWidth = horizontalSteps * indentUnit;
    }
  }
  const position = resolveDropPosition(
    targetHit.view,
    { x: targetPoint.x, y },
    selection,
    sourceIndentWidth,
    targetIndentWidth,
    options,
    moveSource,
    gripOffset !== void 0
  );
  if (position === null) return null;
  return snapDrop({
    raw: position,
    sourceDoc: moveSource,
    selection,
    sourceIndentWidth,
    targetIndentWidth,
    tabSize: targetHit.view.state.facet(import_state4.EditorState.tabSize),
    indentUnit
  });
}
function lineAtScreenPoint(point, doc) {
  var _a;
  const hit = locateEditor(point.x, point.y, (_a = pointerDocument()) != null ? _a : doc);
  if (!hit) return null;
  return lineAtPoint(hit.view, { x: hit.x, y: hit.y });
}
function belowMid(view, line, y) {
  const from = view.state.doc.line(line).from;
  try {
    const block = view.lineBlockAt(from);
    return y > view.documentTop + (block.top + block.bottom) / 2;
  } catch (e) {
    const coords = view.coordsAtPos(from, 1);
    if (!coords) return false;
    return y > coords.top + view.defaultLineHeight / 2;
  }
}
var dragTransitionEffect = import_state3.StateEffect.define();
function dragRuntime(options) {
  return import_view4.ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.view = view;
        this.runtime = null;
        this.unregisterView = null;
        this.scrollingDocument = null;
        this.onScroll = () => {
          var _a2;
          const doc = this.scrollingDocument;
          if (!doc || this.scrollFrame !== void 0) return;
          this.scrollFrame = (_a2 = doc.defaultView) == null ? void 0 : _a2.requestAnimationFrame(() => {
            this.scrollFrame = void 0;
            withPointerDocument(doc, () => {
              var _a22;
              return (_a22 = this.runtime) == null ? void 0 : _a22.refreshPreview();
            });
          });
        };
        var _a;
        if (!isDraggerEnabled(options, view)) return;
        this.unregisterView = registerView(view);
        const locateOverride = resolvePerView(options.locate, view);
        const externalTarget = resolvePerView(options.externalTarget, view);
        const ux = resolvePerView(options.ux, view);
        const commit = (_a = resolvePerView(options.commit, view)) != null ? _a : { apply: applyCommit };
        const rawInput = pointerInput(view);
        const input = {
          ...rawInput,
          onPress: (handler) => rawInput.onPress((press) => {
            if (isDraggerEnabled(options, view)) handler(press);
          })
        };
        this.runtime = new DraggerRuntime({
          input,
          document: {
            getDoc: () => view.state.doc,
            sourceForDrop: options.documentKey ? (targetDoc) => {
              const target = viewForDoc(targetDoc);
              return target && sourceDocForDrop(view, target, options.documentKey);
            } : void 0
          },
          locate: {
            sourceLineFromInput: (input2) => {
              var _a2, _b;
              return (_b = (_a2 = locateOverride == null ? void 0 : locateOverride.sourceLineFromInput) == null ? void 0 : _a2.call(locateOverride, input2)) != null ? _b : sourceLineFromInput(view, input2);
            },
            resolveDropPosition: (point, context) => {
              var _a2;
              if (options.previewEdits) this.watchScroll((_a2 = pointerDocument()) != null ? _a2 : view.dom.ownerDocument);
              return resolveDropPositionWithExternalTarget(
                externalTarget == null ? void 0 : externalTarget.resolveDropPosition,
                (fallbackPoint, fallbackContext) => {
                  var _a3, _b;
                  return (_b = (_a3 = locateOverride == null ? void 0 : locateOverride.resolveDropPosition) == null ? void 0 : _a3.call(locateOverride, fallbackPoint, fallbackContext)) != null ? _b : resolveDropPositionAtPoint(view, fallbackPoint, fallbackContext.selection, options);
                },
                point,
                context
              );
            },
            lineFromPoint: (point) => {
              var _a2, _b, _c;
              return (_c = (_b = (_a2 = locateOverride == null ? void 0 : locateOverride.lineFromPoint) == null ? void 0 : _a2.call(locateOverride, point)) != null ? _b : lineAtScreenPoint(point, view.dom.ownerDocument)) != null ? _c : lineAtPoint(view, point);
            }
          },
          commit,
          previewEdits: options.previewEdits,
          onChange: (output) => {
            var _a2;
            const hasDragOutput = output.outputs.some(
              (o) => o.type === "drag_source_changed" || o.type === "drag_over" || o.type === "dropped" || o.type === "cancelled" || o.type === "terminal"
            );
            if (hasDragOutput) {
              broadcastToLiveViews((v) => v.dispatch({ effects: dragTransitionEffect.of(output) }));
            } else {
              view.dispatch({ effects: dragTransitionEffect.of(output) });
            }
            if (output.outputs.some((item) => item.type === "terminal")) this.watchScroll(null);
            (_a2 = options.onChange) == null ? void 0 : _a2.call(options, output);
          },
          config: () => {
            const raw = typeof options.config === "function" ? options.config() : options.config;
            return resolveConfig({
              tabSize: view.state.facet(import_state3.EditorState.tabSize),
              listIndentUnit: raw.listIndentUnit
            });
          },
          ux
        });
        this.runtime.mount();
      }
      watchScroll(doc) {
        var _a, _b, _c;
        if (doc === this.scrollingDocument) return;
        (_a = this.scrollingDocument) == null ? void 0 : _a.removeEventListener("scroll", this.onScroll, true);
        if (this.scrollFrame !== void 0) {
          (_c = (_b = this.scrollingDocument) == null ? void 0 : _b.defaultView) == null ? void 0 : _c.cancelAnimationFrame(this.scrollFrame);
          this.scrollFrame = void 0;
        }
        this.scrollingDocument = doc;
        doc == null ? void 0 : doc.addEventListener("scroll", this.onScroll, { capture: true, passive: true });
      }
      update(update) {
        const runtime = this.runtime;
        const selection = runtime == null ? void 0 : runtime.state;
        if (!update.docChanged || (selection == null ? void 0 : selection.type) !== "selecting") return;
        queueMicrotask(() => {
          if ((runtime == null ? void 0 : runtime.state) === selection) runtime.clearSelection();
        });
      }
      destroy() {
        var _a, _b;
        this.watchScroll(null);
        (_a = this.runtime) == null ? void 0 : _a.destroy();
        (_b = this.unregisterView) == null ? void 0 : _b.call(this);
      }
    }
  );
}
function resolveDropPositionWithExternalTarget(resolveExternal, resolveFallback, point, context) {
  const external = resolveExternal == null ? void 0 : resolveExternal(point, context);
  return external === void 0 ? resolveFallback(point, context) : external;
}
function scrollPort(getDoc = () => document) {
  return {
    nudge(point, cfg) {
      var _a;
      const scroller = (_a = getDoc().elementFromPoint(point.x, point.y)) == null ? void 0 : _a.closest(".cm-scroller");
      if (!scroller) return;
      const rect = scroller.getBoundingClientRect();
      let dy = 0;
      const top = point.y - rect.top;
      const bottom = rect.bottom - point.y;
      if (top >= 0 && top < cfg.edgeZonePx) {
        dy = -cfg.maxSpeedPx * (1 - top / cfg.edgeZonePx);
      } else if (bottom >= 0 && bottom < cfg.edgeZonePx) {
        dy = cfg.maxSpeedPx * (1 - bottom / cfg.edgeZonePx);
      }
      if (dy !== 0) scroller.scrollTop += dy;
    }
  };
}
var editorAttributes = import_view.EditorView.editorAttributes.of({ class: EDITOR_CLASS });
function mdDragger(options) {
  return [
    editorAttributes,
    listIndentUnitFacet.of(resolveListIndentUnit(options)),
    dragHandleGutter(options),
    dragRuntime(options)
  ];
}

// ../md-dragger/dist/npm/domain.mjs
function isHorizontalRuleLine2(text) {
  if (!text) return false;
  const trimmed = text.trim();
  if (trimmed.length < 3) return false;
  return /^([-*_])(?:\s*\1){2,}$/.test(trimmed);
}
function isCalloutLine2(text) {
  if (!text) return false;
  return /^(\s*> ?)+\s*\[!/.test(text.trimStart());
}
function isTableLine2(text) {
  if (!text) return false;
  return text.trimStart().startsWith("|");
}
function isMathFenceLine2(text) {
  if (!text) return false;
  return text.trimStart().startsWith("$$");
}
function isCodeFenceLine2(text) {
  if (!text) return false;
  return text.trimStart().startsWith("```");
}
var fenceLazyScanCache2 = /* @__PURE__ */ new WeakMap();
function isSingleLineMathFence2(lineText) {
  const trimmed = lineText.trimStart();
  if (!trimmed.startsWith("$$")) return false;
  return trimmed.slice(2).includes("$$");
}
function assignFenceRangeByLine2(rangeByLine, startLine, endLine) {
  const range = { startLine, endLine };
  for (let i = startLine; i <= endLine; i++) {
    rangeByLine.set(i, range);
  }
}
function createFenceLazyScanState2() {
  return {
    scannedUntilLine: 0,
    openCodeStartLine: 0,
    openCodeLength: 0,
    openMathStartLine: 0,
    fullyScanned: false,
    codeRangeByLine: /* @__PURE__ */ new Map(),
    mathRangeByLine: /* @__PURE__ */ new Map()
  };
}
function getFenceLazyScanState2(doc) {
  const cached = fenceLazyScanCache2.get(doc);
  if (cached) return cached;
  const created = createFenceLazyScanState2();
  fenceLazyScanCache2.set(doc, created);
  return created;
}
function scanFenceLine2(state, lineNumber, text) {
  var _a;
  if (state.openCodeStartLine !== 0) {
    const closing = (_a = /^(\x60+)[ \t]*$/.exec(text.trimStart())) == null ? void 0 : _a[1];
    if (closing && closing.length >= state.openCodeLength) {
      assignFenceRangeByLine2(state.codeRangeByLine, state.openCodeStartLine, lineNumber);
      state.openCodeStartLine = 0;
    }
    return;
  }
  if (state.openMathStartLine !== 0) {
    if (isMathFenceLine2(text)) {
      assignFenceRangeByLine2(state.mathRangeByLine, state.openMathStartLine, lineNumber);
      state.openMathStartLine = 0;
    }
    return;
  }
  if (isCodeFenceLine2(text)) {
    state.openCodeStartLine = lineNumber;
    state.openCodeLength = /^\x60+/.exec(text.trimStart())[0].length;
    return;
  }
  if (isMathFenceLine2(text)) {
    if (isSingleLineMathFence2(text)) {
      assignFenceRangeByLine2(state.mathRangeByLine, lineNumber, lineNumber);
    } else {
      state.openMathStartLine = lineNumber;
    }
  }
}
function finalizeFenceStateAtDocEnd2(state) {
  if (state.openCodeStartLine !== 0) {
    assignFenceRangeByLine2(state.codeRangeByLine, state.openCodeStartLine, state.openCodeStartLine);
    state.openCodeStartLine = 0;
  }
  state.openMathStartLine = 0;
  state.fullyScanned = true;
}
function ensureFenceScanComplete2(doc) {
  const state = getFenceLazyScanState2(doc);
  if (state.fullyScanned) return state;
  let cursor = state.scannedUntilLine + 1;
  while (cursor <= doc.lines) {
    scanFenceLine2(state, cursor, doc.line(cursor).text);
    cursor++;
  }
  state.scannedUntilLine = Math.max(state.scannedUntilLine, cursor - 1);
  finalizeFenceStateAtDocEnd2(state);
  return state;
}
function findMathBlockRange2(doc, lineNumber) {
  var _a;
  if (lineNumber < 1 || lineNumber > doc.lines) return null;
  const state = ensureFenceScanComplete2(doc);
  return (_a = state.mathRangeByLine.get(lineNumber)) != null ? _a : null;
}
function findCodeBlockRange2(doc, lineNumber) {
  var _a;
  if (lineNumber < 1 || lineNumber > doc.lines) return null;
  const state = ensureFenceScanComplete2(doc);
  return (_a = state.codeRangeByLine.get(lineNumber)) != null ? _a : null;
}
function indentWidth2(raw, tabSize) {
  let width = 0;
  for (const ch of raw) {
    width += ch === "	" ? tabSize : 1;
  }
  return width;
}
function splitQuote2(line) {
  const match = line.match(/^(\s*> ?)+/);
  if (!match) return { prefix: "", depth: 0, rest: line };
  const prefix = match[0];
  return {
    prefix,
    depth: (prefix.match(/>/g) || []).length,
    rest: line.slice(prefix.length)
  };
}
function parseMarkerAndBody2(rest) {
  var _a;
  const indentMatch = rest.match(/^(\s*)/);
  const indentRaw = (_a = indentMatch == null ? void 0 : indentMatch[1]) != null ? _a : "";
  const afterIndent = rest.slice(indentRaw.length);
  const headingMatch = afterIndent.match(/^(#{1,6})\s+/);
  if (headingMatch) {
    const text = headingMatch[0];
    const level = headingMatch[1].length;
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "heading", text, level },
      body: afterIndent.slice(text.length)
    };
  }
  if (isHorizontalRuleLine2(afterIndent)) {
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "hr", text: afterIndent },
      body: ""
    };
  }
  if (isCodeFenceLine2(afterIndent)) {
    const info = afterIndent.replace(/^```\s*/, "").trim() || void 0;
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "fence", text: afterIndent, fence: "code", info },
      body: ""
    };
  }
  if (isMathFenceLine2(afterIndent)) {
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "fence", text: afterIndent, fence: "math" },
      body: ""
    };
  }
  if (isTableLine2(afterIndent)) {
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "table-row", text: afterIndent },
      body: ""
    };
  }
  if (isCalloutLine2(afterIndent) || /^\[![^\]]+\]/.test(afterIndent)) {
    const m = afterIndent.match(/^\[!([^\]]+)\]\s*/);
    if (m) {
      return {
        indent: { raw: indentRaw, width: 0 },
        marker: { kind: "callout", text: m[0], calloutType: m[1] },
        body: afterIndent.slice(m[0].length)
      };
    }
  }
  const taskMatch = afterIndent.match(/^([-*+])\s\[([ xX])\]\s+/);
  if (taskMatch) {
    const text = taskMatch[0];
    const checked = taskMatch[2] !== " ";
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "list", text, markerType: "task", checked },
      body: afterIndent.slice(text.length)
    };
  }
  const unorderedMatch = afterIndent.match(/^([-*+])\s+/);
  if (unorderedMatch) {
    const text = unorderedMatch[0];
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "list", text, markerType: "unordered" },
      body: afterIndent.slice(text.length)
    };
  }
  const orderedMatch = afterIndent.match(/^(\d+)[.)]\s+/);
  if (orderedMatch) {
    const text = orderedMatch[0];
    return {
      indent: { raw: indentRaw, width: 0 },
      marker: { kind: "list", text, markerType: "ordered" },
      body: afterIndent.slice(text.length)
    };
  }
  return {
    indent: { raw: indentRaw, width: 0 },
    marker: null,
    body: afterIndent
  };
}
function parseLine2(text, tabSize) {
  const { prefix, depth, rest } = splitQuote2(text);
  const { indent, marker, body } = parseMarkerAndBody2(rest);
  return {
    raw: text,
    quote: { depth, prefix },
    indent: {
      raw: indent.raw,
      width: indentWidth2(indent.raw, tabSize)
    },
    marker,
    body
  };
}
function isListLine2(p) {
  var _a;
  return ((_a = p.marker) == null ? void 0 : _a.kind) === "list";
}
var lineMapCache2 = /* @__PURE__ */ new WeakMap();
var EMPTY_LINE_META2 = {
  isEmpty: true,
  isList: false,
  isQuote: false,
  isCallout: false,
  isTable: false,
  isHr: false,
  indentWidth: 0,
  quoteDepth: 0
};
function createLineMetaFromText2(text, tabSize) {
  const parsed = parseLine2(text, tabSize);
  const isEmpty = text.trim().length === 0;
  return {
    isEmpty,
    isList: isListLine2(parsed),
    isQuote: parsed.quote.depth > 0,
    isCallout: isCalloutLine2(text),
    isTable: text.trimStart().startsWith("|"),
    isHr: isHorizontalRuleLine2(text),
    indentWidth: parsed.indent.width,
    quoteDepth: parsed.quote.depth
  };
}
function createLineMetaArray2(doc, tabSize) {
  var _a;
  const lineMeta = Array(doc.lines + 1);
  lineMeta[0] = EMPTY_LINE_META2;
  for (let i = 1; i <= doc.lines; i++) {
    lineMeta[i] = createLineMetaFromText2((_a = doc.line(i).text) != null ? _a : "", tabSize);
  }
  return lineMeta;
}
function buildLineMapIndexes2(lineMeta, totalLines) {
  var _a, _b, _c;
  const prevNonEmpty2 = new Int32Array(totalLines + 2);
  const nextNonEmpty2 = new Int32Array(totalLines + 2);
  const prevListLine = new Int32Array(totalLines + 2);
  const listParentLine = new Int32Array(totalLines + 2);
  const listSubtreeEndLine = new Int32Array(totalLines + 2);
  let previous = 0;
  let previousList = 0;
  const listStack = [];
  for (let i = 1; i <= totalLines; i++) {
    const meta = (_a = lineMeta[i]) != null ? _a : EMPTY_LINE_META2;
    if (!meta.isEmpty) {
      previous = i;
    }
    prevNonEmpty2[i] = previous;
    if (meta.isEmpty) {
      prevListLine[i] = previousList;
      continue;
    }
    while (listStack.length > 0) {
      const topLine = listStack[listStack.length - 1];
      const topMeta = (_b = lineMeta[topLine]) != null ? _b : EMPTY_LINE_META2;
      if (meta.indentWidth > topMeta.indentWidth) {
        break;
      }
      listStack.pop();
    }
    for (const ancestorLine of listStack) {
      listSubtreeEndLine[ancestorLine] = i;
    }
    prevListLine[i] = previousList;
    if (!meta.isList) {
      continue;
    }
    listParentLine[i] = listStack.length > 0 ? listStack[listStack.length - 1] : 0;
    listSubtreeEndLine[i] = i;
    listStack.push(i);
    previousList = i;
  }
  let next = 0;
  for (let i = totalLines; i >= 1; i--) {
    const meta = (_c = lineMeta[i]) != null ? _c : EMPTY_LINE_META2;
    if (!meta.isEmpty) {
      next = i;
    }
    nextNonEmpty2[i] = next;
  }
  return {
    prevNonEmpty: prevNonEmpty2,
    nextNonEmpty: nextNonEmpty2,
    prevListLine,
    listParentLine,
    listSubtreeEndLine
  };
}
function createLineMapFromMeta2(doc, tabSize, lineMeta) {
  const indexes = buildLineMapIndexes2(lineMeta, doc.lines);
  return {
    doc,
    lineMeta,
    prevNonEmpty: indexes.prevNonEmpty,
    nextNonEmpty: indexes.nextNonEmpty,
    prevListLine: indexes.prevListLine,
    listParentLine: indexes.listParentLine,
    listSubtreeEndLine: indexes.listSubtreeEndLine,
    tabSize
  };
}
function buildLineMap2(doc, options) {
  const tabSize = options.tabSize;
  const lineMeta = createLineMetaArray2(doc, tabSize);
  return createLineMapFromMeta2(doc, tabSize, lineMeta);
}
function getCachedLineMapForDoc2(doc, tabSize) {
  var _a, _b;
  if (!doc || typeof doc !== "object") return null;
  return (_b = (_a = lineMapCache2.get(doc)) == null ? void 0 : _a.get(tabSize)) != null ? _b : null;
}
function setCachedLineMapForDoc2(doc, tabSize, lineMap) {
  const byTabSize = lineMapCache2.get(doc);
  if (byTabSize) {
    byTabSize.set(tabSize, lineMap);
    return;
  }
  lineMapCache2.set(doc, /* @__PURE__ */ new Map([[tabSize, lineMap]]));
}
function getLineMap2(doc, options) {
  const tabSize = options.tabSize;
  if (!doc || typeof doc !== "object") {
    return buildLineMap2(doc, { tabSize });
  }
  const cached = getCachedLineMapForDoc2(doc, tabSize);
  if (cached) {
    return cached;
  }
  const built = buildLineMap2(doc, { tabSize });
  setCachedLineMapForDoc2(doc, tabSize, built);
  return built;
}
function peekCachedLineMap2(doc, options) {
  const tabSize = options.tabSize;
  if (!doc || typeof doc !== "object") return null;
  return getCachedLineMapForDoc2(doc, tabSize);
}
function getLineMetaAt2(lineMap, lineNumber) {
  var _a;
  if (lineNumber < 1 || lineNumber >= lineMap.lineMeta.length) return null;
  return (_a = lineMap.lineMeta[lineNumber]) != null ? _a : null;
}
var BlockType = /* @__PURE__ */ ((BlockType2) => {
  BlockType2["Paragraph"] = "paragraph";
  BlockType2["Heading"] = "heading";
  BlockType2["ListItem"] = "list-item";
  BlockType2["CodeBlock"] = "code-block";
  BlockType2["Blockquote"] = "blockquote";
  BlockType2["Table"] = "table";
  BlockType2["MathBlock"] = "math-block";
  BlockType2["Callout"] = "callout";
  BlockType2["HorizontalRule"] = "hr";
  BlockType2["Unknown"] = "unknown";
  return BlockType2;
})(BlockType || {});
function detectBlockType2(lineText, tabSize) {
  var _a, _b, _c, _d, _e, _f;
  const p = parseLine2(lineText, tabSize);
  if (((_a = p.marker) == null ? void 0 : _a.kind) === "heading") return "heading";
  if (((_b = p.marker) == null ? void 0 : _b.kind) === "hr") return "hr";
  if (((_c = p.marker) == null ? void 0 : _c.kind) === "list") return "list-item";
  if (((_d = p.marker) == null ? void 0 : _d.kind) === "fence") {
    return p.marker.fence === "code" ? "code-block" : "math-block";
  }
  if (((_e = p.marker) == null ? void 0 : _e.kind) === "table-row") return "table";
  if (((_f = p.marker) == null ? void 0 : _f.kind) === "callout") return "callout";
  if (p.quote.depth > 0) return "blockquote";
  if (p.body.trim().length === 0 && !p.marker) return "unknown";
  return "paragraph";
}
function isCalloutHeaderLine2(text, tabSize) {
  var _a;
  return ((_a = parseLine2(text, tabSize).marker) == null ? void 0 : _a.kind) === "callout";
}
function isInsideCalloutContainer2(doc, lineNumber, depth, tabSize) {
  var _a;
  for (let i = lineNumber; i >= 1; i--) {
    const text = doc.line(i).text;
    const p = parseLine2(text, tabSize);
    if (p.quote.depth === 0 || p.quote.depth < depth) break;
    if (((_a = p.marker) == null ? void 0 : _a.kind) === "callout" || isCalloutHeaderLine2(text, tabSize)) return true;
  }
  return false;
}
function getBlockquoteContainerRange2(doc, lineNumber, depth, tabSize) {
  let startLine = lineNumber;
  for (let i = lineNumber - 1; i >= 1; i--) {
    const d = parseLine2(doc.line(i).text, tabSize).quote.depth;
    if (d === 0 || d < depth) break;
    startLine = i;
  }
  let endLine = lineNumber;
  for (let i = lineNumber + 1; i <= doc.lines; i++) {
    const d = parseLine2(doc.line(i).text, tabSize).quote.depth;
    if (d === 0 || d < depth) break;
    endLine = i;
  }
  return { startLine, endLine };
}
function getListItemSubtreeRange2(doc, lineNumber, tabSize) {
  const current = parseLine2(doc.line(lineNumber).text, tabSize);
  const currentIndent = current.indent.width;
  let endLine = lineNumber;
  for (let i = lineNumber + 1; i <= doc.lines; i++) {
    const nextText = doc.line(i).text;
    if (nextText.trim().length === 0) {
      const lookahead = findNextNonEmptyLine2(doc, i + 1, tabSize);
      if (!lookahead || lookahead.isList && lookahead.indentWidth <= currentIndent || lookahead.indentWidth <= currentIndent) {
        break;
      }
      endLine = i;
      continue;
    }
    const next = parseLine2(nextText, tabSize);
    if (isListLine2(next) && next.indent.width <= currentIndent) {
      break;
    }
    if (isListLine2(next) || next.indent.width > currentIndent) {
      endLine = i;
      continue;
    }
    break;
  }
  return { startLine: lineNumber, endLine };
}
function findNextNonEmptyLine2(doc, fromLine, tabSize) {
  for (let i = fromLine; i <= doc.lines; i++) {
    const text = doc.line(i).text;
    if (text.trim().length === 0) continue;
    const p = parseLine2(text, tabSize);
    return { isList: isListLine2(p), indentWidth: p.indent.width };
  }
  return null;
}
var blockDetectionCache2 = /* @__PURE__ */ new WeakMap();
var LINE_MAP_EAGER_MAX2 = 3e4;
var YAML_FENCE_RE2 = /^-{3}\s*$/;
var yamlEndCache2 = /* @__PURE__ */ new WeakMap();
function yamlEndLine2(doc) {
  const cached = yamlEndCache2.get(doc);
  if (cached !== void 0) return cached;
  let endLine = 0;
  if (doc.lines >= 2 && YAML_FENCE_RE2.test(doc.line(1).text)) {
    for (let i = 2; i <= doc.lines; i++) {
      if (YAML_FENCE_RE2.test(doc.line(i).text)) {
        endLine = i;
        break;
      }
    }
  }
  yamlEndCache2.set(doc, endLine);
  return endLine;
}
function inYamlFrontmatter2(doc, lineNumber) {
  const endLine = yamlEndLine2(doc);
  return endLine > 0 && lineNumber >= 1 && lineNumber <= endLine;
}
function detectBlockUncached2(doc, lineNumber, tabSize) {
  if (lineNumber < 1 || lineNumber > doc.lines) {
    return null;
  }
  if (inYamlFrontmatter2(doc, lineNumber)) {
    return null;
  }
  const lineText = doc.line(lineNumber).text;
  let blockType = detectBlockType2(lineText, tabSize);
  const codeRange = findCodeBlockRange2(doc, lineNumber);
  const mathRange = findMathBlockRange2(doc, lineNumber);
  if (codeRange) {
    blockType = "code-block";
  }
  if (mathRange) {
    blockType = "math-block";
  }
  if (blockType === "unknown") {
    return null;
  }
  let startLine = lineNumber;
  let endLine = lineNumber;
  if (blockType === "code-block" && codeRange) {
    startLine = codeRange.startLine;
    endLine = codeRange.endLine;
  }
  if (blockType === "math-block" && mathRange) {
    startLine = mathRange.startLine;
    endLine = mathRange.endLine;
  }
  if (blockType === "list-item") {
    let lineMap = peekCachedLineMap2(doc, { tabSize });
    if (!lineMap && doc.lines <= LINE_MAP_EAGER_MAX2) {
      lineMap = getLineMap2(doc, { tabSize });
    }
    const lineMeta = lineMap ? getLineMetaAt2(lineMap, lineNumber) : null;
    const subtreeEndLine = (lineMeta == null ? void 0 : lineMeta.isList) && lineMap ? lineMap.listSubtreeEndLine[lineNumber] : 0;
    if (subtreeEndLine >= lineNumber) {
      endLine = subtreeEndLine;
    } else {
      endLine = getListItemSubtreeRange2(doc, lineNumber, tabSize).endLine;
    }
  }
  if (blockType === "blockquote" || blockType === "callout") {
    const quoteDepth = parseLine2(lineText, tabSize).quote.depth;
    const inCallout = blockType === "callout" || isInsideCalloutContainer2(doc, lineNumber, quoteDepth, tabSize);
    if (inCallout) {
      const range = getBlockquoteContainerRange2(doc, lineNumber, quoteDepth, tabSize);
      startLine = range.startLine;
      endLine = range.endLine;
      blockType = "callout";
    } else {
      startLine = lineNumber;
      endLine = lineNumber;
      blockType = "blockquote";
    }
  }
  if (blockType === "table") {
    for (let i = lineNumber - 1; i >= 1; i--) {
      if (isTableLine2(doc.line(i).text)) startLine = i;
      else break;
    }
    for (let i = lineNumber + 1; i <= doc.lines; i++) {
      if (isTableLine2(doc.line(i).text)) endLine = i;
      else break;
    }
  }
  return {
    type: blockType,
    lines: { startLine, endLine }
  };
}
function detectBlock2(doc, lineNumber, options) {
  var _a;
  const tabSize = options.tabSize;
  let cacheByTabSize = blockDetectionCache2.get(doc);
  if (!cacheByTabSize) {
    cacheByTabSize = /* @__PURE__ */ new Map();
    blockDetectionCache2.set(doc, cacheByTabSize);
  }
  let perDocCache = cacheByTabSize.get(tabSize);
  if (!perDocCache) {
    perDocCache = /* @__PURE__ */ new Map();
    cacheByTabSize.set(tabSize, perDocCache);
  }
  if (perDocCache.has(lineNumber)) {
    return (_a = perDocCache.get(lineNumber)) != null ? _a : null;
  }
  const block = detectBlockUncached2(doc, lineNumber, tabSize);
  perDocCache.set(lineNumber, block);
  return block;
}
function planConvert(params) {
  var _a, _b;
  const span = (_b = (_a = params.block) == null ? void 0 : _a.lines) != null ? _b : params.lines;
  if (!span) return [];
  return planConvertLines(params.doc, span.startLine, span.endLine, params.to);
}
function resolveBlockTemplate(to) {
  if ("template" in to) return to;
  switch (to.type) {
    case "paragraph":
      return { template: "${content}" };
    case "heading":
      return { template: `${"#".repeat(to.level)} \${content}` };
    case "list-item":
      return {
        template: "${content}",
        linePrefix: to.markerType === "ordered" ? "${ordinal}. " : to.markerType === "task" ? "- [ ] " : "- "
      };
    case "blockquote":
      return { template: "${content}", linePrefix: "> " };
    case "code-block":
      return { template: "```\n${content}\n```" };
    case "math-block":
      return { template: "$$\n${content}\n$$" };
  }
}
function planConvertLines(doc, startLine, endLine, to) {
  const fenced = readFencedContent(doc, startLine, endLine);
  if (!("template" in to)) {
    if (to.type === "code-block" && (fenced == null ? void 0 : fenced.type) === "code-block") return [];
    if (to.type === "math-block" && (fenced == null ? void 0 : fenced.type) === "math-block") return [];
  }
  const contentLines = fenced ? fenced.contentLines.map(splitIndent) : Array.from({ length: endLine - startLine + 1 }, (_, i) => stripPrefix(doc.line(startLine + i).text));
  const target = resolveBlockTemplate(to);
  const from = doc.line(startLine).from;
  const toPos = doc.line(endLine).to;
  const formatted = formatBlockContent(contentLines, target);
  if (formatted === doc.sliceString(from, toPos)) return [];
  return [{ from, to: toPos, insert: formatted }];
}
function formatBlockContent(contentLines, target) {
  var _a;
  const formattedLines = contentLines.map((line, index) => {
    if (!target.linePrefix) return `${line.indentRaw}${line.body}`;
    const prefix = target.linePrefix.replace("${ordinal}", String(index + 1));
    return `${line.indentRaw}${prefix}${line.body}`;
  });
  const content = formattedLines.join("\n");
  const vars = (_a = target.variables) != null ? _a : {};
  return target.template.replace(
    /\$\{([a-zA-Z0-9_-]+)\}/g,
    (_, key) => {
      var _a2;
      return key === "content" ? content : (_a2 = vars[key]) != null ? _a2 : "";
    }
  );
}
function readFencedContent(doc, startLine, endLine) {
  const startText = doc.line(startLine).text;
  const endText = doc.line(endLine).text;
  if (isCodeFenceLine2(startText) && startLine < endLine && isCodeFenceLine2(endText)) {
    return { type: "code-block", contentLines: innerLines(doc, startLine, endLine) };
  }
  if (isMathFenceLine2(startText)) {
    if (startLine === endLine) {
      const content = singleLineMathBody(startText);
      if (content !== null) {
        return { type: "math-block", contentLines: [content] };
      }
    }
    if (startLine < endLine && isMathFenceLine2(endText)) {
      return { type: "math-block", contentLines: innerLines(doc, startLine, endLine) };
    }
  }
  return null;
}
function innerLines(doc, startLine, endLine) {
  const out = [];
  for (let n = startLine + 1; n < endLine; n++) out.push(doc.line(n).text);
  return out;
}
function singleLineMathBody(text) {
  const trimmed = text.trim();
  if (!trimmed.startsWith("$$") || !trimmed.endsWith("$$") || trimmed.length < 4) return null;
  return trimmed.slice(2, -2).trim();
}
function stripPrefix(text) {
  var _a;
  const quoteMatch = text.match(/^(\s*>\s?)*/);
  const withoutQuote = text.slice((_a = quoteMatch == null ? void 0 : quoteMatch[0].length) != null ? _a : 0);
  const { indentRaw, body } = splitIndent(withoutQuote);
  let rest = body.replace(/^#{1,6}\s+/, "");
  const calloutMatch = rest.match(/^\[![^\]]+\]\s*/);
  if (calloutMatch) rest = rest.slice(calloutMatch[0].length);
  const listMatch = rest.match(/^((?:[-*+]\s\[[ xX]\]\s+)|(?:[-*+]\s+)|(?:\d+[.)]\s+))/);
  if (listMatch) rest = rest.slice(listMatch[0].length);
  return { indentRaw, body: rest };
}
function splitIndent(text) {
  var _a;
  const m = text.match(/^(\s*)/);
  const indentRaw = (_a = m == null ? void 0 : m[0]) != null ? _a : "";
  return { indentRaw, body: text.slice(indentRaw.length) };
}
var COLUMNS_LANGUAGE2 = "columns";
var MAX_COLUMNS2 = 6;
function isColumnsOpening2(line) {
  return /^ {0,3}\x60{3,}columns[ \t]*$/.test(line);
}
function parseColumns2(source) {
  var _a;
  const lines = source.replace(/\r\n?/g, "\n").trimEnd().split("\n");
  let header;
  try {
    header = JSON.parse((_a = lines[0]) != null ? _a : "");
  } catch (e) {
    return null;
  }
  if (!header || header.dragger !== 1 || !Array.isArray(header.widths) || typeof header.separator !== "string" || !/^<!-- column(?::\d+)? -->$/.test(header.separator) || header.widths.length < 2 || header.widths.length > MAX_COLUMNS2 || !header.widths.every((weight) => typeof weight === "number" && Number.isFinite(weight) && weight > 0 && weight <= 1e4)) {
    return null;
  }
  if (lines[1] !== header.separator || lines[lines.length - 1] !== header.separator) return null;
  const columns = [];
  let first = 2;
  for (let i = first; i < lines.length; i++) {
    if (lines[i] !== header.separator) continue;
    const weight = header.widths[columns.length];
    if (weight === void 0) return null;
    columns.push({ markdown: lines.slice(first, i).join("\n"), weight });
    first = i + 1;
  }
  return columns.length === header.widths.length ? columns : null;
}
function formatColumns2(columns) {
  var _a;
  if (columns.length === 1) return columns[0].markdown;
  const lines = new Set(columns.flatMap((column) => column.markdown.split("\n")));
  let separator = "<!-- column -->";
  for (let i = 1; lines.has(separator); i++) separator = "<!-- column:" + i + " -->";
  const scale = Math.max(1, ...columns.map((column) => column.weight / 1e4));
  const body = [
    JSON.stringify({ dragger: 1, widths: columns.map((column) => column.weight / scale), separator }),
    separator,
    ...columns.flatMap((column) => [column.markdown, separator])
  ].join("\n");
  let length = 3;
  for (const line of lines) {
    const mark = (_a = /^\s*(\x60{3,})/.exec(line)) == null ? void 0 : _a[1];
    if (mark) length = Math.max(length, mark.length + 1);
  }
  const fence = String.fromCharCode(96).repeat(length);
  return fence + COLUMNS_LANGUAGE2 + "\n" + body + "\n" + fence;
}
function readColumnsAt2(doc, line) {
  const range = findCodeBlockRange2(doc, line);
  if (!range || range.endLine <= range.startLine || !isColumnsOpening2(doc.line(range.startLine).text)) return null;
  const opening = doc.line(range.startLine);
  const closing = doc.line(range.endLine);
  const columns = parseColumns2(doc.sliceString(opening.to + 1, closing.from - 1));
  return columns && { ...range, columns, from: opening.from, to: closing.to };
}
function columnTargetAt2(doc, line, tabSize, options = {}) {
  var _a;
  const block = detectBlock2(doc, line, { tabSize });
  if (!block || block.type === "hr") return null;
  const first = doc.line(block.lines.startLine);
  const parsed = parseLine2(first.text, tabSize);
  if (parsed.quote.depth > 1 || parsed.indent.width >= tabSize) return null;
  if (block.type === "list-item" && parsed.indent.width > 0) return null;
  if (parsed.quote.depth && block.type !== "blockquote" && block.type !== "callout") return null;
  if (options.includeHeadingSection && ((_a = parsed.marker) == null ? void 0 : _a.kind) === "heading" && block.type === "heading") {
    const startLine2 = block.lines.startLine;
    const endLine2 = headingSectionEnd2(doc, startLine2, parsed.marker.level, tabSize);
    return { ...block, lines: { startLine: startLine2, endLine: endLine2 } };
  }
  if (block.type !== "paragraph" && block.type !== "blockquote") return block;
  let { startLine, endLine } = block.lines;
  const continues = (row) => {
    var _a2;
    if (((_a2 = detectBlock2(doc, row, { tabSize })) == null ? void 0 : _a2.type) !== block.type) return false;
    const text = doc.line(row).text;
    return block.type === "blockquote" || !/^\s*(?:!?\[\[|!\[)/.test(text);
  };
  if (continues(line)) {
    while (startLine > 1 && continues(startLine - 1)) startLine--;
    while (endLine < doc.lines && continues(endLine + 1)) endLine++;
  }
  return { ...block, lines: { startLine, endLine } };
}
function headingSectionEnd2(doc, startLine, level, tabSize) {
  var _a;
  let endLine = startLine;
  for (let line = startLine + 1; line <= doc.lines; line++) {
    const text = doc.line(line).text;
    if (!text.trim()) continue;
    const { marker, quote, indent } = parseLine2(text, tabSize);
    if ((marker == null ? void 0 : marker.kind) === "heading" && marker.level <= level && quote.depth === 0 && indent.width < tabSize && ((_a = detectBlock2(doc, line, { tabSize })) == null ? void 0 : _a.type) === "heading") break;
    endLine = line;
  }
  return endLine;
}
function normalizeLineRange2(docLines, startLine, endLine) {
  if (docLines <= 0) {
    return { startLine: 1, endLine: 1 };
  }
  const safeStart = Math.max(1, Math.min(docLines, Math.min(startLine, endLine)));
  const safeEnd = Math.max(1, Math.min(docLines, Math.max(startLine, endLine)));
  return { startLine: safeStart, endLine: safeEnd };
}
function mergeLineRanges2(docLines, ranges) {
  const normalized = ranges.map((range) => normalizeLineRange2(docLines, range.startLine, range.endLine)).sort((a, b) => a.startLine - b.startLine || a.endLine - b.endLine);
  const merged = [];
  for (const range of normalized) {
    const last = merged[merged.length - 1];
    if (!last || range.startLine > last.endLine + 1) {
      merged.push({ ...range });
      continue;
    }
    if (range.endLine > last.endLine) {
      last.endLine = range.endLine;
    }
  }
  return merged;
}
function isLineNumberInRanges2(line, ranges) {
  for (const range of ranges) {
    if (line >= range.startLine && line <= range.endLine) return true;
  }
  return false;
}
function blockKey2(block) {
  return `${block.lines.startLine}:${block.lines.endLine}`;
}
function selectOne2(block) {
  return { blocks: [block] };
}
function selectBlocks2(blocks) {
  const sorted = [...blocks].sort(
    (a, b) => a.lines.startLine - b.lines.startLine || a.lines.endLine - b.lines.endLine
  );
  return { blocks: sorted };
}
function hasBlock2(selection, block) {
  const key = blockKey2(block);
  return selection.blocks.some((b) => blockKey2(b) === key);
}
function selectBlocksInLineRanges(doc, ranges, options) {
  const blocks = [];
  const seen = /* @__PURE__ */ new Set();
  for (const range of ranges) {
    if (range.startLine > range.endLine) continue;
    const start = Math.max(1, Math.min(doc.lines, range.startLine));
    const end = Math.max(1, Math.min(doc.lines, range.endLine));
    for (let line = start; line <= end; line += 1) {
      const block = detectBlock2(doc, line, options);
      if (block && !seen.has(blockKey2(block))) {
        seen.add(blockKey2(block));
        blocks.push(block);
      }
    }
  }
  return selectBlocks2(blocks);
}
function selectionLineRanges2(docLines, selection) {
  return mergeLineRanges2(
    docLines,
    selection.blocks.map((block) => block.lines)
  );
}
function moveSelectionLineRanges2(doc, selection) {
  const ranges = [];
  for (const range of selectionLineRanges2(doc.lines, selection)) {
    const previous = ranges[ranges.length - 1];
    if (previous && doc.sliceString(doc.line(previous.endLine).to, doc.line(range.startLine).from).trim() === "") {
      previous.endLine = range.endLine;
    } else {
      ranges.push(range);
    }
  }
  return ranges;
}
function resolveDeleteRange2(doc, sourceFrom, sourceTo) {
  if (sourceTo < doc.length) {
    return {
      from: sourceFrom,
      to: Math.min(sourceTo + 1, doc.length)
    };
  }
  if (sourceFrom > 0) {
    return {
      from: sourceFrom - 1,
      to: sourceTo
    };
  }
  return {
    from: sourceFrom,
    to: sourceTo
  };
}
function reject2(reason) {
  return { type: "reject", reason };
}
function planDelete(params) {
  const { doc, selection } = params;
  const ranges = selectionLineRanges2(doc.lines, selection);
  if (ranges.length === 0) return reject2("empty_selection");
  const changes = ranges.map((range) => {
    const startLine = doc.line(range.startLine);
    const endLine = doc.line(range.endLine);
    const { from, to } = resolveDeleteRange2(doc, startLine.from, endLine.to);
    return { from, to, insert: "" };
  }).filter((change) => change.to > change.from).sort((a, b) => b.from - a.from);
  if (changes.length === 0) return reject2("empty_selection");
  return { doc, changes };
}

// ../md-dragger/dist/npm/runtime.mjs
function selectionFromOutputs2(outputs) {
  let selection = null;
  for (const output of outputs) {
    if (output.type === "selection_changed" || output.type === "drag_source_changed" || output.type === "drag_over") {
      selection = output.selection;
    } else if (output.type === "cancelled" || output.type === "terminal" || output.type === "dropped") {
      selection = null;
    }
  }
  return selection;
}
function dropSeamState2(outputs, doc) {
  let position = null;
  let invalid = false;
  for (const output of outputs) {
    if (output.type === "drag_over") {
      const onView = output.drop.position && output.drop.position.doc === doc ? output.drop.position : null;
      position = onView;
      invalid = onView !== null && output.drop.rejectReason != null;
    } else if (output.type === "dropped" || output.type === "cancelled" || output.type === "terminal") {
      position = null;
    }
  }
  return { position, invalid };
}
function dragSelectionDoc2(outputs) {
  let doc = null;
  for (const output of outputs) {
    if (output.type === "drag_source_changed") {
      doc = output.sourceDoc;
    } else if (output.type === "drag_over") {
      doc = output.sourceDoc;
    } else if (output.type === "cancelled" || output.type === "terminal" || output.type === "dropped") {
      doc = null;
    }
  }
  return doc;
}

// ../md-dragger/dist/npm/runtime/modules.mjs
var TICK_MS = 16;
function autoScroll(port, config) {
  const cfg = () => typeof config === "function" ? config() : config;
  let tick = null;
  let point = null;
  const nudge = () => {
    if (point === null) return;
    const active = cfg();
    if (active.edgeZonePx <= 0 || active.maxSpeedPx <= 0) return;
    port.nudge(point, active);
  };
  const start = () => {
    stop();
    tick = setInterval(nudge, TICK_MS);
  };
  const stop = () => {
    if (tick !== null) {
      clearInterval(tick);
      tick = null;
    }
  };
  return {
    name: "auto-scroll",
    onDragStart(ctx) {
      point = ctx.point;
      start();
      nudge();
    },
    onDragMove(ctx) {
      point = ctx.point;
      nudge();
    },
    onDragEnd: stop,
    onCancel: stop,
    destroy: stop
  };
}

// src/plugin/block-type-menu.ts
var import_obsidian = require("obsidian");
var import_view6 = require("@codemirror/view");

// src/plugin/i18n/index.ts
var obsidian = __toESM(require("obsidian"));

// src/plugin/i18n/en.ts
var en = {
  // Block menu
  blockMenuParagraph: "Paragraph",
  blockMenuHeading: "Heading",
  blockMenuList: "List",
  blockMenuBulletList: "Bullet list",
  blockMenuNumberedList: "Numbered list",
  blockMenuTaskList: "Task list",
  blockMenuQuote: "Quote",
  blockMenuCallout: "Callout",
  blockMenuCalloutNote: "Note",
  blockMenuCalloutTip: "Tip",
  blockMenuCalloutWarning: "Warning",
  blockMenuCustom: "Custom",
  blockMenuCodeBlock: "Code block",
  blockMenuMathBlock: "Math block",
  blockMenuCopy: "Copy block",
  blockMenuCut: "Cut block",
  blockMenuDelete: "Delete block",
  blockMenuBack: "Back",
  blockMenuConversionFailed: "Unable to change block type.",
  blockMenuCopyFailed: "Unable to copy block.",
  blockMenuCutFailed: "Unable to cut block.",
  blockMenuDeleteFailed: "Unable to delete block.",
  headingAppearance: "Appearance",
  headingBehavior: "Behavior",
  headingBlockMenu: "Popup menu",
  customBlockStylesAdd: "Add custom style",
  customStyleLabel: "Label",
  customStyleLabelDesc: "Display name in the handle popup menu",
  customStyleIcon: "Icon",
  customStyleIconDesc: "Click the icon button to choose or type an icon identifier",
  customStyleTemplate: "Template",
  customStyleTemplateDesc: "Markdown template containing ${content} and optional ${var} tokens",
  customStyleTemplateRequired: "The template must contain ${content}.",
  customStyleVariables: "Variables",
  customStyleVariableName: "Name",
  customStyleVariableValue: "Value",
  customStyleAddVariable: "Add variable",
  customStyleRemoveVariable: "Remove variable",
  customStyleInvalidVariables: "Use unique variable names with letters, numbers, underscores or hyphens. The name content is reserved.",
  customStyleLinePrefix: "Line prefix",
  customStyleLinePrefixDesc: 'Optional prefix applied to each line of content (e.g. "> " for callouts)',
  customStyleModalTitleNew: "New custom block style",
  customStyleModalTitleEdit: "Edit custom block style",
  customStyleSave: "Save",
  customStyleCancel: "Cancel",
  handleColor: "Handle color",
  handleColorDesc: "Follow theme accent or pick a custom color",
  optionTheme: "Theme",
  optionCustom: "Custom",
  handleVisibility: "Handle visibility",
  handleVisibilityDesc: "Control how drag handles are displayed",
  optionHover: "Hover",
  optionAlways: "Always",
  optionHidden: "Hidden",
  selectionVisualStyle: "Block selection visual style",
  selectionVisualStyleDesc: "Shared highlight style",
  optionBlockSelectionVisualOutline: "Outline only",
  optionBlockSelectionVisualSubtle: "Subtle highlight",
  optionBlockSelectionVisualFilled: "Filled highlight",
  enableBlockSelectionHighlight: "Block selection highlight",
  enableBlockSelectionHighlightDesc: "Highlight the block being dragged",
  handleIcon: "Handle icon",
  handleIconDesc: "Choose the icon style for drag handles",
  customHandleIcon: "Custom handle icon",
  customHandleIconSearch: "Search icons\u2026",
  iconDot: "\u25CF dot",
  iconGripDots: "\u283F grip dots",
  iconGripLines: "\u2630 grip lines",
  iconSquare: "\u25A0 square",
  handleSize: "Handle size",
  handleSizeDesc: "Adjust the size of drag handles (px)",
  handleOffset: "Handle horizontal offset",
  handleOffsetDesc: "Negative = left, positive = right",
  handleGutterPosition: "Handle gutter side",
  handleGutterPositionDesc: "Show the handle gutter on the left or right side of the editor",
  optionLeft: "Left",
  optionRight: "Right",
  indicatorColor: "Indicator color",
  indicatorColorDesc: "Follow theme accent or pick a custom color",
  multiLineSelection: "Drag selected text blocks",
  multiLineSelectionDesc: "On desktop, select text across multiple lines before dragging a handle in the selection",
  mobileDragLongPressMs: "Mobile drag arm duration",
  mobileDragLongPressMsDesc: "On mobile (drag mode on), hold this long before a press can start a drag (ms)",
  autoScrollEdgeZonePx: "Auto-scroll edge zone",
  autoScrollEdgeZonePxDesc: "Distance from viewport edge to trigger auto-scroll while dragging (px)",
  autoScrollMaxSpeedPx: "Auto-scroll max speed",
  autoScrollMaxSpeedPxDesc: "Maximum pixels scrolled per frame during auto-scroll",
  disableMobileDragModeAfterDrop: "Disable drag mode after move",
  disableMobileDragModeAfterDropDesc: "On mobile, automatically exit drag mode after a block is moved successfully",
  mobileTextLongPressDrag: "Mobile text long-press drag",
  mobileTextLongPressDragDesc: "On mobile, long-press a text line or rendered block content to drag the current block directly without using the left handle",
  optionMobileDragModeToggleViewAction: "View actions"
};

// src/plugin/i18n/zh-cn.ts
var zhCn = {
  // Block menu
  blockMenuParagraph: "\u6BB5\u843D",
  blockMenuHeading: "\u6807\u9898",
  blockMenuList: "\u5217\u8868",
  blockMenuBulletList: "\u65E0\u5E8F\u5217\u8868",
  blockMenuNumberedList: "\u6709\u5E8F\u5217\u8868",
  blockMenuTaskList: "\u4EFB\u52A1\u5217\u8868",
  blockMenuQuote: "\u5F15\u7528",
  blockMenuCallout: "\u6807\u6CE8",
  blockMenuCalloutNote: "\u7B14\u8BB0",
  blockMenuCalloutTip: "\u63D0\u793A",
  blockMenuCalloutWarning: "\u8B66\u544A",
  blockMenuCustom: "\u81EA\u5B9A\u4E49",
  blockMenuCodeBlock: "\u4EE3\u7801\u5757",
  blockMenuMathBlock: "\u516C\u5F0F\u5757",
  blockMenuCopy: "\u590D\u5236\u5757",
  blockMenuCut: "\u526A\u5207\u5757",
  blockMenuDelete: "\u5220\u9664\u5757",
  blockMenuBack: "\u8FD4\u56DE",
  blockMenuConversionFailed: "\u65E0\u6CD5\u66F4\u6539\u5757\u7C7B\u578B\u3002",
  blockMenuCopyFailed: "\u65E0\u6CD5\u590D\u5236\u5757\u3002",
  blockMenuCutFailed: "\u65E0\u6CD5\u526A\u5207\u5757\u3002",
  blockMenuDeleteFailed: "\u65E0\u6CD5\u5220\u9664\u5757\u3002",
  // Headings
  headingAppearance: "\u5916\u89C2",
  headingBehavior: "\u884C\u4E3A",
  headingBlockMenu: "\u5F39\u51FA\u83DC\u5355",
  customBlockStylesAdd: "\u6DFB\u52A0\u81EA\u5B9A\u4E49\u6837\u5F0F",
  customStyleLabel: "\u6837\u5F0F\u540D\u79F0",
  customStyleLabelDesc: "\u5728\u624B\u67C4\u5F39\u51FA\u83DC\u5355\u4E2D\u663E\u793A\u7684\u540D\u79F0",
  customStyleIcon: "\u56FE\u6807",
  customStyleIconDesc: "\u70B9\u51FB\u56FE\u6807\u6309\u94AE\u9009\u62E9\u6216\u8F93\u5165\u56FE\u6807\u6807\u8BC6\u7B26",
  customStyleTemplate: "\u6A21\u677F",
  customStyleTemplateDesc: "Markdown \u6A21\u677F\uFF0C\u9700\u5305\u542B ${content}\uFF0C\u53EF\u9009 ${var} \u53D8\u91CF",
  customStyleTemplateRequired: "\u6A21\u677F\u5FC5\u987B\u5305\u542B ${content}\u3002",
  customStyleVariables: "\u53D8\u91CF",
  customStyleVariableName: "\u540D\u79F0",
  customStyleVariableValue: "\u503C",
  customStyleAddVariable: "\u6DFB\u52A0\u53D8\u91CF",
  customStyleRemoveVariable: "\u5220\u9664\u53D8\u91CF",
  customStyleInvalidVariables: "\u53D8\u91CF\u540D\u79F0\u4E0D\u80FD\u91CD\u590D\uFF0C\u53EA\u80FD\u4F7F\u7528\u82F1\u6587\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u4E0B\u5212\u7EBF\u6216\u8FDE\u5B57\u7B26\uFF1Bcontent \u4E3A\u4FDD\u7559\u540D\u79F0\u3002",
  customStyleLinePrefix: "\u9010\u884C\u524D\u7F00",
  customStyleLinePrefixDesc: "\u53EF\u9009\uFF0C\u4E3A\u6BCF\u884C\u6B63\u6587\u9644\u52A0\u7684\u524D\u7F00\uFF08\u5982\u5F15\u7528\u6216 Callout \u7684 > \uFF09",
  customStyleModalTitleNew: "\u65B0\u5EFA\u81EA\u5B9A\u4E49\u5757\u6837\u5F0F",
  customStyleModalTitleEdit: "\u7F16\u8F91\u81EA\u5B9A\u4E49\u5757\u6837\u5F0F",
  customStyleSave: "\u4FDD\u5B58",
  customStyleCancel: "\u53D6\u6D88",
  // Handle color
  handleColor: "\u624B\u67C4\u989C\u8272",
  handleColorDesc: "\u8DDF\u968F\u4E3B\u9898\u5F3A\u8C03\u8272\u6216\u81EA\u5B9A\u4E49\u989C\u8272",
  optionTheme: "\u8DDF\u968F\u4E3B\u9898\u8272",
  optionCustom: "\u81EA\u5B9A\u4E49",
  // Handle visibility
  handleVisibility: "\u624B\u67C4\u663E\u793A\u6A21\u5F0F",
  handleVisibilityDesc: "\u63A7\u5236\u62D6\u62FD\u624B\u67C4\u7684\u663E\u793A\u65B9\u5F0F",
  optionHover: "\u60AC\u505C\u663E\u793A",
  optionAlways: "\u59CB\u7EC8\u663E\u793A",
  optionHidden: "\u9690\u85CF",
  selectionVisualStyle: "\u62D6\u62FD\u6E90\u89C6\u89C9\u6837\u5F0F",
  selectionVisualStyleDesc: "\u7EDF\u4E00\u9AD8\u4EAE\u6837\u5F0F",
  optionBlockSelectionVisualOutline: "\u7EAF\u8FB9\u6846",
  optionBlockSelectionVisualSubtle: "\u7B80\u7EA6\u9AD8\u4EAE",
  optionBlockSelectionVisualFilled: "\u80CC\u666F\u589E\u5F3A",
  enableBlockSelectionHighlight: "\u62D6\u62FD\u6E90\u9AD8\u4EAE",
  enableBlockSelectionHighlightDesc: "\u9AD8\u4EAE\u88AB\u62D6\u52A8\u7684\u6E90\u5757",
  // Handle icon
  handleIcon: "\u624B\u67C4\u56FE\u6807",
  handleIconDesc: "\u9009\u62E9\u62D6\u62FD\u624B\u67C4\u7684\u56FE\u6807\u6837\u5F0F",
  customHandleIcon: "\u81EA\u5B9A\u4E49\u624B\u67C4\u56FE\u6807",
  customHandleIconSearch: "\u641C\u7D22\u56FE\u6807\u2026",
  iconDot: "\u25CF \u5706\u70B9",
  iconGripDots: "\u283F \u516D\u70B9\u6293\u624B",
  iconGripLines: "\u2630 \u4E09\u6A2A\u7EBF",
  iconSquare: "\u25A0 \u65B9\u5757",
  // Handle size
  handleSize: "\u624B\u67C4\u5927\u5C0F",
  handleSizeDesc: "\u8C03\u6574\u62D6\u62FD\u624B\u67C4\u7684\u5927\u5C0F\uFF08\u50CF\u7D20\uFF09",
  // Handle offset
  handleOffset: "\u624B\u67C4\u6A2A\u5411\u4F4D\u7F6E",
  handleOffsetDesc: "\u5411\u5DE6\u4E3A\u8D1F\u503C\uFF0C\u5411\u53F3\u4E3A\u6B63\u503C",
  handleGutterPosition: "\u624B\u67C4\u6240\u5728\u4FA7",
  handleGutterPositionDesc: "\u63A7\u5236\u624B\u67C4 gutter \u663E\u793A\u5728\u7F16\u8F91\u5668\u5DE6\u4FA7\u8FD8\u662F\u53F3\u4FA7",
  optionLeft: "\u5DE6\u4FA7",
  optionRight: "\u53F3\u4FA7",
  // Indicator color
  indicatorColor: "\u6307\u793A\u5668\u989C\u8272",
  indicatorColorDesc: "\u8DDF\u968F\u4E3B\u9898\u5F3A\u8C03\u8272\u6216\u81EA\u5B9A\u4E49\u989C\u8272",
  // Multi-line selection
  multiLineSelection: "\u591A\u884C\u9009\u533A\u62D6\u52A8",
  multiLineSelectionDesc: "\u684C\u9762\u7AEF\u5148\u9009\u4E2D\u591A\u884C\u6587\u5B57\uFF0C\u518D\u62D6\u52A8\u9009\u533A\u5185\u7684\u624B\u67C4\u5373\u53EF\u6574\u7EC4\u79FB\u52A8",
  mobileDragLongPressMs: "\u79FB\u52A8\u7AEF\u62D6\u62FD\u5C31\u7EEA\u65F6\u957F",
  mobileDragLongPressMsDesc: "\u79FB\u52A8\u7AEF\uFF08\u62D6\u62FD\u6A21\u5F0F\u5F00\u542F\u65F6\uFF09\u6309\u4F4F\u591A\u4E45\u540E\u53EF\u4EE5\u5F00\u59CB\u62D6\u62FD\uFF08\u6BEB\u79D2\uFF09",
  autoScrollEdgeZonePx: "\u81EA\u52A8\u6EDA\u52A8\u89E6\u53D1\u8DDD\u79BB",
  autoScrollEdgeZonePxDesc: "\u62D6\u62FD\u65F6\u6307\u9488\u8DDD\u79BB\u89C6\u53E3\u8FB9\u7F18\u591A\u5C11\u50CF\u7D20\u5F00\u59CB\u81EA\u52A8\u6EDA\u52A8",
  autoScrollMaxSpeedPx: "\u81EA\u52A8\u6EDA\u52A8\u6700\u5927\u901F\u5EA6",
  autoScrollMaxSpeedPxDesc: "\u81EA\u52A8\u6EDA\u52A8\u6BCF\u5E27\u6700\u5927\u6EDA\u52A8\u50CF\u7D20\u6570",
  disableMobileDragModeAfterDrop: "\u79FB\u52A8\u540E\u5173\u95ED\u62D6\u62FD\u6A21\u5F0F",
  disableMobileDragModeAfterDropDesc: "\u5F00\u542F\u540E\uFF0C\u79FB\u52A8\u7AEF\u6BCF\u6B21\u6210\u529F\u79FB\u52A8\u6587\u672C\u5757\u540E\u4F1A\u81EA\u52A8\u9000\u51FA\u62D6\u62FD\u6A21\u5F0F",
  mobileTextLongPressDrag: "\u79FB\u52A8\u7AEF\u6587\u672C\u957F\u6309\u62D6\u62FD",
  mobileTextLongPressDragDesc: "\u79FB\u52A8\u7AEF\u5728\u6587\u672C\u6574\u884C\u6216\u5757\u5185\u5BB9\u533A\u57DF\u957F\u6309\u53EF\u76F4\u63A5\u62D6\u62FD\u5F53\u524D\u5757\uFF0C\u65E0\u9700\u5DE6\u4FA7\u624B\u67C4",
  optionMobileDragModeToggleViewAction: "\u89C6\u56FE\u64CD\u4F5C\u680F"
};

// src/plugin/i18n/ru.ts
var ru = {
  // Block menu
  blockMenuParagraph: "\u0410\u0431\u0437\u0430\u0446",
  blockMenuHeading: "\u0417\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A",
  blockMenuList: "\u0421\u043F\u0438\u0441\u043E\u043A",
  blockMenuBulletList: "\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u0441\u043F\u0438\u0441\u043E\u043A",
  blockMenuNumberedList: "\u041D\u0443\u043C\u0435\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u0441\u043F\u0438\u0441\u043E\u043A",
  blockMenuTaskList: "\u0421\u043F\u0438\u0441\u043E\u043A \u0437\u0430\u0434\u0430\u0447",
  blockMenuQuote: "\u0426\u0438\u0442\u0430\u0442\u0430",
  blockMenuCallout: "\u0412\u044B\u043D\u043E\u0441\u043A\u0430",
  blockMenuCalloutNote: "\u0417\u0430\u043C\u0435\u0442\u043A\u0430",
  blockMenuCalloutTip: "\u0421\u043E\u0432\u0435\u0442",
  blockMenuCalloutWarning: "\u041F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0435\u043D\u0438\u0435",
  blockMenuCustom: "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u0441\u043A\u0438\u0435",
  blockMenuCodeBlock: "\u0411\u043B\u043E\u043A \u043A\u043E\u0434\u0430",
  blockMenuMathBlock: "\u0411\u043B\u043E\u043A \u0444\u043E\u0440\u043C\u0443\u043B\u044B",
  blockMenuCopy: "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0431\u043B\u043E\u043A",
  blockMenuCut: "\u0412\u044B\u0440\u0435\u0437\u0430\u0442\u044C \u0431\u043B\u043E\u043A",
  blockMenuDelete: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0431\u043B\u043E\u043A",
  blockMenuBack: "\u041D\u0430\u0437\u0430\u0434",
  blockMenuConversionFailed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u0442\u0438\u043F \u0431\u043B\u043E\u043A\u0430.",
  blockMenuCopyFailed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0431\u043B\u043E\u043A.",
  blockMenuCutFailed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0432\u044B\u0440\u0435\u0437\u0430\u0442\u044C \u0431\u043B\u043E\u043A.",
  blockMenuDeleteFailed: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0443\u0434\u0430\u043B\u0438\u0442\u044C \u0431\u043B\u043E\u043A.",
  headingAppearance: "\u0412\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434",
  headingBehavior: "\u041F\u043E\u0432\u0435\u0434\u0435\u043D\u0438\u0435",
  headingBlockMenu: "\u0412\u0441\u043F\u043B\u044B\u0432\u0430\u044E\u0449\u0435\u0435 \u043C\u0435\u043D\u044E",
  customBlockStylesAdd: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0441\u0442\u0438\u043B\u044C",
  customStyleLabel: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435",
  customStyleLabelDesc: "\u041E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0435\u043C\u043E\u0435 \u0438\u043C\u044F \u0432 \u043C\u0435\u043D\u044E \u043C\u0430\u0440\u043A\u0435\u0440\u0430",
  customStyleIcon: "\u0418\u043A\u043E\u043D\u043A\u0430",
  customStyleIconDesc: "\u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u043A\u043D\u043E\u043F\u043A\u0443 \u0438\u043A\u043E\u043D\u043A\u0438, \u0447\u0442\u043E\u0431\u044B \u0432\u044B\u0431\u0440\u0430\u0442\u044C, \u0438\u043B\u0438 \u0432\u0432\u0435\u0434\u0438\u0442\u0435 \u0438\u0434\u0435\u043D\u0442\u0438\u0444\u0438\u043A\u0430\u0442\u043E\u0440",
  customStyleTemplate: "\u0428\u0430\u0431\u043B\u043E\u043D",
  customStyleTemplateDesc: "\u0428\u0430\u0431\u043B\u043E\u043D Markdown \u0441 ${content} \u0438 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u044B\u043C\u0438 ${var}",
  customStyleTemplateRequired: "\u0428\u0430\u0431\u043B\u043E\u043D \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C ${content}.",
  customStyleVariables: "\u041F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u044B\u0435",
  customStyleVariableName: "\u0418\u043C\u044F",
  customStyleVariableValue: "\u0417\u043D\u0430\u0447\u0435\u043D\u0438\u0435",
  customStyleAddVariable: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u0443\u044E",
  customStyleRemoveVariable: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u0443\u044E",
  customStyleInvalidVariables: "\u0418\u043C\u0435\u043D\u0430 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u044B\u0445 \u0434\u043E\u043B\u0436\u043D\u044B \u0431\u044B\u0442\u044C \u0443\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u044B\u043C\u0438 \u0438 \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E \u043B\u0430\u0442\u0438\u043D\u0441\u043A\u0438\u0435 \u0431\u0443\u043A\u0432\u044B, \u0446\u0438\u0444\u0440\u044B, \u043F\u043E\u0434\u0447\u0451\u0440\u043A\u0438\u0432\u0430\u043D\u0438\u044F \u0438\u043B\u0438 \u0434\u0435\u0444\u0438\u0441\u044B. \u0418\u043C\u044F content \u0437\u0430\u0440\u0435\u0437\u0435\u0440\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043E.",
  customStyleLinePrefix: "\u041F\u0440\u0435\u0444\u0438\u043A\u0441 \u0441\u0442\u0440\u043E\u043A",
  customStyleLinePrefixDesc: '\u041D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u043F\u0440\u0435\u0444\u0438\u043A\u0441 \u0434\u043B\u044F \u043A\u0430\u0436\u0434\u043E\u0439 \u0441\u0442\u0440\u043E\u043A\u0438 (\u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440, "> " \u0434\u043B\u044F callout)',
  customStyleModalTitleNew: "\u041D\u043E\u0432\u044B\u0439 \u0441\u0442\u0438\u043B\u044C \u0431\u043B\u043E\u043A\u0430",
  customStyleModalTitleEdit: "\u0420\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0442\u0438\u043B\u044C \u0431\u043B\u043E\u043A\u0430",
  customStyleSave: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C",
  customStyleCancel: "\u041E\u0442\u043C\u0435\u043D\u0430",
  handleColor: "\u0426\u0432\u0435\u0442 \u043C\u0430\u0440\u043A\u0435\u0440\u0430",
  handleColorDesc: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u0446\u0432\u0435\u0442 \u0430\u043A\u0446\u0435\u043D\u0442\u0430 \u0442\u0435\u043C\u044B \u0438\u043B\u0438 \u0432\u044B\u0431\u0440\u0430\u0442\u044C \u0441\u0432\u043E\u0439",
  optionTheme: "\u0422\u0435\u043C\u0430",
  optionCustom: "\u0421\u0432\u043E\u0439",
  handleVisibility: "\u0412\u0438\u0434\u0438\u043C\u043E\u0441\u0442\u044C \u043C\u0430\u0440\u043A\u0435\u0440\u0430",
  handleVisibilityDesc: "\u0423\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435\u043C \u043C\u0430\u0440\u043A\u0435\u0440\u043E\u0432 \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u044F",
  optionHover: "\u041F\u0440\u0438 \u043D\u0430\u0432\u0435\u0434\u0435\u043D\u0438\u0438",
  optionAlways: "\u0412\u0441\u0435\u0433\u0434\u0430",
  optionHidden: "\u0421\u043A\u0440\u044B\u0442",
  selectionVisualStyle: "\u0421\u0442\u0438\u043B\u044C \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u044F \u0431\u043B\u043E\u043A\u0430",
  selectionVisualStyleDesc: "\u041E\u0431\u0449\u0438\u0439 \u0441\u0442\u0438\u043B\u044C \u043F\u043E\u0434\u0441\u0432\u0435\u0442\u043A\u0438 \u043F\u0440\u0438 \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u0438",
  optionBlockSelectionVisualOutline: "\u0422\u043E\u043B\u044C\u043A\u043E \u043A\u043E\u043D\u0442\u0443\u0440",
  optionBlockSelectionVisualSubtle: "\u041B\u0451\u0433\u043A\u0430\u044F \u043F\u043E\u0434\u0441\u0432\u0435\u0442\u043A\u0430",
  optionBlockSelectionVisualFilled: "\u0417\u0430\u043B\u0438\u0432\u043A\u0430",
  enableBlockSelectionHighlight: "\u041F\u043E\u0434\u0441\u0432\u0435\u0442\u043A\u0430 \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u0435\u043C\u043E\u0433\u043E \u0431\u043B\u043E\u043A\u0430",
  enableBlockSelectionHighlightDesc: "\u041F\u043E\u0434\u0441\u0432\u0435\u0447\u0438\u0432\u0430\u0442\u044C \u0431\u043B\u043E\u043A \u0432\u043E \u0432\u0440\u0435\u043C\u044F \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u044F",
  handleIcon: "\u0418\u043A\u043E\u043D\u043A\u0430 \u043C\u0430\u0440\u043A\u0435\u0440\u0430",
  handleIconDesc: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0441\u0442\u0438\u043B\u044C \u0438\u043A\u043E\u043D\u043A\u0438 \u0434\u043B\u044F \u043C\u0430\u0440\u043A\u0435\u0440\u043E\u0432 \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u044F",
  customHandleIcon: "\u0421\u0432\u043E\u044F \u0438\u043A\u043E\u043D\u043A\u0430 \u043C\u0430\u0440\u043A\u0435\u0440\u0430",
  customHandleIconSearch: "\u041F\u043E\u0438\u0441\u043A \u0438\u043A\u043E\u043D\u043E\u043A\u2026",
  iconDot: "\u25CF \u0442\u043E\u0447\u043A\u0430",
  iconGripDots: "\u283F \u0442\u043E\u0447\u043A\u0438 \u0437\u0430\u0445\u0432\u0430\u0442\u0430",
  iconGripLines: "\u2630 \u043B\u0438\u043D\u0438\u0438 \u0437\u0430\u0445\u0432\u0430\u0442\u0430",
  iconSquare: "\u25A0 \u043A\u0432\u0430\u0434\u0440\u0430\u0442",
  handleSize: "\u0420\u0430\u0437\u043C\u0435\u0440 \u043C\u0430\u0440\u043A\u0435\u0440\u0430",
  handleSizeDesc: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430 \u0440\u0430\u0437\u043C\u0435\u0440\u0430 \u043C\u0430\u0440\u043A\u0435\u0440\u043E\u0432 \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u044F (px)",
  handleOffset: "\u0413\u043E\u0440\u0438\u0437\u043E\u043D\u0442\u0430\u043B\u044C\u043D\u043E\u0435 \u0441\u043C\u0435\u0449\u0435\u043D\u0438\u0435 \u043C\u0430\u0440\u043A\u0435\u0440\u0430",
  handleOffsetDesc: "\u041E\u0442\u0440\u0438\u0446\u0430\u0442\u0435\u043B\u044C\u043D\u043E\u0435 = \u0432\u043B\u0435\u0432\u043E, \u043F\u043E\u043B\u043E\u0436\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0435 = \u0432\u043F\u0440\u0430\u0432\u043E",
  handleGutterPosition: "\u0421\u0442\u043E\u0440\u043E\u043D\u0430 \u043C\u0430\u0440\u043A\u0435\u0440\u0430",
  handleGutterPositionDesc: "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043C\u0430\u0440\u043A\u0435\u0440 \u0441\u043B\u0435\u0432\u0430 \u0438\u043B\u0438 \u0441\u043F\u0440\u0430\u0432\u0430 \u043E\u0442 \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440\u0430",
  optionLeft: "\u0421\u043B\u0435\u0432\u0430",
  optionRight: "\u0421\u043F\u0440\u0430\u0432\u0430",
  indicatorColor: "\u0426\u0432\u0435\u0442 \u0438\u043D\u0434\u0438\u043A\u0430\u0442\u043E\u0440\u0430",
  indicatorColorDesc: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u0446\u0432\u0435\u0442 \u0430\u043A\u0446\u0435\u043D\u0442\u0430 \u0442\u0435\u043C\u044B \u0438\u043B\u0438 \u0432\u044B\u0431\u0440\u0430\u0442\u044C \u0441\u0432\u043E\u0439",
  multiLineSelection: "\u041F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u0435 \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u043D\u044B\u0445 \u0431\u043B\u043E\u043A\u043E\u0432",
  multiLineSelectionDesc: "\u041D\u0430 \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0435 \u0432\u044B\u0434\u0435\u043B\u0438\u0442\u0435 \u0442\u0435\u043A\u0441\u0442 \u043D\u0430 \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u0438\u0445 \u0441\u0442\u0440\u043E\u043A\u0430\u0445, \u0437\u0430\u0442\u0435\u043C \u043F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u043C\u0430\u0440\u043A\u0435\u0440 \u0432\u043D\u0443\u0442\u0440\u0438 \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u044F",
  mobileDragLongPressMs: "\u0414\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C \u0433\u043E\u0442\u043E\u0432\u043D\u043E\u0441\u0442\u0438 \u043A \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u044E (\u043C\u043E\u0431.)",
  mobileDragLongPressMsDesc: "\u041D\u0430 \u043C\u043E\u0431\u0438\u043B\u044C\u043D\u043E\u043C (\u0440\u0435\u0436\u0438\u043C \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u044F \u0432\u043A\u043B\u044E\u0447\u0451\u043D) \u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0443\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C \u043F\u0435\u0440\u0435\u0434 \u043D\u0430\u0447\u0430\u043B\u043E\u043C \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u044F (\u043C\u0441)",
  autoScrollEdgeZonePx: "\u0417\u043E\u043D\u0430 \u0430\u0432\u0442\u043E\u043F\u0440\u043E\u043A\u0440\u0443\u0442\u043A\u0438",
  autoScrollEdgeZonePxDesc: "\u0420\u0430\u0441\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u043E\u0442 \u043A\u0440\u0430\u044F \u043E\u043A\u043D\u0430 \u0434\u043B\u044F \u0437\u0430\u043F\u0443\u0441\u043A\u0430 \u0430\u0432\u0442\u043E\u043F\u0440\u043E\u043A\u0440\u0443\u0442\u043A\u0438 \u043F\u0440\u0438 \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u0438 (\u043F\u0438\u043A\u0441)",
  autoScrollMaxSpeedPx: "\u041C\u0430\u043A\u0441. \u0441\u043A\u043E\u0440\u043E\u0441\u0442\u044C \u0430\u0432\u0442\u043E\u043F\u0440\u043E\u043A\u0440\u0443\u0442\u043A\u0438",
  autoScrollMaxSpeedPxDesc: "\u041C\u0430\u043A\u0441\u0438\u043C\u0430\u043B\u044C\u043D\u043E\u0435 \u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E \u043F\u0438\u043A\u0441\u0435\u043B\u0435\u0439 \u043F\u0440\u043E\u043A\u0440\u0443\u0442\u043A\u0438 \u0437\u0430 \u043A\u0430\u0434\u0440",
  disableMobileDragModeAfterDrop: "\u041E\u0442\u043A\u043B\u044E\u0447\u0430\u0442\u044C \u0440\u0435\u0436\u0438\u043C \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u044F \u043F\u043E\u0441\u043B\u0435 \u043F\u0435\u0440\u0435\u043C\u0435\u0449\u0435\u043D\u0438\u044F",
  disableMobileDragModeAfterDropDesc: "\u041D\u0430 \u043C\u043E\u0431\u0438\u043B\u044C\u043D\u043E\u043C \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u0432\u044B\u0445\u043E\u0434\u0438\u0442\u044C \u0438\u0437 \u0440\u0435\u0436\u0438\u043C\u0430 \u043F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u044F \u043F\u043E\u0441\u043B\u0435 \u0443\u0441\u043F\u0435\u0448\u043D\u043E\u0433\u043E \u043F\u0435\u0440\u0435\u043C\u0435\u0449\u0435\u043D\u0438\u044F \u0431\u043B\u043E\u043A\u0430",
  mobileTextLongPressDrag: "\u041F\u0435\u0440\u0435\u0442\u0430\u0441\u043A\u0438\u0432\u0430\u043D\u0438\u0435 \u0434\u043E\u043B\u0433\u0438\u043C \u043D\u0430\u0436\u0430\u0442\u0438\u0435\u043C \u043D\u0430 \u043C\u043E\u0431\u0438\u043B\u044C\u043D\u043E\u043C",
  mobileTextLongPressDragDesc: "\u041D\u0430 \u043C\u043E\u0431\u0438\u043B\u044C\u043D\u043E\u043C \u0443\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0439\u0442\u0435 \u0441\u0442\u0440\u043E\u043A\u0443 \u0442\u0435\u043A\u0441\u0442\u0430 \u0438\u043B\u0438 \u0431\u043B\u043E\u043A, \u0447\u0442\u043E\u0431\u044B \u043F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u044C \u0435\u0433\u043E \u043D\u0430\u043F\u0440\u044F\u043C\u0443\u044E \u0431\u0435\u0437 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D\u0438\u044F \u043C\u0430\u0440\u043A\u0435\u0440\u0430",
  optionMobileDragModeToggleViewAction: "\u041F\u0430\u043D\u0435\u043B\u044C \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439"
};

// src/plugin/i18n/index.ts
var translationsByLocale = {
  en,
  ru,
  zh: zhCn,
  "zh-cn": zhCn,
  "zh-hk": zhCn,
  "zh-tw": zhCn
};
function detectLanguage(api) {
  const language = typeof api.getLanguage === "function" ? api.getLanguage() : api.moment.locale();
  return language.trim().toLowerCase();
}
function selectTranslations(language) {
  var _a, _b;
  const normalizedLanguage = language.trim().toLowerCase();
  return (_b = (_a = translationsByLocale[normalizedLanguage]) != null ? _a : translationsByLocale[normalizedLanguage.split("-")[0]]) != null ? _b : en;
}
function t() {
  return selectTranslations(detectLanguage(obsidian));
}

// src/plugin/block-menu-items.ts
var HEADING_LEVELS = [1, 2, 3, 4, 5, 6];
var BUILTIN_OPTIONS = {
  heading: HEADING_LEVELS.map((level) => ({
    id: `heading-${level}`,
    target: { type: BlockType.Heading, level },
    icon: `heading-${level}`,
    labelKey: "blockMenuHeading",
    level
  })),
  list: [
    {
      id: "list-unordered",
      target: { type: BlockType.ListItem, markerType: "unordered" },
      labelKey: "blockMenuBulletList",
      icon: "list"
    },
    {
      id: "list-ordered",
      target: { type: BlockType.ListItem, markerType: "ordered" },
      labelKey: "blockMenuNumberedList",
      icon: "list-ordered"
    },
    {
      id: "list-task",
      target: { type: BlockType.ListItem, markerType: "task" },
      labelKey: "blockMenuTaskList",
      icon: "list-checks"
    }
  ],
  callout: [
    {
      id: "callout-note",
      target: { template: "> [!note]\n${content}", linePrefix: "> " },
      labelKey: "blockMenuCalloutNote",
      icon: "pencil"
    },
    {
      id: "callout-tip",
      target: { template: "> [!tip]\n${content}", linePrefix: "> " },
      labelKey: "blockMenuCalloutTip",
      icon: "lightbulb"
    },
    {
      id: "callout-warning",
      target: { template: "> [!warning]\n${content}", linePrefix: "> " },
      labelKey: "blockMenuCalloutWarning",
      icon: "alert-triangle"
    }
  ]
};
var DEFAULT_BLOCK_MENU_ORDERS = {
  root: ["paragraph", "heading", "list", "quote", "callout", "code-block", "math-block", "custom"],
  heading: BUILTIN_OPTIONS.heading.map((option) => option.id),
  list: BUILTIN_OPTIONS.list.map((option) => option.id),
  callout: BUILTIN_OPTIONS.callout.map((option) => option.id),
  custom: []
};
function getBlockMenuEntries(settings) {
  const i = t();
  const builtinOptions = (group) => BUILTIN_OPTIONS[group].map((option) => ({
    id: option.id,
    target: option.target,
    icon: option.icon,
    label: option.level === void 0 ? i[option.labelKey] : `${i[option.labelKey]} ${option.level}`
  }));
  const items = {
    paragraph: {
      id: "paragraph",
      target: { type: BlockType.Paragraph },
      label: i.blockMenuParagraph,
      icon: "pilcrow"
    },
    heading: { id: "heading", label: i.blockMenuHeading, icon: "heading", options: builtinOptions("heading") },
    list: { id: "list", label: i.blockMenuList, icon: "list", options: builtinOptions("list") },
    quote: { id: "quote", target: { type: BlockType.Blockquote }, label: i.blockMenuQuote, icon: "quote" },
    callout: {
      id: "callout",
      label: i.blockMenuCallout,
      icon: "message-square",
      options: builtinOptions("callout")
    },
    "code-block": {
      id: "code-block",
      target: { type: BlockType.CodeBlock },
      label: i.blockMenuCodeBlock,
      icon: "code"
    },
    "math-block": {
      id: "math-block",
      target: { type: BlockType.MathBlock },
      label: i.blockMenuMathBlock,
      icon: "sigma"
    },
    custom: {
      id: "custom",
      label: i.blockMenuCustom,
      icon: "sparkles",
      options: settings.customBlockStyles.map((style) => ({
        id: style.id,
        target: style,
        label: style.label,
        icon: style.icon,
        style
      }))
    }
  };
  for (const entry of Object.values(items)) {
    if ("options" in entry) {
      const options = new Map(entry.options.map((option) => [option.id, option]));
      entry.options = settings.blockMenuOrders[entry.id].map((id) => {
        const option = options.get(id);
        if (!option) throw new Error(`Dragger: unknown ${entry.id} menu item "${id}"`);
        return option;
      });
    }
  }
  return settings.blockMenuOrders.root.map((id) => items[id]);
}

// src/plugin/block-type-commands.ts
var import_state5 = require("@codemirror/state");
var import_view5 = require("@codemirror/view");
function convertCurrentBlockType(view, conversion, lineNumber) {
  const block = getBlockAt(view, lineNumber);
  if (!block) return false;
  const changes = planConvert({
    doc: view.state.doc,
    block,
    to: conversion
  });
  if (changes.length === 0) return false;
  view.dispatch({
    changes,
    scrollIntoView: false
  });
  return true;
}
function deleteCurrentBlock(view, lineNumber) {
  const block = getBlockAt(view, lineNumber);
  if (!block) return false;
  const result = planDelete({
    doc: view.state.doc,
    selection: selectOne2(block)
  });
  if ("type" in result) return false;
  view.dispatch({
    changes: result.changes,
    scrollIntoView: false
  });
  return true;
}
async function copyCurrentBlock(view, lineNumber) {
  const block = getBlockAt(view, lineNumber);
  if (!block) return false;
  const from = view.state.doc.line(block.lines.startLine).from;
  const to = view.state.doc.line(block.lines.endLine).to;
  const text = view.state.doc.sliceString(from, to);
  if (typeof navigator === "undefined" || !navigator.clipboard) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    return false;
  }
}
async function cutCurrentBlock(view, lineNumber) {
  const copied = await copyCurrentBlock(view, lineNumber);
  if (!copied) return false;
  return deleteCurrentBlock(view, lineNumber);
}
function getBlockAt(view, lineNumber) {
  const resolved = lineNumber != null ? lineNumber : view.state.doc.lineAt(view.state.selection.main.head).number;
  return detectBlock2(view.state.doc, resolved, {
    tabSize: view.state.facet(import_state5.EditorState.tabSize)
  });
}

// src/plugin/block-type-menu.ts
var FLYOUT_CLASS = "d-block-type-flyout";
var FLYOUT_ITEM_CLASS = "d-block-type-flyout-item";
var menuBlockLine = 0;
var flyoutEl = null;
var flyoutTrigger = null;
var flyoutCloseTimer = null;
var rootMenu = null;
function openBlockTypeMenu(view, event, settings, lineNumber) {
  disposeFlyout();
  menuBlockLine = lineNumber != null ? lineNumber : view.state.doc.lineAt(view.state.selection.main.head).number;
  showRootMenu(view, event, settings);
}
function showRootMenu(view, event, settings) {
  const menu = new import_obsidian.Menu();
  menu.setUseNativeMenu(false);
  rootMenu = menu;
  const line = menuBlockLine;
  menu.onHide(() => {
    window.requestAnimationFrame(() => {
      if (rootMenu === menu) rootMenu = null;
      disposeFlyout();
    });
  });
  const groups = [];
  for (const entry of getBlockMenuEntries(settings)) {
    if ("options" in entry) {
      if (entry.options.length === 0) continue;
      groups.push(entry);
      menu.addItem((item) => {
        item.setTitle(createGroupTitle(entry.label)).setIcon(entry.icon).onClick(() => showGroupPage(view, entry, line, settings));
      });
    } else {
      addConversionItem(menu, view, entry, line, () => menu.hide());
    }
  }
  const i = t();
  menu.addSeparator();
  addActionItem(menu, {
    label: i.blockMenuCopy,
    icon: "copy",
    run: () => copyCurrentBlock(view, line),
    failureNotice: i.blockMenuCopyFailed
  });
  addActionItem(menu, {
    label: i.blockMenuCut,
    icon: "scissors",
    run: () => cutCurrentBlock(view, line),
    failureNotice: i.blockMenuCutFailed
  });
  addActionItem(menu, {
    label: i.blockMenuDelete,
    icon: "trash-2",
    warning: true,
    run: () => deleteCurrentBlock(view, line),
    failureNotice: i.blockMenuDeleteFailed
  });
  const doc = showMenuAt(menu, view, event);
  if (import_obsidian.Platform.isDesktop) {
    window.queueMicrotask(() => bindDesktopGroupHover(view, line, doc, groups));
  }
}
function showGroupPage(view, group, line, settings) {
  disposeFlyout();
  const menu = new import_obsidian.Menu();
  menu.setUseNativeMenu(false);
  menu.addItem(
    (item) => item.setTitle(t().blockMenuBack).setIcon("chevron-left").onClick(() => {
      showRootMenu(view, null, settings);
    })
  );
  for (const option of group.options) {
    addConversionItem(menu, view, option, line, () => menu.hide());
  }
  showMenuAt(menu, view, null);
}
function bindDesktopGroupHover(view, line, doc, groups) {
  var _a, _b, _c;
  const menus = Array.from(doc.querySelectorAll(".menu"));
  const menuEl = (_a = menus[menus.length - 1]) != null ? _a : null;
  if (!menuEl) return;
  for (const item of Array.from(menuEl.querySelectorAll(".menu-item"))) {
    if (item.dataset.dGroupHoverBound === "true") continue;
    const title = (_c = (_b = item.querySelector(".d-block-type-submenu-title-label")) == null ? void 0 : _b.textContent) == null ? void 0 : _c.trim();
    const group = groups.find((candidate) => candidate.label === title);
    if (!group) continue;
    item.dataset.dGroupHoverBound = "true";
    item.addEventListener("pointerenter", () => {
      openFlyout(view, group, item, line);
    });
    item.addEventListener("pointerleave", (event) => {
      const related = event.relatedTarget;
      if (isNode(related) && (flyoutEl == null ? void 0 : flyoutEl.contains(related))) {
        cancelFlyoutClose();
        return;
      }
      scheduleFlyoutClose();
    });
  }
}
function openFlyout(view, group, trigger, line) {
  cancelFlyoutClose();
  if (flyoutEl && flyoutTrigger === trigger) return;
  disposeFlyout();
  const doc = trigger.doc;
  const panel = doc.win.createDiv();
  panel.className = `menu ${FLYOUT_CLASS}`;
  panel.setAttribute("role", "menu");
  for (const option of group.options) {
    panel.appendChild(createFlyoutItem(doc, view, option, line));
  }
  panel.addEventListener("pointerenter", () => {
    cancelFlyoutClose();
  });
  panel.addEventListener("pointerleave", (event) => {
    const related = event.relatedTarget;
    if (isNode(related) && (flyoutTrigger == null ? void 0 : flyoutTrigger.contains(related))) {
      cancelFlyoutClose();
      return;
    }
    scheduleFlyoutClose();
  });
  doc.body.appendChild(panel);
  positionFlyout(panel, trigger);
  flyoutEl = panel;
  flyoutTrigger = trigger;
}
function createFlyoutItem(doc, view, option, line) {
  const target = option.target;
  const row = doc.win.createDiv();
  row.className = `menu-item ${FLYOUT_ITEM_CLASS}`;
  row.setAttribute("role", "menuitem");
  row.tabIndex = 0;
  const icon = doc.win.createDiv();
  icon.className = "menu-item-icon";
  (0, import_obsidian.setIcon)(icon, option.icon);
  const title = doc.win.createDiv();
  title.className = "menu-item-title";
  title.textContent = option.label;
  row.append(icon, title);
  const apply = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!convertCurrentBlockType(view, target, line)) {
      new import_obsidian.Notice(t().blockMenuConversionFailed);
      return;
    }
    disposeFlyout();
    rootMenu == null ? void 0 : rootMenu.hide();
  };
  row.addEventListener("pointerdown", apply);
  row.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    apply(event);
  });
  return row;
}
function positionFlyout(panel, trigger) {
  const win = trigger.win;
  const rect = trigger.getBoundingClientRect();
  const width = panel.offsetWidth || 160;
  const height = panel.offsetHeight || 0;
  let x = rect.right + 4;
  let y = rect.top;
  if (x + width > win.innerWidth - 8) {
    x = Math.max(8, rect.left - width - 4);
  }
  if (y + height > win.innerHeight - 8) {
    y = Math.max(8, win.innerHeight - height - 8);
  }
  panel.setCssStyles({
    position: "fixed",
    left: `${x}px`,
    top: `${y}px`,
    zIndex: "10000"
  });
}
function scheduleFlyoutClose() {
  cancelFlyoutClose();
  flyoutCloseTimer = window.setTimeout(() => {
    disposeFlyout();
  }, 100);
}
function cancelFlyoutClose() {
  if (flyoutCloseTimer === null) return;
  window.clearTimeout(flyoutCloseTimer);
  flyoutCloseTimer = null;
}
function disposeFlyout() {
  cancelFlyoutClose();
  flyoutEl == null ? void 0 : flyoutEl.remove();
  flyoutEl = null;
  flyoutTrigger = null;
}
function addConversionItem(menu, view, option, line, afterApply) {
  const target = option.target;
  menu.addItem(
    (item) => item.setTitle(option.label).setIcon(option.icon).onClick(() => {
      if (!convertCurrentBlockType(view, target, line)) {
        new import_obsidian.Notice(t().blockMenuConversionFailed);
        return;
      }
      afterApply();
    })
  );
}
function addActionItem(menu, action) {
  menu.addItem((item) => {
    item.setTitle(action.label).setIcon(action.icon).onClick(() => {
      void (async () => {
        const ok = await action.run();
        if (!ok) {
          new import_obsidian.Notice(action.failureNotice);
          return;
        }
        menu.hide();
      })();
    });
    if (action.warning) item.setWarning(true);
  });
}
function createGroupTitle(labelText) {
  const fragment = activeWindow.createFragment();
  const title = activeWindow.createSpan();
  title.className = "d-block-type-submenu-title";
  const label = activeWindow.createSpan();
  label.className = "d-block-type-submenu-title-label";
  label.textContent = labelText;
  const chevron = activeWindow.createSpan();
  chevron.className = "d-block-type-submenu-title-chevron";
  chevron.setAttribute("aria-hidden", "true");
  (0, import_obsidian.setIcon)(chevron, "chevron-right");
  title.append(label, chevron);
  fragment.appendChild(title);
  return fragment;
}
function showMenuAt(menu, view, event) {
  const editorDoc = view.dom.ownerDocument;
  let x = null;
  let y = null;
  if (event && typeof event.clientX === "number" && typeof event.clientY === "number") {
    x = event.clientX;
    y = event.clientY;
  } else {
    const coords = view.coordsAtPos(view.state.selection.main.head);
    if (coords) {
      x = coords.left;
      y = coords.bottom;
    }
  }
  if (x === null || y === null) {
    const win = editorDoc.defaultView;
    if (!win) throw new Error("Dragger: editor document has no window");
    x = win.innerWidth / 2;
    y = win.innerHeight / 2;
  }
  const at = pointInTopDocument(editorDoc, x, y);
  menu.showAtPosition({ x: at.x, y: at.y }, at.doc);
  return at.doc;
}
function isNode(value) {
  return typeof value === "object" && value !== null && typeof value.nodeType === "number";
}

// src/plugin/columns.ts
var import_state7 = require("@codemirror/state");
var import_view8 = require("@codemirror/view");
var import_obsidian3 = require("obsidian");

// src/platform/obsidian/column-editor.ts
var import_state6 = require("@codemirror/state");
var import_view7 = require("@codemirror/view");
var import_obsidian2 = require("obsidian");
var spacedBlocks = /* @__PURE__ */ new Set([BlockType.Paragraph, BlockType.Heading, BlockType.ListItem]);
function blockSpacing({ doc, tabSize }) {
  var _a, _b, _c, _d;
  const ranges = [];
  let previous = doc.line(1);
  for (let number = 2; number <= doc.lines; number++) {
    const line = doc.line(number);
    if (/^[ \t]*$/.test(line.text)) continue;
    const blankRows = number - previous.number - 1;
    if (blankRows > 0) {
      const before = parseLine2(previous.text, tabSize);
      const after = parseLine2(line.text, tabSize);
      const beforeType = (_a = detectBlock2(doc, previous.number, { tabSize })) == null ? void 0 : _a.type;
      const afterType = (_b = detectBlock2(doc, number, { tabSize })) == null ? void 0 : _b.type;
      const separateBlock = ((_c = before.marker) == null ? void 0 : _c.kind) !== "list" || ((_d = after.marker) == null ? void 0 : _d.kind) !== "list" || before.marker.markerType !== after.marker.markerType || before.indent.width > after.indent.width;
      if (beforeType && afterType && spacedBlocks.has(beforeType) && spacedBlocks.has(afterType) && afterType !== BlockType.Heading && separateBlock && before.quote.depth === 0 && after.quote.depth === 0 && after.indent.width < 4 && (before.indent.width < 4 || beforeType === BlockType.ListItem)) {
        const gap = import_view7.Decoration.line({
          class: "d-columns-block-gap",
          attributes: { style: "--d-columns-gap-rows: " + blankRows }
        });
        for (let row = previous.number + 1; row < number; row++) {
          ranges.push(gap.range(doc.line(row).from));
        }
      }
    }
    previous = line;
  }
  return import_view7.Decoration.set(ranges);
}
var columnBlockSpacing = import_state6.StateField.define({
  create: blockSpacing,
  update: (spacing, { docChanged, startState, state }) => docChanged || startState.tabSize !== state.tabSize ? blockSpacing(state) : spacing,
  provide: (field) => import_view7.EditorView.decorations.from(field)
});
function moveIntoBlockGap(view, forward, extend) {
  var _a, _b;
  const { doc, selection } = view.state;
  const cursor = selection.main;
  if (view.composing || selection.ranges.length !== 1 || !extend && !cursor.empty) return false;
  const line = doc.lineAt(cursor.head);
  const adjacent = line.number + (forward ? 1 : -1);
  if (adjacent < 1 || adjacent > doc.lines) return false;
  const next = doc.line(adjacent);
  let isGap = false;
  view.state.field(columnBlockSpacing).between(next.from, next.from, () => {
    isGap = true;
  });
  if (!isGap || !view.coordsAtPos(next.from, 1)) return false;
  if (view.moveToLineBoundary(cursor, forward).head !== (forward ? line.to : line.from)) return false;
  const coords = view.coordsAtPos(cursor.head);
  const goal = (_b = (_a = cursor.goalColumn) != null ? _a : coords && coords.left - view.contentDOM.getBoundingClientRect().left) != null ? _b : void 0;
  view.dispatch({
    selection: extend ? import_state6.EditorSelection.range(cursor.anchor, next.from, goal) : import_state6.EditorSelection.cursor(next.from, 0, void 0, goal),
    scrollIntoView: true,
    userEvent: "select"
  });
  return true;
}
var columnGapKeys = import_state6.Prec.highest(import_view7.keymap.of([
  { key: "ArrowUp", run: (view) => moveIntoBlockGap(view, false, false), shift: (view) => moveIntoBlockGap(view, false, true) },
  { key: "ArrowDown", run: (view) => moveIntoBlockGap(view, true, false), shift: (view) => moveIntoBlockGap(view, true, true) }
]));
var columnMarkup = import_view7.EditorView.updateListener.of(({ view, selectionSet, docChanged, focusChanged }) => {
  if (!selectionSet && !docChanged && !focusChanged) return;
  const onMarkup = view.state.selection.ranges.some(({ head }) => {
    var _a, _b;
    const { node } = view.domAtPos(head, 1);
    const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    const marker = element == null ? void 0 : element.closest(".cm-formatting");
    return !!marker && head < view.posAtDOM(marker, 0) + ((_b = (_a = marker.textContent) == null ? void 0 : _a.length) != null ? _b : 0);
  });
  view.dom.classList.toggle("d-columns-show-markup", onMarkup);
});
function openColumnEditor(app, container, parent, markdown, offset) {
  var _a;
  const parentOwner = parent.state.field(import_obsidian2.editorInfoField, false);
  const parentEditor = parentOwner == null ? void 0 : parentOwner.editMode;
  if (!parentOwner || (parentEditor == null ? void 0 : parentEditor.cm) !== parent) throw new Error("The host Markdown editor is unavailable");
  const NativeEditor = Object.getPrototypeOf(parentEditor.constructor);
  if (typeof ((_a = NativeEditor.prototype) == null ? void 0 : _a.getDynamicExtensions) !== "function") {
    throw new Error("The native Markdown editor base is unavailable");
  }
  const workspace = app.workspace;
  let initialized = false;
  const owner = {
    app,
    hoverPopover: null,
    get file() {
      return initialized ? parentOwner.file : null;
    },
    syncScroll() {
    }
  };
  const editor = new class extends NativeEditor {
    getDynamicExtensions() {
      const native = super.getDynamicExtensions().filter((extension) => !workspace.editorExtensions.includes(extension));
      return [...native, columnBlockSpacing, columnGapKeys, columnMarkup];
    }
    onUpdate() {
    }
  }(app, container, owner);
  const close = () => {
    editor.destroy();
    editor.unload();
    workspace.unsetActiveEditor(owner);
  };
  try {
    editor.load();
    editor.parseFrontmatter = false;
    editor.sourceMode = false;
    editor.set("", true);
    owner.editor = editor.editor;
    initialized = true;
    editor.cm.contentDOM.setAttribute("aria-label", "\u672C\u680F Markdown");
    editor.cm.dispatch({
      changes: { from: 0, insert: markdown },
      selection: { anchor: offset },
      annotations: import_state6.Transaction.addToHistory.of(false)
    });
    return { view: editor.cm, close };
  } catch (error) {
    close();
    throw error;
  }
}

// src/plugin/columns.ts
var COLUMN_GRIP = "d-columns-grip";
function columnsAtElement(view, element) {
  const widget = element.closest(".cm-embed-block");
  if (!widget || !view.contentDOM.contains(widget)) return null;
  const pos = view.lineBlockAt(view.posAtDOM(widget)).from;
  return readColumnsAt2(view.state.doc, view.state.doc.lineAt(pos).number);
}
function columnWidths(grid, columns) {
  grid.style.setProperty("--d-columns-tracks", columns.map((column) => "minmax(0, " + column.weight + "fr)").join(" 12px "));
}
function createColumnGrid(container, columns) {
  container.classList.add("d-columns-frame");
  const grid = container.ownerDocument.createElement("div");
  grid.className = "d-columns-grid";
  container.append(grid);
  columnWidths(grid, columns);
  const panes = [];
  const bodies = [];
  const separators = [];
  columns.forEach((_, index) => {
    if (index) {
      const separator = grid.ownerDocument.createElement("div");
      separator.className = "d-columns-separator";
      grid.append(separator);
      separators.push(separator);
    }
    const pane = grid.ownerDocument.createElement("div");
    pane.className = "d-columns-pane";
    const body = grid.ownerDocument.createElement("div");
    body.className = "d-columns-markdown markdown-rendered";
    pane.append(body);
    grid.append(pane);
    panes.push(pane);
    bodies.push(body);
  });
  return { grid, panes, bodies, separators };
}
function registerColumns(plugin) {
  plugin.registerMarkdownCodeBlockProcessor(COLUMNS_LANGUAGE2, (source, element, context) => {
    const columns = parseColumns2(source);
    if (!columns) {
      const code = element.createEl("pre").createEl("code");
      code.textContent = source;
      return;
    }
    context.addChild(new ColumnsView(element, plugin.app, context.sourcePath, columns));
  });
}
var ColumnsView = class extends import_obsidian3.MarkdownRenderChild {
  constructor(container, app, path, columns) {
    super(container);
    this.app = app;
    this.path = path;
    this.columns = columns;
    this.resize = null;
    this.panes = [];
    this.rendered = [];
    this.drafts = /* @__PURE__ */ new Map();
    this.inlineEdit = null;
    this.draftLocation = null;
  }
  onload() {
    var _a;
    const { grid, panes, bodies, separators } = createColumnGrid(this.containerEl, this.columns);
    this.grid = grid;
    this.panes = panes;
    const nested = !!((_a = this.containerEl.parentElement) == null ? void 0 : _a.closest(".d-columns-pane"));
    panes.forEach((pane, index) => {
      this.rendered[index] = { body: bodies[index], renderer: null, markdown: "" };
      this.renderPane(index);
      if (!nested) {
        pane.classList.add("has-column-editor");
        pane.tabIndex = -1;
        this.registerDomEvent(pane, "click", (event) => this.editFromPointer(index, event));
        this.addControls(pane, index);
      }
    });
    if (!nested) {
      separators.forEach((separator, index) => this.addSeparator(separator, index));
      this.registerDomEvent(grid, "focusout", (event) => {
        if (!this.inlineEdit && !grid.contains(event.relatedTarget)) this.saveDrafts();
      });
      this.registerDomEvent(this.containerEl.ownerDocument, "pointerdown", (event) => {
        var _a2;
        if (event.button !== 0 || !this.inlineEdit && !this.drafts.size) return;
        if (!((_a2 = elementTarget(event)) == null ? void 0 : _a2.closest("." + HANDLE_CLASS))) return;
        this.closeEditor(true);
        this.saveDrafts();
      }, true);
    }
    this.registerDomEvent(this.containerEl.ownerDocument, "keydown", (event) => {
      if (event.key !== "Escape" || !this.resize) return;
      event.preventDefault();
      event.stopPropagation();
      this.finishResize(false);
    }, true);
  }
  onunload() {
    this.finishResize(false);
    this.closeEditor(true, false);
    if (!this.drafts.size) return;
    const insert = formatColumns2(this.withDrafts(this.columns));
    const location = this.draftLocation;
    this.drafts.clear();
    queueMicrotask(() => {
      if (location) {
        const { view, from, original } = location;
        const to = from + original.length;
        if (view.dom.isConnected && !view.state.readOnly && view.state.doc.sliceString(from, to) === original) {
          try {
            view.dispatch({ changes: { from, to, insert }, annotations: import_state7.Transaction.userEvent.of("input") });
            return;
          } catch (e) {
          }
        }
      }
      new ColumnDraftModal(this.app, insert).open();
    });
  }
  markdown(index) {
    var _a;
    return (_a = this.drafts.get(index)) != null ? _a : this.columns[index].markdown;
  }
  renderPane(index) {
    const pane = this.rendered[index];
    const markdown = this.markdown(index);
    if (pane.renderer && pane.markdown === markdown) return;
    if (pane.renderer) this.removeChild(pane.renderer);
    pane.renderer = this.addChild(new import_obsidian3.Component());
    pane.markdown = markdown;
    pane.body.empty();
    void import_obsidian3.MarkdownRenderer.render(this.app, markdown, pane.body, this.path, pane.renderer);
  }
  editFromPointer(index, event) {
    if (event.defaultPrevented || event.button !== 0 || event.shiftKey || event.altKey || event.metaKey || event.ctrlKey) return;
    const pane = this.panes[index];
    const target = elementTarget(event);
    if (!target) return;
    const control = target.closest(
      'a, button, input, textarea, select, summary, audio, video, iframe, [role="button"], [role="link"], [contenteditable="true"], .d-columns-actions'
    );
    if (control && pane.contains(control)) return;
    const selection = pane.ownerDocument.getSelection();
    if (selection && !selection.isCollapsed && pane.contains(selection.anchorNode)) return;
    this.openEditor(index, event);
  }
  openEditor(index, event) {
    var _a;
    const context = this.editableLayout();
    if (!context || this.resize || ((_a = this.inlineEdit) == null ? void 0 : _a.index) === index) return;
    this.closeEditor(true);
    const { view, block } = context;
    this.draftLocation = { view, from: block.from, original: view.state.doc.sliceString(block.from, block.to) };
    const pane = this.panes[index];
    const { body } = this.rendered[index];
    const markdown = this.markdown(index);
    const offset = pointerOffset(body, markdown, event);
    const container = pane.createDiv({ cls: "d-columns-inline-editor" });
    let editor;
    try {
      editor = openColumnEditor(this.app, container, view, markdown, offset);
    } catch (error) {
      container.remove();
      console.error("Dragger: could not open the column editor", error);
      new import_obsidian3.Notice("\u65E0\u6CD5\u6253\u5F00\u5206\u680F\u5B9E\u65F6\u9884\u89C8\uFF0C\u53EF\u7528\u5206\u680F\u53F3\u4E0A\u89D2\u7684\u4EE3\u7801\u6309\u94AE\u7F16\u8F91 Markdown\u3002");
      return;
    }
    const scope = new import_obsidian3.Scope(this.app.scope);
    this.inlineEdit = { index, container, editor, scope };
    pane.classList.add("is-editing");
    const finish = (save) => {
      this.closeEditor(save);
      this.saveDrafts();
      if (pane.isConnected) pane.focus({ preventScroll: true });
    };
    scope.register(["Mod"], "Enter", (event2) => {
      if (!container.contains(container.ownerDocument.activeElement) || event2.isComposing || editor.view.composing) return;
      finish(true);
      return false;
    });
    this.app.keymap.pushScope(scope);
    container.addEventListener("focusout", (event2) => {
      var _a2;
      const next = event2.relatedTarget;
      if (((_a2 = this.inlineEdit) == null ? void 0 : _a2.container) !== container || container.contains(next)) return;
      this.closeEditor(true);
      if (!this.grid.contains(next)) this.saveDrafts();
    });
    container.addEventListener("keydown", (event2) => {
      event2.stopPropagation();
      if (event2.isComposing || editor.view.composing || event2.key !== "Escape") return;
      event2.preventDefault();
      finish(false);
    });
    editor.view.focus();
  }
  closeEditor(keep, render = true) {
    if (!this.inlineEdit) return;
    const { index, container, editor, scope } = this.inlineEdit;
    this.inlineEdit = null;
    this.app.keymap.popScope(scope);
    if (keep) {
      const markdown = editor.view.state.doc.toString();
      if (markdown === this.columns[index].markdown) this.drafts.delete(index);
      else this.drafts.set(index, markdown);
    }
    editor.close();
    container.remove();
    this.panes[index].classList.remove("is-editing");
    if (render) this.renderPane(index);
  }
  withDrafts(columns) {
    return columns.map((column, index) => {
      var _a;
      return { ...column, markdown: (_a = this.drafts.get(index)) != null ? _a : column.markdown };
    });
  }
  saveDrafts() {
    if (this.drafts.size) this.save(this.columns);
  }
  addControls(pane, index) {
    const actions = pane.createDiv({ cls: "d-columns-actions" });
    const grip = actions.createDiv({
      cls: HANDLE_CLASS + " " + COLUMN_GRIP,
      attr: { "aria-label": "\u62D6\u52A8\u5206\u680F", "data-column-index": String(index), title: "\u62D6\u52A8\u5206\u680F" }
    });
    grip.createSpan({ cls: "d-handle-core" });
    const edit = actions.createEl("button", {
      cls: "d-columns-edit",
      attr: { type: "button", "aria-label": "\u7F16\u8F91\u672C\u680F", title: "\u7F16\u8F91\u672C\u680F" }
    });
    (0, import_obsidian3.setIcon)(edit, "pencil");
    this.registerDomEvent(edit, "click", () => this.openEditor(index));
  }
  addSeparator(separator, index) {
    separator.tabIndex = 0;
    separator.setAttribute("role", "separator");
    separator.setAttribute("aria-orientation", "vertical");
    separator.setAttribute("aria-label", "\u8C03\u6574\u76F8\u90BB\u5206\u680F\u5BBD\u5EA6");
    this.registerDomEvent(separator, "pointerdown", (event) => {
      if (this.resize || !event.isPrimary || event.button !== 0) return;
      const left = this.panes[index].getBoundingClientRect().width;
      const right = this.panes[index + 1].getBoundingClientRect().width;
      if (left + right <= 0) return;
      event.preventDefault();
      this.resize = {
        separator,
        pointerId: event.pointerId,
        index,
        x: event.clientX,
        width: left + right,
        fraction: left / (left + right),
        columns: this.columns
      };
      this.grid.classList.add("is-resizing");
      separator.setPointerCapture(event.pointerId);
    });
    this.registerDomEvent(separator, "pointermove", (event) => {
      const resize = this.resize;
      if (!resize || event.pointerId !== resize.pointerId) return;
      if (event.clientX === resize.x) {
        resize.columns = this.columns;
      } else {
        resize.columns = this.resized(index, resize.fraction + (event.clientX - resize.x) / resize.width);
      }
      columnWidths(this.grid, resize.columns);
    });
    this.registerDomEvent(separator, "pointerup", (event) => {
      var _a;
      if (event.pointerId === ((_a = this.resize) == null ? void 0 : _a.pointerId)) this.finishResize(true);
    });
    this.registerDomEvent(separator, "lostpointercapture", (event) => {
      var _a;
      if (event.pointerId === ((_a = this.resize) == null ? void 0 : _a.pointerId)) this.finishResize(false);
    });
    this.registerDomEvent(separator, "keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      event.stopPropagation();
      const { weight } = this.columns[index];
      const fraction = weight / (weight + this.columns[index + 1].weight);
      this.save(this.resized(index, fraction + (event.key === "ArrowRight" ? 0.05 : -0.05)));
    });
  }
  resized(index, fraction) {
    const ratio = Math.min(0.86, Math.max(0.14, fraction));
    const total = this.columns[index].weight + this.columns[index + 1].weight;
    return this.columns.map((column, i) => {
      if (i === index) return { ...column, weight: total * ratio };
      if (i === index + 1) return { ...column, weight: total * (1 - ratio) };
      return column;
    });
  }
  finishResize(commit) {
    const resize = this.resize;
    if (!resize) return;
    this.resize = null;
    this.grid.classList.remove("is-resizing");
    if (resize.separator.hasPointerCapture(resize.pointerId)) resize.separator.releasePointerCapture(resize.pointerId);
    if (commit && resize.columns !== this.columns && this.save(resize.columns)) return;
    columnWidths(this.grid, this.columns);
  }
  editableLayout() {
    const editor = this.containerEl.closest(".markdown-source-view.is-live-preview .cm-editor");
    const view = editor && import_view8.EditorView.findFromDOM(editor);
    if (!view || view.state.readOnly) return null;
    const block = columnsAtElement(view, this.containerEl);
    return block ? { view, block } : null;
  }
  save(columns) {
    const context = this.editableLayout();
    if (!context || formatColumns2(context.block.columns) !== formatColumns2(this.columns)) {
      new import_obsidian3.Notice(this.drafts.size ? "\u8FD9\u5904\u5206\u680F\u5DF2\u53D8\u5316\uFF0C\u8349\u7A3F\u4ECD\u4FDD\u7559\u5728\u680F\u5185\u3002" : "\u8FD9\u5904\u5206\u680F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002");
      return false;
    }
    this.closeEditor(true);
    const { view, block } = context;
    const insert = formatColumns2(this.withDrafts(columns));
    const drafts = this.drafts;
    this.drafts = /* @__PURE__ */ new Map();
    try {
      if (view.state.doc.sliceString(block.from, block.to) !== insert) {
        view.dispatch({ changes: { from: block.from, to: block.to, insert }, annotations: import_state7.Transaction.userEvent.of("input") });
      }
    } catch (e) {
      this.drafts = drafts;
      new import_obsidian3.Notice("\u5206\u680F\u672A\u80FD\u4FDD\u5B58\uFF0C\u8349\u7A3F\u4ECD\u4FDD\u7559\u5728\u680F\u5185\u3002");
      return false;
    }
    return true;
  }
};
function pointerOffset(body, markdown, event) {
  const range = event && body.ownerDocument.caretRangeFromPoint(event.clientX, event.clientY);
  if (!range) return markdown.length;
  const node = range.startContainer;
  if (node.nodeType !== Node.TEXT_NODE || !body.contains(node)) return markdown.length;
  const text = node.textContent;
  if (!(text == null ? void 0 : text.trim())) return markdown.length;
  const start = markdown.indexOf(text);
  return start >= 0 && start === markdown.lastIndexOf(text) ? start + range.startOffset : markdown.length;
}
var ColumnDraftModal = class extends import_obsidian3.Modal {
  constructor(app, markdown) {
    super(app);
    this.markdown = markdown;
  }
  onOpen() {
    this.setTitle("\u672A\u4FDD\u5B58\u7684\u5206\u680F\u8349\u7A3F");
    const input = this.contentEl.createEl("textarea", {
      cls: "d-columns-draft-textarea",
      attr: { "aria-label": "\u672A\u4FDD\u5B58\u7684 Markdown", rows: "8", readonly: "true" }
    });
    input.value = this.markdown;
    input.focus();
    input.select();
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/shared/dom-selectors.ts
var ROOT_EDITOR_CLASS = "d-root-editor";
var CARD_EDITOR_ATTR = "data-d-card-editor";
var DRAGGING_BODY_CLASS = "d-dragging";
var MOBILE_GESTURE_LOCK_CLASS = "d-mobile-gesture-lock";
var DRAG_SOURCE_STYLE_ATTR = "data-d-drag-source-style";
var DRAG_SOURCE_HIGHLIGHT_ATTR = "data-d-drag-source-highlight";
var HANDLE_ICON_ATTR = "data-d-handle-icon";

// src/platform/codemirror/obsidian-dragger.ts
var LIST_INDENT_UNIT = 4;
var HEADING_FOLD_GAP_PX = 2;
var COLUMN_MIN_WIDTH = 400;
var GROUP_DRAG_OFFSET = "--d-group-drag-y";
var LIFTED_ROW_CLASS = "d-live-preview-lifted";
var PREVIEW_HIGHLIGHT_CLASS = "d-live-preview-highlight";
function dragHandleExtension(plugin) {
  let columnHit = null;
  const presses = /* @__PURE__ */ new WeakMap();
  const groupDrags = /* @__PURE__ */ new WeakMap();
  const textLeft = (view) => {
    var _a;
    return ((_a = view.contentDOM.querySelector(".cm-line")) != null ? _a : view.contentDOM).getBoundingClientRect().left;
  };
  const desktop = !plugin.isMobilePlatform();
  const useLeftGrip = desktop && plugin.settings.handleGutterPosition === "left";
  const options = {
    // tabSize is always read live from EditorState.tabSize by the adapter.
    config: {
      tabSize: 4,
      listIndentUnit: LIST_INDENT_UNIT
    },
    previewEdits: desktop,
    listIndentWidthPx: (view) => listIndentStepPx(view),
    contentLeft: textLeft,
    listGripOffsetPx: useLeftGrip ? (view, sourceIndent) => {
      const press = presses.get(view);
      if (press) return press.textLeft + sourceIndent / LIST_INDENT_UNIT * press.indentStep - press.x;
    } : void 0,
    reorderProbeY: desktop ? (source, target, point, selection) => {
      if (source === target) return groupReorderY(source, point, selection, presses.get(source), groupDrags);
      groupDrags.delete(source);
      return point.y;
    } : void 0,
    handle: {
      render: (doc) => createObsidianHandle(doc),
      side: plugin.settings.handleGutterPosition === "right" ? "after" : "before"
    },
    // Obsidian's Live Preview renders tables as HTML widgets; clicking a
    // cell opens a transient nested CM6 editor for that cell's text. The
    // dragger must stay dormant there (no handles, no drags, no gesture
    // interception): its document is just the cell text. The predicate is
    // evaluated per render/press because the nested editor is mounted
    // detached and only becomes identifiable once attached into the
    // table widget.
    enabled: isDraggerView,
    documentKey: plugin.app ? (view) => {
      var _a, _b, _c;
      return (_c = (_b = (_a = view.state.field(import_obsidian4.editorInfoField, false)) == null ? void 0 : _a.file) == null ? void 0 : _b.path) != null ? _c : null;
    } : void 0,
    externalTarget: desktop && plugin.app ? (view) => ({
      resolveDropPosition(point, { selection }) {
        var _a, _b;
        const space = (_a = pointerDocument()) != null ? _a : view.dom.ownerDocument;
        const startX = (_b = presses.get(view)) == null ? void 0 : _b.x;
        const hit = space === view.dom.ownerDocument && startX !== void 0 && Math.abs(point.x - startX) < 8 ? void 0 : resolveColumnTarget(view, point, selection, columnHit, space);
        if (hit !== void 0) groupDrags.delete(view);
        columnHit = hit != null ? hit : null;
        return hit ? hit.position : hit;
      }
    }) : void 0,
    locate: (view) => ({
      sourceLineFromInput: (input) => {
        var _a, _b;
        const target = elementTarget(input.native);
        const handle = target == null ? void 0 : target.closest("." + HANDLE_CLASS);
        if (handle && view.dom.contains(handle)) {
          presses.set(view, {
            doc: view.state.doc,
            x: input.point.x,
            y: input.point.y,
            documentTop: view.documentTop,
            textLeft: useLeftGrip ? textLeft(view) : 0,
            indentStep: useLeftGrip ? listIndentStepPx(view) : 0
          });
        } else {
          presses.delete(view);
        }
        const grip = target == null ? void 0 : target.closest("." + COLUMN_GRIP);
        if (grip) return (_b = (_a = columnsAtElement(view, grip)) == null ? void 0 : _a.startLine) != null ? _b : null;
        if (!plugin.isMobilePlatform() || !plugin.isMobileDragModeEnabled()) {
          return sourceLineFromInput(view, input);
        }
        const fromHandle = sourceLineFromInput(view, input);
        if (fromHandle !== null) return fromHandle;
        if (target && !view.dom.contains(target)) return null;
        return lineAtPoint(view, input.point);
      }
    }),
    // Per view: the port reads this editor's document at scroll time, including
    // after Obsidian moves the editor into a card iframe or a pop-out window.
    ux: (view) => ({
      gesture: () => gestureConfig(plugin),
      selectionFromInput: (input, block) => {
        var _a, _b;
        const grip = (_a = elementTarget(input.native)) == null ? void 0 : _a.closest("." + HANDLE_CLASS);
        if (!grip || !view.dom.contains(grip)) return null;
        if (grip.classList.contains(COLUMN_GRIP)) {
          const layout = columnsAtElement(view, grip);
          const index = Number(grip.dataset.columnIndex);
          return (layout == null ? void 0 : layout.columns[index]) ? selectOne2({
            ...block,
            lines: { startLine: layout.startLine, endLine: layout.endLine },
            columnIndex: index
          }) : null;
        }
        if (!desktop || plugin.settings.enableMultiLineSelection === false) return null;
        const { doc, selection: textSelection } = view.state;
        const ranges = textSelection.ranges.filter((range) => !range.empty).map((range) => ({
          startLine: doc.lineAt(range.from).number,
          // A selection ending at column zero excludes that final line.
          endLine: doc.lineAt(range.to - 1).number
        }));
        if (!ranges.length || ranges[0].startLine === ranges[ranges.length - 1].endLine) return null;
        const selection = selectBlocksInLineRanges(doc, ranges, { tabSize: view.state.tabSize });
        if (!hasBlock2(selection, block)) return null;
        (_b = input.claim) == null ? void 0 : _b.call(input);
        view.contentDOM.blur();
        view.dispatch({ selection: { anchor: textSelection.main.head } });
        clearNativeEditorSelection(view);
        return { selectOnPress: selection };
      },
      modules: [
        ...desktop ? [{
          name: "column-return",
          onDragEnd(_context, result) {
            if (result.kind === "applied") trackExtractedColumn(view, result.edits);
          }
        }] : [],
        autoScroll(
          scrollPort(() => view.dom.ownerDocument),
          () => ({
            edgeZonePx: plugin.settings.autoScrollEdgeZonePx,
            maxSpeedPx: plugin.settings.autoScrollMaxSpeedPx
          })
        )
      ]
    }),
    onChange: (result) => {
      for (const item of result.outputs) {
        if (item.type === "terminal") columnHit = null;
        if (item.type === "dropped") plugin.notifyDragDrop();
      }
    }
  };
  return [
    import_view9.EditorView.editorAttributes.of({ class: desktop ? ROOT_EDITOR_CLASS + " d-realtime-drag" : ROOT_EDITOR_CLASS }),
    presentSettingsInEditorDocument(plugin),
    syncHandleGeometry(),
    desktop ? columnReturnSlots : [],
    ...mdDragger(options),
    dropIndicatorPaint(options, () => columnHit),
    desktop ? liveDropPreview(groupDrags, plugin.app) : [],
    selectionPaint(desktop),
    handleHover(),
    gestureShell(plugin)
  ];
}
function presentSettingsInEditorDocument(host) {
  return import_view9.ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.view = view;
        this.present = () => host.settingsPresenter.presentIn(this.view.dom.ownerDocument);
        this.present();
        view.dom.addEventListener("pointerover", this.present, true);
        view.dom.addEventListener("pointerdown", this.present, true);
      }
      update() {
        this.present();
      }
      destroy() {
        this.view.dom.removeEventListener("pointerover", this.present, true);
        this.view.dom.removeEventListener("pointerdown", this.present, true);
      }
    }
  );
}
function syncHandleGeometry() {
  return import_view9.ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.view = view;
        this.measure = () => this.view.requestMeasure({
          key: this,
          read: (view) => {
            var _a, _b, _c, _d;
            const lineLeft = ((_a = view.contentDOM.querySelector(".cm-line")) != null ? _a : view.contentDOM).getBoundingClientRect().left;
            const gutter2 = view.dom.querySelector(".md-dragger-gutter");
            const gutterLeft = gutter2 ? gutter2.getBoundingClientRect().left : lineLeft;
            const textOffset = Math.max(0, lineLeft - gutterLeft);
            const collapseIndicator = view.dom.querySelector(
              ".cm-fold-indicator .collapse-indicator"
            );
            const collapseLeft = collapseIndicator == null ? void 0 : collapseIndicator.getBoundingClientRect().left;
            const collapseDistance = collapseLeft !== void 0 ? lineLeft - collapseLeft : 0;
            const collapseIndicatorOffset = collapseDistance > 0 && collapseDistance <= 36 ? collapseDistance : 0;
            const cardGutterLeft = gutter2 && ((_b = view.dom.ownerDocument.defaultView) == null ? void 0 : _b.frameElement) != null ? gutter2.getBoundingClientRect().left - view.scrollDOM.getBoundingClientRect().left : null;
            const headingFoldOffsets = /* @__PURE__ */ new Map();
            if ((_c = gutter2 == null ? void 0 : gutter2.parentElement) == null ? void 0 : _c.classList.contains("cm-gutters-before")) {
              const textEdge = gutterLeft + textOffset;
              const headings = view.contentDOM.querySelectorAll(":scope > .cm-line.HyperMD-header");
              for (const heading of Array.from(headings)) {
                const fold = heading.querySelector(":scope > .cm-fold-indicator .collapse-indicator");
                const bounds = fold == null ? void 0 : fold.getBoundingClientRect();
                if (!(bounds == null ? void 0 : bounds.width) || !bounds.height) continue;
                const line = view.state.doc.lineAt(view.posAtDOM(heading)).number;
                const offset = Math.max(0, textEdge - bounds.left + HEADING_FOLD_GAP_PX);
                headingFoldOffsets.set(line, offset);
              }
            }
            const handles = Array.from(
              (_d = gutter2 == null ? void 0 : gutter2.querySelectorAll(`.${HANDLE_CLASS}[data-block-start]`)) != null ? _d : [],
              (handle) => ({
                handle,
                foldOffset: headingFoldOffsets.get(Number(handle.dataset.blockStart))
              })
            );
            return {
              textOffset,
              collapseIndicatorOffset,
              cardGutterLeft,
              handles
            };
          },
          write: ({ textOffset, collapseIndicatorOffset, cardGutterLeft, handles }, view) => {
            view.dom.style.setProperty("--d-handle-text-offset", `${textOffset}px`);
            view.dom.style.setProperty("--d-collapse-indicator-offset", `${collapseIndicatorOffset}px`);
            for (const { handle, foldOffset } of handles) {
              if (foldOffset === void 0) {
                handle.style.removeProperty("--d-heading-fold-offset");
              } else {
                handle.style.setProperty("--d-heading-fold-offset", `${foldOffset}px`);
              }
            }
            if (cardGutterLeft === null) {
              view.dom.removeAttribute(CARD_EDITOR_ATTR);
              view.dom.style.removeProperty("--d-gutter-left");
            } else {
              view.dom.setAttribute(CARD_EDITOR_ATTR, "");
              view.dom.style.setProperty("--d-gutter-left", `${cardGutterLeft}px`);
            }
          }
        });
        var _a;
        this.measure();
        (_a = view.dom.ownerDocument.defaultView) == null ? void 0 : _a.requestAnimationFrame(() => this.measure());
        view.dom.addEventListener("pointerover", this.measure, true);
      }
      update() {
        this.measure();
      }
      destroy() {
        this.view.dom.removeEventListener("pointerover", this.measure, true);
      }
    }
  );
}
function listIndentStepPx(view) {
  const win = view.dom.ownerDocument.defaultView;
  if (!win) throw new Error("Dragger: editor document has no window");
  const cs = win.getComputedStyle(view.contentDOM);
  const em = parseFloat(cs.getPropertyValue("--indent-unit")) * parseFloat(cs.getPropertyValue("--indent-size"));
  return em * parseFloat(cs.fontSize);
}
function createObsidianHandle(doc) {
  const handle = doc.win.createDiv();
  handle.className = HANDLE_CLASS;
  const core = doc.win.createSpan();
  core.className = "d-handle-core";
  core.setAttribute("aria-hidden", "true");
  handle.appendChild(core);
  return handle;
}
function isDraggerView(view) {
  return view.dom.closest(".cm-table-widget") === null;
}
function gestureConfig(plugin) {
  const mobile = plugin.isMobilePlatform();
  return {
    dragArmMs: mobile ? plugin.settings.mobileDragLongPressMs : 0,
    dragSelectionImmediately: !mobile,
    dragStartMoveThresholdPx: mobile ? 8 : 4,
    dragCancelMoveThresholdPx: Number.POSITIVE_INFINITY,
    multiSelectEnabled: false
  };
}
function groupReorderY(view, point, selection, press, groupDrags) {
  const { doc } = view.state;
  if (!press || press.doc !== doc || selection.blocks.length < 2 || Math.abs(point.x - press.x) >= Math.max(8, press.indentStep / 2)) {
    groupDrags.delete(view);
    return point.y;
  }
  let group = groupDrags.get(view);
  if ((group == null ? void 0 : group.press) !== press || group.selection !== selection) {
    group = { press, selection, ranges: moveSelectionLineRanges2(doc, selection), offsetY: 0 };
    groupDrags.set(view, group);
  }
  const documentTop = view.documentTop;
  group.offsetY = point.y - press.y + press.documentTop - documentTop;
  if (group.ranges.length !== 1 || group.offsetY === 0) return point.y;
  const range = group.ranges[0];
  const edge = group.offsetY > 0 ? view.lineBlockAt(doc.line(range.endLine).to).bottom : view.lineBlockAt(doc.line(range.startLine).from).top;
  const viewport = view.scrollDOM.getBoundingClientRect();
  return Math.max(viewport.top + 1, Math.min(viewport.bottom - 1, documentTop + edge + group.offsetY));
}
var rememberColumn = import_state8.StateEffect.define();
function mapColumnSpan(span, changes) {
  return { from: changes.mapPos(span.from, 1), to: changes.mapPos(span.to, -1) };
}
function wholeLines(doc, span) {
  const first = doc.lineAt(span.from);
  const last = doc.lineAt(Math.max(span.from, span.to));
  return { from: first.from, to: last.to };
}
var columnReturnSlots = import_state8.StateField.define({
  create: () => [],
  update(slots, tr) {
    if (tr.docChanged) {
      slots = slots.flatMap((slot) => {
        const moved = mapColumnSpan(slot.moved, tr.changes);
        const origin = mapColumnSpan(slot.origin, tr.changes);
        if (moved.from >= moved.to || slot.origin.from < slot.origin.to && origin.from >= origin.to) return [];
        return [{
          ...slot,
          moved: wholeLines(tr.newDoc, moved),
          inserted: mapColumnSpan(slot.inserted, tr.changes),
          origin: wholeLines(tr.newDoc, origin)
        }];
      });
    }
    for (const effect of tr.effects) {
      if (effect.is(rememberColumn)) slots = [...slots, effect.value];
    }
    return slots;
  }
});
function trackExtractedColumn(view, edits) {
  const edit = edits.find((candidate) => candidate.columnReturn);
  if (!(edit == null ? void 0 : edit.columnReturn)) return;
  const doc = import_state8.ChangeSet.of(edit.changes, edit.doc.length).apply(edit.doc);
  if (view.state.doc.eq(doc)) view.dispatch({ effects: rememberColumn.of(edit.columnReturn) });
}
function columnReturnFor(state, selection) {
  var _a;
  const slots = state.field(columnReturnSlots, false);
  if (!(slots == null ? void 0 : slots.length) || ((_a = selection.blocks[0]) == null ? void 0 : _a.columnIndex) !== void 0) return;
  const { doc } = state;
  const ranges = moveSelectionLineRanges2(doc, selection);
  if (ranges.length !== 1) return;
  const [range] = ranges;
  return slots.find((slot) => {
    const markdown = doc.sliceString(slot.moved.from, slot.moved.to);
    if (!markdown.trim()) return false;
    const start = doc.lineAt(slot.moved.from + markdown.length - markdown.trimStart().length).number;
    const end = doc.lineAt(slot.moved.from + markdown.trimEnd().length).number;
    return range.startLine === start && range.endLine <= end && (selection.blocks.length === 1 || range.endLine === end);
  });
}
var columnPreviewRows = /* @__PURE__ */ new WeakMap();
function gridEdges(grid, viewport) {
  const rect = grid.getBoundingClientRect();
  const separators = Array.from(grid.querySelectorAll(":scope > .d-columns-separator"), (e) => e.getBoundingClientRect());
  const panes = Array.from(grid.querySelectorAll(":scope > .d-columns-pane"), (pane) => pane.getBoundingClientRect());
  if (!panes.length) return null;
  const xs = separators.some((separator) => separator.width === 0) ? [] : [rect.left, ...separators.map((separator) => (separator.left + separator.right) / 2), rect.right];
  return {
    xs,
    panes,
    top: Math.max(rect.top, viewport.top),
    bottom: Math.min(rect.bottom, viewport.bottom)
  };
}
function columnEdges(view, target, split, viewport) {
  const { doc } = view.state;
  if (readColumnsAt2(doc, target.lines.startLine)) {
    const grid = Array.from(view.contentDOM.querySelectorAll(".d-columns-grid")).find((element) => {
      var _a, _b;
      return !((_a = element.parentElement) == null ? void 0 : _a.closest(".d-columns-pane")) && ((_b = columnsAtElement(view, element)) == null ? void 0 : _b.startLine) === target.lines.startLine;
    });
    return grid ? gridEdges(grid, viewport) : null;
  }
  if (!split) return null;
  const first = view.lineBlockAt(doc.line(target.lines.startLine).from);
  const last = view.lineBlockAt(doc.line(target.lines.endLine).to);
  return {
    split,
    top: Math.max(view.documentTop + first.top, viewport.top),
    bottom: Math.min(view.documentTop + last.bottom, viewport.bottom)
  };
}
function columnBoundary(xs, x, held = -1) {
  const last = xs.length - 1;
  return xs.findIndex((edge, index) => {
    const slack = held === index ? 8 : 0;
    if (index === last) return x >= edge - 40 - slack;
    return index > 0 && Math.abs(x - edge) <= 12 + slack;
  });
}
function columnPlacement(edges, probe, held) {
  const { x, y, split, allowInside } = probe;
  if ("split" in edges) return x >= edges.split.hitX ? { index: 1 } : null;
  if (split && x >= split.dividerX) {
    const boundary = columnBoundary(edges.xs, x, (held == null ? void 0 : held.inside) ? void 0 : held == null ? void 0 : held.index);
    if (boundary >= 0) return { index: boundary };
  }
  if (!allowInside) return null;
  const index = edges.panes.findIndex(
    (pane) => pane.width > 0 && pane.height > 0 && x >= pane.left && x <= pane.right && y >= pane.top && y <= pane.bottom
  );
  return index >= 0 ? { index, inside: true } : null;
}
function touchesSelection(target, selection) {
  var _a;
  return (_a = selection == null ? void 0 : selection.blocks.some(
    ({ lines }) => lines.startLine <= target.lines.endLine && lines.endLine >= target.lines.startLine
  )) != null ? _a : false;
}
function targetInPreview(view, rows, selection, probe) {
  const { y, split, viewport } = probe;
  const tabSize = view.state.facet(import_state8.EditorState.tabSize);
  let nearest = null;
  let bestCenter = Number.POSITIVE_INFINITY;
  for (const { line, node, grid } of rows) {
    const rect = node.getBoundingClientRect();
    const edges = grid ? gridEdges(grid, viewport) : split && {
      split,
      top: Math.max(rect.top, viewport.top),
      bottom: Math.min(rect.bottom, viewport.bottom)
    };
    if (!edges || edges.bottom <= edges.top) continue;
    const placement = columnPlacement(edges, probe);
    if (!placement) continue;
    const gap = Math.max(edges.top - y, y - edges.bottom, 0);
    const center = Math.abs(y - (edges.top + edges.bottom) / 2);
    const outsideEdge = "xs" in edges && !placement.inside && placement.index === edges.xs.length - 1;
    const gapTolerance = "split" in edges || outsideEdge ? 14 : 0;
    if (gap > gapTolerance || nearest && (gap > nearest.gap || gap === nearest.gap && center >= bestCenter)) continue;
    const target = columnTargetAt2(view.state.doc, line, tabSize);
    if (!target || touchesSelection(target, selection)) continue;
    nearest = { target, edges, placement, gap };
    bestCenter = center;
  }
  return nearest;
}
function targetInEditor(view, content, probe) {
  var _a, _b;
  const { x, y, split, viewport } = probe;
  const { doc } = view.state;
  const pointInBody = { x: Math.max(content.left + 1, Math.min(x, content.right - 1)), y };
  const frame = (_a = view.dom.ownerDocument.elementFromPoint(pointInBody.x, y)) == null ? void 0 : _a.closest(".d-columns-frame");
  const layout = frame && columnsAtElement(view, frame);
  const line = (_b = layout == null ? void 0 : layout.startLine) != null ? _b : lineAtPoint(view, pointInBody);
  if (line === null || line > doc.lines) return null;
  const target = layout ? { type: BlockType.CodeBlock, lines: { startLine: layout.startLine, endLine: layout.endLine } } : columnTargetAt2(doc, line, view.state.facet(import_state8.EditorState.tabSize));
  if (!target) return null;
  const edges = columnEdges(view, target, split, viewport);
  if (!edges || edges.bottom <= edges.top || y < edges.top || y > edges.bottom) return null;
  const placement = columnPlacement(edges, probe);
  return placement ? { target, edges, placement } : null;
}
function originalColumnTarget(view, slot, split, { y, viewport }) {
  const { doc } = view.state;
  const startLine = doc.lineAt(slot.origin.from).number;
  const endLine = doc.lineAt(slot.origin.to).number;
  const preview = columnPreviewRows.get(view);
  const visible = (preview == null ? void 0 : preview.doc) === doc ? preview.rows.filter((row) => row.line >= startLine && row.line <= endLine).map((row) => row.node.getBoundingClientRect()) : [];
  const top = visible.length ? Math.min(...visible.map((rect) => rect.top)) : view.documentTop + view.lineBlockAt(slot.origin.from).top;
  const bottom = visible.length ? Math.max(...visible.map((rect) => rect.bottom)) : view.documentTop + view.lineBlockAt(slot.origin.to).bottom;
  const edges = {
    split,
    top: Math.max(top, viewport.top),
    bottom: Math.min(bottom, viewport.bottom)
  };
  if (y < edges.top - 7 || y > edges.bottom + 7) return null;
  const type = slot.remainingWeight === void 0 ? BlockType.CodeBlock : BlockType.Paragraph;
  return { target: { type, lines: { startLine, endLine } }, edges, placement: { index: slot.index, returnSlot: slot } };
}
function resolveColumnTarget(source, point, selection, previous, space) {
  var _a, _b;
  const hit = locateEditor(point.x, point.y, space);
  if (!hit) return void 0;
  const { view, x, y } = hit;
  const first = selection.blocks[0];
  const internal = (first == null ? void 0 : first.columnIndex) !== void 0;
  const sourceFile = (_a = source.state.field(import_obsidian4.editorInfoField, false)) == null ? void 0 : _a.file;
  if (source !== view && sourceFile && sourceFile === ((_b = view.state.field(import_obsidian4.editorInfoField, false)) == null ? void 0 : _b.file)) {
    return internal ? null : void 0;
  }
  if (!view.dom.closest(".is-live-preview")) return internal ? null : void 0;
  const { doc } = view.state;
  const content = view.contentDOM.getBoundingClientRect();
  const scroller = view.scrollDOM;
  const viewport = scroller.getBoundingClientRect();
  if (x < viewport.left || x > viewport.right || y < Math.max(content.top, viewport.top) || y > viewport.bottom) {
    return void 0;
  }
  const wholeLayout = selection.blocks.length === 1 && (first == null ? void 0 : first.type) === BlockType.CodeBlock && readColumnsAt2(source.state.doc, first.lines.startLine);
  const dividerX = content.left + content.width / 2;
  const split = { hitX: dividerX, dividerX };
  const probe = {
    x,
    y,
    viewport,
    // A narrow editor can receive content inside a pane of an existing layout.
    split: content.width >= COLUMN_MIN_WIDTH ? split : null,
    allowInside: !internal && !wholeLayout
  };
  const previousColumns = previous == null ? void 0 : previous.position.columns;
  const holding = previous && previousColumns && previous.view === view && previous.source === source && previous.selection === selection && previous.position.doc === doc && previous.scrollTop === scroller.scrollTop && previous.contentLeft === content.left && previous.contentRight === content.right && y >= Math.min(previous.edges.top, previous.y) - 7 && y <= Math.max(previous.edges.bottom, previous.y) + 7 ? previous : null;
  const slot = source === view && x >= split.hitX && x <= content.right ? columnReturnFor(view.state, selection) : void 0;
  if (slot && holding && (previousColumns == null ? void 0 : previousColumns.returnSlot) === slot) return holding;
  let candidate = slot ? originalColumnTarget(view, slot, split, probe) : null;
  if (!candidate && holding && previousColumns && !previousColumns.returnSlot) {
    const placement2 = columnPlacement(holding.edges, probe, previousColumns);
    if (placement2) {
      return { ...holding, position: { ...holding.position, columns: { target: previousColumns.target, ...placement2 } } };
    }
  }
  const preview = columnPreviewRows.get(view);
  if (!candidate && (preview == null ? void 0 : preview.doc) === doc) {
    const localSelection = source === view && !internal ? selection : null;
    const visible = targetInPreview(view, preview.rows, localSelection, probe);
    candidate = visible;
    if ((visible == null ? void 0 : visible.gap) !== 0 && preview.insertedRows.some((node) => {
      const rect = node.getBoundingClientRect();
      return y >= rect.top && y <= rect.bottom;
    })) {
      const anchor = targetInEditor(view, content, probe);
      if (anchor && !touchesSelection(anchor.target, localSelection)) candidate = anchor;
    }
  } else if (!candidate) {
    candidate = targetInEditor(view, content, probe);
  }
  if (!candidate) return void 0;
  const { target, placement, edges } = candidate;
  return {
    source,
    view,
    selection,
    edges,
    y,
    scrollTop: scroller.scrollTop,
    contentLeft: content.left,
    contentRight: content.right,
    position: { doc, line: target.lines.startLine, parent: null, columns: { target, ...placement } }
  };
}
function dropIndicatorPaint(options, columnHit) {
  const dropIndicatorField = import_state8.StateField.define({
    create: () => import_view9.Decoration.none,
    update(deco, tr) {
      deco = deco.map(tr.changes);
      for (const effect of tr.effects) {
        if (effect.is(dragTransitionEffect)) {
          deco = dropSeamDecoration(effect.value.outputs, tr.state);
        }
      }
      return deco;
    },
    provide: (field) => import_view9.EditorView.decorations.from(field)
  });
  return [
    options.previewEdits ? [] : dropIndicatorField,
    import_view9.ViewPlugin.fromClass(
      class {
        constructor(view) {
          this.view = view;
          this.position = null;
          this.invalid = false;
          this.guide = null;
          this.sync = () => {
            var _a;
            if ((_a = this.position) == null ? void 0 : _a.columns) {
              this.removeSeamVars();
              this.measureGuide();
              return;
            }
            this.clearGuide();
            if (this.position === null) {
              this.removeSeamVars();
              return;
            }
            const offset = seamOffset(this.view, this.position, options);
            if (!offset) {
              this.removeSeamVars();
              return;
            }
            this.view.dom.style.setProperty("--d-seam-left", `${offset.left}px`);
            this.view.dom.style.setProperty("--d-seam-width", `${offset.width}px`);
          };
          view.scrollDOM.addEventListener("scroll", this.sync, { passive: true });
        }
        update(update) {
          let seamMoved = false;
          for (const tr of update.transactions) {
            for (const effect of tr.effects) {
              if (effect.is(dragTransitionEffect)) {
                const { position, invalid } = dropSeamState2(effect.value.outputs, update.state.doc);
                const columns = position == null ? void 0 : position.columns;
                this.position = options.previewEdits && (!columns || columns.inside) ? null : position;
                this.invalid = invalid;
                seamMoved = true;
              }
            }
          }
          if (seamMoved || update.geometryChanged) this.sync();
        }
        removeSeamVars() {
          this.view.dom.style.removeProperty("--d-seam-left");
          this.view.dom.style.removeProperty("--d-seam-width");
        }
        destroy() {
          this.view.scrollDOM.removeEventListener("scroll", this.sync);
          this.removeSeamVars();
          this.clearGuide();
        }
        clearGuide() {
          var _a;
          (_a = this.guide) == null ? void 0 : _a.remove();
          this.guide = null;
        }
        measureGuide() {
          this.view.requestMeasure({
            key: this,
            read: (view) => {
              var _a;
              const columns = (_a = this.position) == null ? void 0 : _a.columns;
              const hit = columnHit();
              if (!columns || columns.returnSlot || (hit == null ? void 0 : hit.view) !== view || hit.position.doc !== view.state.doc) return null;
              const { edges } = hit;
              const x = "split" in edges ? edges.split.dividerX : edges.xs[columns.index];
              if (x === void 0) return null;
              const editor = view.dom.getBoundingClientRect();
              return {
                left: x - editor.left,
                top: edges.top - editor.top,
                height: edges.bottom - edges.top
              };
            },
            write: (box) => {
              var _a;
              if (!box || !((_a = this.position) == null ? void 0 : _a.columns)) {
                this.clearGuide();
                return;
              }
              if (!this.guide) {
                this.guide = this.view.dom.ownerDocument.createElement("div");
                this.guide.className = "d-columns-drop-line";
                this.guide.setAttribute("aria-hidden", "true");
                this.view.dom.append(this.guide);
              }
              this.guide.style.left = box.left + "px";
              this.guide.style.top = box.top + "px";
              this.guide.style.height = box.height + "px";
              this.guide.classList.toggle("is-invalid", this.invalid);
            }
          });
        }
      }
    )
  ];
}
function selectionPaint(desktop) {
  const dragSourceLinesField = import_state8.StateField.define({
    create: () => import_view9.Decoration.none,
    update(deco, tr) {
      deco = deco.map(tr.changes);
      for (const effect of tr.effects) {
        if (effect.is(dragTransitionEffect)) {
          deco = sourceHighlightDecoration(effect.value.outputs, tr.state, desktop);
        }
      }
      return deco;
    },
    provide: (field) => import_view9.EditorView.decorations.from(field)
  });
  return [
    dragSourceLinesField,
    import_view9.ViewPlugin.fromClass(
      class {
        constructor(view) {
          this.view = view;
          this.selectedRanges = [];
          this.indentStepSet = false;
        }
        update(update) {
          for (const tr of update.transactions) {
            for (const effect of tr.effects) {
              if (effect.is(dragTransitionEffect)) {
                const outputs = effect.value.outputs;
                const sourceDoc = dragSelectionDoc2(outputs);
                if (sourceDoc !== null && sourceDoc !== update.state.doc) continue;
                const selection = selectionFromOutputs2(outputs);
                this.selectedRanges = selectionLineRanges2(
                  update.state.doc.lines,
                  selection != null ? selection : { blocks: [] }
                );
              }
            }
          }
          if (!desktop && (!this.indentStepSet || update.geometryChanged)) {
            this.indentStepSet = true;
            this.view.dom.style.setProperty("--d-list-indent-step", `${listIndentStepPx(this.view)}px`);
          }
          this.syncSelectedHandles();
        }
        destroy() {
          this.selectedRanges = [];
          this.syncSelectedHandles();
        }
        syncSelectedHandles() {
          const handles = this.view.scrollDOM.querySelectorAll(`.${HANDLE_CLASS}[data-block-start]`);
          let groupHandleShown = false;
          for (const handle of Array.from(handles)) {
            const line = Number(handle.getAttribute("data-block-start"));
            const selected = Number.isInteger(line) && isLineNumberInRanges2(line, this.selectedRanges);
            handle.classList.toggle("is-selected", selected);
            handle.classList.toggle("is-group-handle", selected && !groupHandleShown);
            groupHandleShown || (groupHandleShown = selected);
          }
        }
      }
    )
  ];
}
function handleHover() {
  return import_view9.ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.view = view;
        this.visible = null;
        this.onMove = (e) => {
          if (!isDraggerView(this.view)) {
            this.setVisible(null);
            return;
          }
          if (this.view.dom.ownerDocument.body.classList.contains(DRAGGING_BODY_CLASS)) {
            this.setVisible(null);
            return;
          }
          const line = lineAtPoint(this.view, { x: e.clientX, y: e.clientY });
          if (line === null) {
            this.setVisible(null);
            return;
          }
          const block = detectBlock2(this.view.state.doc, line, {
            tabSize: this.view.state.facet(import_state8.EditorState.tabSize)
          });
          if (!block) {
            this.setVisible(null);
            return;
          }
          const handle = this.view.dom.querySelector(
            `.${HANDLE_CLASS}[data-block-start="${block.lines.startLine}"]`
          );
          this.setVisible(handle);
        };
        this.onLeave = () => this.setVisible(null);
        this.view.dom.addEventListener("pointermove", this.onMove);
        this.view.dom.addEventListener("pointerleave", this.onLeave);
      }
      destroy() {
        this.view.dom.removeEventListener("pointermove", this.onMove);
        this.view.dom.removeEventListener("pointerleave", this.onLeave);
        this.setVisible(null);
      }
      setVisible(handle) {
        var _a;
        if (this.visible === handle) return;
        (_a = this.visible) == null ? void 0 : _a.classList.remove("is-visible");
        this.visible = handle;
        handle == null ? void 0 : handle.classList.add("is-visible");
      }
    }
  );
}
function clearNativeEditorSelection(view) {
  var _a, _b;
  const root = view.contentDOM.getRootNode();
  const selection = (_b = (_a = root.getSelection) == null ? void 0 : _a.call(root)) != null ? _b : view.dom.ownerDocument.getSelection();
  if (selection && !selection.isCollapsed && view.dom.contains(selection.anchorNode) && view.dom.contains(selection.focusNode)) {
    view.contentDOM.blur();
    selection.removeAllRanges();
  }
}
function gestureShell(plugin) {
  const desktop = !plugin.isMobilePlatform();
  return import_view9.ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.view = view;
        this.lastPress = null;
        this.lockedDocument = null;
        this.selectionDocument = null;
        this.preventTextSelection = (e) => e.preventDefault();
        this.onSelectionChange = () => clearNativeEditorSelection(this.view);
        this.onPointerDown = (e) => {
          var _a;
          if (!isDraggerView(this.view)) return;
          this.lastPress = {
            event: e,
            onHandle: ((_a = elementTarget(e)) == null ? void 0 : _a.closest(`.${HANDLE_CLASS}:not(.${COLUMN_GRIP})`)) != null
          };
          if (plugin.isMobilePlatform() && plugin.isMobileDragModeEnabled()) {
            e.preventDefault();
          }
        };
        this.onTouchMove = (e) => {
          e.preventDefault();
        };
        this.onContextMenu = (e) => {
          if (!isDraggerView(this.view)) return;
          if (!plugin.isMobilePlatform() || !plugin.isMobileDragModeEnabled()) return;
          e.preventDefault();
        };
        this.view.dom.addEventListener("pointerdown", this.onPointerDown, true);
        this.view.dom.addEventListener("contextmenu", this.onContextMenu, true);
      }
      update(update) {
        for (const tr of update.transactions) {
          for (const effect of tr.effects) {
            if (effect.is(dragTransitionEffect)) this.consume(effect.value.outputs);
          }
        }
      }
      destroy() {
        this.setLock(false);
        this.setSelectionLock(null);
        this.view.dom.ownerDocument.body.classList.remove(DRAGGING_BODY_CLASS);
        this.view.dom.removeEventListener("pointerdown", this.onPointerDown, true);
        this.view.dom.removeEventListener("contextmenu", this.onContextMenu, true);
      }
      consume(outputs) {
        var _a, _b;
        for (const output of outputs) {
          if (output.type === "state_changed") {
            const t2 = output.state.type;
            const doc = this.view.dom.ownerDocument;
            this.setLock(t2 !== "idle");
            doc.body.classList.toggle(DRAGGING_BODY_CLASS, t2 === "dragging");
            if (desktop) {
              const isDragSource = t2 === "dragging" && dragSelectionDoc2(outputs) === this.view.state.doc;
              this.setSelectionLock(isDragSource ? doc : null);
            }
          }
          if (output.type === "cancelled" && output.reason === "press_cancelled") {
            const press = this.lastPress;
            this.lastPress = null;
            const startLine = (_b = (_a = output.selection) == null ? void 0 : _a.blocks[0]) == null ? void 0 : _b.lines.startLine;
            if (press && press.onHandle && typeof startLine === "number") {
              const { clientX, clientY } = press.event;
              window.requestAnimationFrame(() => {
                openBlockTypeMenu(
                  this.view,
                  { clientX, clientY },
                  plugin.settings,
                  startLine
                );
              });
            }
          }
          if (output.type === "dropped" || output.type === "terminal") {
            this.lastPress = null;
          }
        }
      }
      setSelectionLock(doc) {
        var _a;
        if (doc === this.selectionDocument) return;
        (_a = this.selectionDocument) == null ? void 0 : _a.removeEventListener("selectionchange", this.onSelectionChange, { capture: true });
        this.selectionDocument = doc;
        if (doc) {
          doc.addEventListener("selectionchange", this.onSelectionChange, { capture: true });
          this.view.dom.addEventListener("selectstart", this.preventTextSelection, { capture: true });
          this.onSelectionChange();
        } else {
          this.view.dom.removeEventListener("selectstart", this.preventTextSelection, { capture: true });
        }
      }
      setLock(locked) {
        if (locked === (this.lockedDocument !== null)) return;
        if (locked) {
          const doc = this.view.dom.ownerDocument;
          doc.body.classList.add(MOBILE_GESTURE_LOCK_CLASS);
          doc.addEventListener("touchmove", this.onTouchMove, { capture: true, passive: false });
          this.lockedDocument = doc;
        } else if (this.lockedDocument !== null) {
          this.lockedDocument.body.classList.remove(MOBILE_GESTURE_LOCK_CLASS);
          this.lockedDocument.removeEventListener("touchmove", this.onTouchMove, true);
          this.lockedDocument = null;
        }
      }
    }
  );
}
var draggedRows = /* @__PURE__ */ new WeakMap();
function previewRowKey(row, doc) {
  return (row.doc === doc ? "local:" : "source:") + row.from;
}
function makePreview(doc, edit, sourceDoc, options = {}) {
  const changes = import_state8.ChangeSet.of(edit.changes, doc.length);
  const projected = changes.apply(doc);
  const changed = [];
  const { group, columns, extractedColumn } = options;
  const origin = extractedColumn && readColumnsAt2(sourceDoc, extractedColumn.lines.startLine);
  const remaining = origin == null ? void 0 : origin.columns.filter((_, index) => index !== (extractedColumn == null ? void 0 : extractedColumn.columnIndex));
  const remainder = remaining ? formatColumns2(remaining) : "";
  const extractedMarkdown = origin ? /* @__PURE__ */ new Map() : void 0;
  const addMarkdownRange = (from, text, moved) => {
    const first = text.search(/\S/);
    if (first === -1) return;
    const start = from + first;
    const end = from + text.trimEnd().length;
    if (moved) changed.push({ from: start, to: end });
    extractedMarkdown == null ? void 0 : extractedMarkdown.set(projected.lineAt(start).number, projected.lineAt(end - 1).number);
  };
  changes.iterChanges((fromA, toA, from, to, insert) => {
    const text = insert.toString();
    if (origin && sourceDoc === doc && fromA === origin.from && toA === origin.to && text.endsWith(remainder)) {
      const split = text.length - remainder.length;
      addMarkdownRange(from, text.slice(0, split), true);
      if ((remaining == null ? void 0 : remaining.length) === 1) addMarkdownRange(to - remainder.length, remainder, false);
    } else {
      addMarkdownRange(from, text, true);
    }
  }, !!extractedMarkdown);
  const column = (columns == null ? void 0 : columns.inside) || (columns == null ? void 0 : columns.returnSlot) ? { from: changes.mapPos(doc.line(columns.target.lines.startLine).from, -1), index: columns.index } : void 0;
  return { edit, sourceDoc, changes, doc: projected, changed, group, column, extractedMarkdown };
}
function renderedRows(view) {
  const { doc } = view.state;
  const rows = [];
  for (const node of Array.from(view.contentDOM.children)) {
    const element = node;
    const lineElement = element.classList.contains("cm-line");
    if (!lineElement && !element.classList.contains("cm-embed-block")) continue;
    const block = view.lineBlockAt(view.posAtDOM(element));
    const first = doc.lineAt(block.from);
    const last = doc.lineAt(Math.max(block.from, block.to - 1));
    rows.push({
      doc,
      from: first.from,
      lines: last.number - first.number + 1,
      text: doc.sliceString(first.from, last.to),
      node: element
    });
  }
  return rows;
}
function paintRow(row, text, owner) {
  if (!row) {
    const line = owner.createElement("div");
    line.className = "cm-line d-live-preview-plain";
    if (text) line.textContent = text;
    else line.append(owner.createElement("br"));
    return line;
  }
  const element = owner.importNode(row.node, true);
  element.classList.remove(
    DRAG_SOURCE_LINE_CLASS,
    DROP_SEAM_CLASS,
    DROP_SEAM_BELOW_CLASS,
    DROP_SEAM_TOP_CLASS,
    "cm-active",
    "cm-activeLine"
  );
  element.removeAttribute("id");
  for (const child of Array.from(element.querySelectorAll("[id]"))) child.removeAttribute("id");
  return element;
}
function previewListKey(line) {
  var _a;
  if (line.quote.depth || ((_a = line.marker) == null ? void 0 : _a.kind) !== "list") return null;
  return JSON.stringify([line.marker.markerType, line.marker.checked, line.body]);
}
function updatePreviewList(element, before, after, indentPx) {
  var _a, _b, _c;
  const oldLevel = Math.floor(before.indent.width / LIST_INDENT_UNIT) + 1;
  const level = Math.floor(after.indent.width / LIST_INDENT_UNIT) + 1;
  const owner = element.ownerDocument;
  if (oldLevel !== level || before.indent.raw !== after.indent.raw) {
    element.classList.replace("HyperMD-list-line-" + oldLevel, "HyperMD-list-line-" + level);
    for (const token of Array.from(element.querySelectorAll(".cm-list-" + oldLevel))) {
      token.classList.replace("cm-list-" + oldLevel, "cm-list-" + level);
    }
    (_a = element.querySelector(":scope > .cm-hmd-list-indent")) == null ? void 0 : _a.remove();
    if (after.indent.raw) {
      const indent = owner.createElement("span");
      indent.className = "cm-hmd-list-indent cm-hmd-list-indent-" + (level - 1);
      for (const piece of (_b = after.indent.raw.match(/\t| {1,4}/g)) != null ? _b : []) {
        const part = owner.createElement("span");
        part.className = "cm-indent";
        part.textContent = piece;
        indent.append(part);
      }
      element.prepend(indent);
    }
    const padding = parseFloat(element.style.paddingInlineStart);
    if (Number.isFinite(padding)) {
      const width = Math.max(0, padding + (level - oldLevel) * indentPx);
      element.style.paddingInlineStart = width + "px";
      element.style.textIndent = -width + "px";
    }
  }
  const number = element.querySelector(".list-number");
  if (number && ((_c = after.marker) == null ? void 0 : _c.kind) === "list") number.textContent = after.marker.text;
}
var liveDropPreview = (groupDrags, app) => import_view9.ViewPlugin.fromClass(
  class {
    constructor(view) {
      this.view = view;
      this.preview = null;
      this.sourceDoc = null;
      this.captureSource = null;
      this.layer = null;
      this.flow = null;
      this.painted = null;
      this.previewRenderer = null;
      this.measure = () => {
        if (!this.preview && !this.captureSource) return;
        this.view.requestMeasure({
          key: this,
          read: (view) => {
            const rows = renderedRows(view);
            const ranges = this.captureSource;
            if (ranges && this.sourceDoc === view.state.doc) {
              const sourceRows = rows.filter((row) => isLineNumberInRanges2(view.state.doc.lineAt(row.from).number, ranges));
              draggedRows.set(view.state.doc, sourceRows.map((row) => ({ ...row, node: row.node.cloneNode(true) })));
              this.captureSource = null;
            }
            return this.preview && this.layout(view, rows, this.preview);
          },
          write: (layout) => {
            if (layout && this.preview === layout.preview) this.draw(layout);
          }
        });
      };
      view.scrollDOM.addEventListener("scroll", this.measure, { passive: true });
    }
    update(update) {
      if (update.docChanged) this.show(null);
      for (const transaction of update.transactions) {
        for (const effect of transaction.effects) {
          if (effect.is(dragTransitionEffect)) {
            for (const output of effect.value.outputs) this.consume(output);
          }
        }
      }
      if (update.viewportChanged || update.geometryChanged) this.measure();
    }
    destroy() {
      this.view.scrollDOM.removeEventListener("scroll", this.measure);
      groupDrags.delete(this.view);
      this.clearCapture();
      this.show(null);
    }
    consume(output) {
      var _a, _b, _c, _d, _e;
      if (output.type === "drag_source_changed" && output.selection && output.sourceDoc === this.view.state.doc) {
        this.sourceDoc = output.sourceDoc;
        this.captureSource = moveSelectionLineRanges2(output.sourceDoc, output.selection);
        this.measure();
      } else if (output.type === "drag_over") {
        const { doc } = this.view.state;
        const edit = (_a = output.drop.edits) == null ? void 0 : _a.find((candidate) => candidate.doc === doc);
        if (edit && output.sourceDoc === doc && !draggedRows.has(output.sourceDoc)) {
          this.sourceDoc = output.sourceDoc;
          this.captureSource = moveSelectionLineRanges2(output.sourceDoc, output.selection);
        }
        const group = groupDrags.get(this.view);
        if (!edit && (group == null ? void 0 : group.selection) === output.selection && group.press.doc === doc && ((_b = output.drop.position) == null ? void 0 : _b.doc) === doc && !output.drop.position.columns) {
          if (((_c = this.preview) == null ? void 0 : _c.group) !== group) this.show(makePreview(doc, { doc, changes: [] }, doc, { group }));
          else (_d = this.flow) == null ? void 0 : _d.style.setProperty(GROUP_DRAG_OFFSET, group.offsetY + "px");
          return;
        }
        if (edit !== ((_e = this.preview) == null ? void 0 : _e.edit)) {
          const position = output.drop.position;
          const columns = (position == null ? void 0 : position.doc) === doc ? position.columns : void 0;
          const source = output.selection.blocks[0];
          const extractedColumn = position && !position.columns && (source == null ? void 0 : source.columnIndex) !== void 0 ? source : void 0;
          this.show(edit ? makePreview(doc, edit, output.sourceDoc, { columns, extractedColumn }) : null);
        }
      } else if (output.type === "dropped" || output.type === "cancelled" || output.type === "terminal") {
        groupDrags.delete(this.view);
        this.clearCapture();
        this.show(null);
      }
    }
    clearCapture() {
      if (this.sourceDoc) draggedRows.delete(this.sourceDoc);
      this.sourceDoc = null;
      this.captureSource = null;
    }
    show(preview) {
      var _a, _b;
      this.preview = preview;
      if (preview) this.measure();
      else {
        (_a = this.layer) == null ? void 0 : _a.remove();
        (_b = this.previewRenderer) == null ? void 0 : _b.unload();
        this.previewRenderer = null;
        this.layer = null;
        this.flow = null;
        this.painted = null;
        columnPreviewRows.delete(this.view);
      }
    }
    layout(view, rows, preview) {
      var _a, _b;
      const frame = view.dom.getBoundingClientRect();
      const scroll = view.scrollDOM.getBoundingClientRect();
      const content = view.contentDOM.getBoundingClientRect();
      const win = view.dom.ownerDocument.defaultView;
      const css = win.getComputedStyle(view.contentDOM);
      const scrollLeft = scroll.left + view.scrollDOM.clientLeft;
      const viewportTop = scroll.top + view.scrollDOM.clientTop;
      const top = Math.max(viewportTop, content.top);
      const height = Math.max(0, viewportTop + view.scrollDOM.clientHeight - top);
      const start = view.lineBlockAtHeight(top - view.documentTop);
      const sourceFrom = view.state.doc.lineAt(start.from).from;
      const from = preview.doc.lineAt(preview.changes.mapPos(sourceFrom, -1)).number;
      const visibleRows = Math.ceil(height / Math.max(view.defaultLineHeight, 1));
      const scrollTop = view.scrollDOM.scrollTop;
      const previousTops = /* @__PURE__ */ new Map();
      const painted = this.painted;
      if (preview !== (painted == null ? void 0 : painted.preview) && (!painted || painted.scrollTop === scrollTop && painted.flowWidth === content.width) && !((_a = win.matchMedia) == null ? void 0 : _a.call(win, "(prefers-reduced-motion: reduce)").matches)) {
        const previousRows = (_b = painted == null ? void 0 : painted.rows) != null ? _b : rows.map((row) => [previewRowKey(row, view.state.doc), row.node]);
        for (const [key, node] of previousRows) previousTops.set(key, node.getBoundingClientRect().top);
      }
      return {
        preview,
        rows,
        from,
        to: Math.min(preview.doc.lines, from + visibleRows + 8),
        left: scrollLeft - frame.left,
        top: top - frame.top,
        width: view.scrollDOM.clientWidth,
        height,
        flowLeft: content.left - scrollLeft,
        flowTop: view.documentTop + start.top - top,
        flowWidth: content.width,
        flowClass: view.contentDOM.className + " d-live-preview-flow",
        flowStyle: {
          paddingLeft: css.paddingLeft,
          paddingRight: css.paddingRight,
          whiteSpace: css.whiteSpace,
          overflowWrap: css.overflowWrap,
          wordBreak: css.wordBreak
        },
        listIndentPx: view.dom.closest(".is-live-preview") ? listIndentStepPx(view) : null,
        scrollTop,
        previousTops
      };
    }
    draw(layout) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m;
      const owner = this.view.dom.ownerDocument;
      if (!this.layer) {
        this.layer = owner.createElement("div");
        this.layer.className = "d-live-preview";
        this.layer.setAttribute("aria-hidden", "true");
        this.layer.inert = true;
        this.flow = owner.createElement("div");
        this.layer.append(this.flow);
        this.view.dom.append(this.layer);
      }
      const flow = this.flow;
      const { preview } = layout;
      Object.assign(this.layer.style, {
        left: layout.left + "px",
        top: layout.top + "px",
        width: layout.width + "px",
        height: layout.height + "px"
      });
      flow.className = layout.flowClass;
      flow.style.setProperty(GROUP_DRAG_OFFSET, ((_b = (_a = preview.group) == null ? void 0 : _a.offsetY) != null ? _b : 0) + "px");
      Object.assign(flow.style, {
        left: layout.flowLeft + "px",
        top: layout.flowTop + "px",
        width: layout.flowWidth + "px",
        ...layout.flowStyle
      });
      const painted = this.painted;
      if ((painted == null ? void 0 : painted.preview) === preview && painted.from === layout.from && painted.to === layout.to && painted.flowWidth === layout.flowWidth && painted.listIndentPx === layout.listIndentPx) {
        painted.scrollTop = layout.scrollTop;
        return;
      }
      const currentRows = new Map(layout.rows.map((row) => [row.from, row]));
      const byText = /* @__PURE__ */ new Map();
      const lists = /* @__PURE__ */ new Map();
      const tabSize = this.view.state.facet(import_state8.EditorState.tabSize);
      for (const row of [...(_c = draggedRows.get(preview.sourceDoc)) != null ? _c : [], ...layout.rows]) {
        const first = (_d = row.text.split("\n", 1)[0]) != null ? _d : "";
        const templates = (_e = byText.get(first)) != null ? _e : [];
        templates.push(row);
        byText.set(first, templates);
        if (layout.listIndentPx !== null && row.lines === 1 && row.node.classList.contains("HyperMD-list-line")) {
          const parsed = parseLine2(first, tabSize);
          const key = previewListKey(parsed);
          if (key && !lists.has(key)) lists.set(key, { row, parsed });
        }
      }
      const fragment = owner.createDocumentFragment();
      const nextRows = /* @__PURE__ */ new Map();
      const targetRows = [];
      const insertedRows = [];
      const highlightRuns = [];
      let highlightRun = null;
      const previous = preview.changes.invertedDesc;
      const baseDoc = this.view.state.doc;
      (_f = this.previewRenderer) == null ? void 0 : _f.unload();
      this.previewRenderer = null;
      const extracted = app && layout.listIndentPx !== null ? preview.extractedMarkdown : void 0;
      for (let index = layout.from; index <= layout.to; ) {
        const line = preview.doc.line(index);
        const normal = currentRows.get(previous.mapPos(line.from, 1));
        const matches = (row) => {
          const last = index + row.lines - 1;
          return last <= preview.doc.lines && preview.doc.sliceString(line.from, preview.doc.line(last).to) === row.text;
        };
        const template = normal && matches(normal) ? normal : (_g = byText.get(line.text)) == null ? void 0 : _g.find(matches);
        const parsed = !template && layout.listIndentPx !== null ? parseLine2(line.text, tabSize) : null;
        const listKey = parsed && previewListKey(parsed);
        const list = listKey ? lists.get(listKey) : void 0;
        const sourceRow = template != null ? template : list == null ? void 0 : list.row;
        const extractedEnd = extracted == null ? void 0 : extracted.get(index);
        const columns = app && extractedEnd === void 0 && !template && isColumnsOpening2(line.text) ? readColumnsAt2(preview.doc, index) : null;
        const markdownEnd = extractedEnd != null ? extractedEnd : extracted && !columns && !sourceRow && line.text.trim() ? (_i = (_h = columnTargetAt2(preview.doc, index, tabSize)) == null ? void 0 : _h.lines.endLine) != null ? _i : index : void 0;
        const targetPane = ((_j = preview.column) == null ? void 0 : _j.from) === line.from ? preview.column.index : void 0;
        const end = (_m = (_k = columns == null ? void 0 : columns.endLine) != null ? _k : markdownEnd) != null ? _m : index + ((_l = template == null ? void 0 : template.lines) != null ? _l : 1) - 1;
        const to = preview.doc.line(end).to;
        const element = columns && app ? this.columnPreview(app, owner, columns.columns, targetPane) : app && markdownEnd !== void 0 ? this.markdownPreview(app, owner, preview.doc.sliceString(line.from, to)) : paintRow(sourceRow, line.text, owner);
        if (list && parsed && layout.listIndentPx !== null && markdownEnd === void 0) {
          updatePreviewList(element, list.parsed, parsed, layout.listIndentPx);
        }
        if (preview.group && isLineNumberInRanges2(index, preview.group.ranges)) {
          element.classList.add(PREVIEW_HIGHLIGHT_CLASS, LIFTED_ROW_CLASS);
        }
        if (preview.changed.some((range) => range.from <= to && range.to > line.from)) {
          if (!columns) element.classList.add(PREVIEW_HIGHLIGHT_CLASS);
          if (!highlightRun) {
            highlightRun = [];
            highlightRuns.push(highlightRun);
          }
          highlightRun.push(element);
        } else {
          highlightRun = null;
        }
        if (sourceRow && markdownEnd === void 0 && (element.textContent || sourceRow.lines > 1)) {
          const key = previewRowKey(sourceRow, this.view.state.doc);
          if (!nextRows.has(key)) nextRows.set(key, element);
        }
        const original = line.text.trim() ? previous.mapPos(line.from, 1, import_state8.MapMode.TrackAfter) : null;
        if (original !== null) {
          const source = baseDoc.lineAt(original);
          if (source.from === original) {
            targetRows.push({
              line: source.number,
              node: element,
              grid: isColumnsOpening2(source.text) ? element.querySelector(".d-columns-grid") : null
            });
          }
        } else if (!columns && line.text.trim()) {
          insertedRows.push(element);
        }
        fragment.append(element);
        index = end + 1;
      }
      flow.replaceChildren(fragment);
      columnPreviewRows.set(this.view, { doc: baseDoc, rows: targetRows, insertedRows });
      this.painted = {
        preview,
        rows: nextRows,
        from: layout.from,
        to: layout.to,
        flowWidth: layout.flowWidth,
        listIndentPx: layout.listIndentPx,
        scrollTop: layout.scrollTop
      };
      this.animateRows(nextRows, layout.previousTops, highlightRuns);
    }
    columnPreview(app2, owner, columns, targetPane) {
      const root = owner.createElement("div");
      root.classList.add("d-columns-pending", "cm-preview-code-block", "cm-embed-block", "markdown-rendered", "cm-lang-" + COLUMNS_LANGUAGE2);
      root.contentEditable = "false";
      const block = owner.createElement("div");
      block.className = "block-language-" + COLUMNS_LANGUAGE2;
      root.append(block);
      const { panes, bodies } = createColumnGrid(block, columns);
      for (const [index, pane] of panes.entries()) {
        pane.classList.toggle("is-drop-target", index === targetPane);
        this.renderMarkdown(app2, columns[index].markdown, bodies[index]);
      }
      return root;
    }
    markdownPreview(app2, owner, markdown) {
      const element = owner.createElement("div");
      element.className = "d-live-preview-markdown markdown-rendered";
      this.renderMarkdown(app2, markdown, element);
      return element;
    }
    renderMarkdown(app2, markdown, body) {
      var _a, _b;
      if (!this.previewRenderer) {
        this.previewRenderer = new import_obsidian4.Component();
        this.previewRenderer.load();
      }
      const file = (_a = this.view.state.field(import_obsidian4.editorInfoField, false)) == null ? void 0 : _a.file;
      void import_obsidian4.MarkdownRenderer.render(app2, markdown, body, (_b = file == null ? void 0 : file.path) != null ? _b : "", this.previewRenderer);
    }
    animateRows(rows, previous, highlightRuns) {
      if (!previous.size) return;
      const offsets = /* @__PURE__ */ new Map();
      for (const [key, node] of rows) {
        const top = previous.get(key);
        if (top === void 0 || node.classList.contains(LIFTED_ROW_CLASS)) continue;
        offsets.set(node, top - node.getBoundingClientRect().top);
      }
      for (const run of highlightRuns) {
        const anchor = run.find((row) => offsets.has(row));
        if (!anchor) continue;
        const offset = offsets.get(anchor);
        for (const row of run) offsets.set(row, offset);
      }
      for (const [node, offset] of offsets) {
        if (Math.abs(offset) < 1 || typeof node.animate !== "function") continue;
        node.animate(
          [{ transform: "translateY(" + offset + "px)" }, { transform: "translateY(0)" }],
          { duration: 150, easing: "cubic-bezier(0.2, 0.75, 0.3, 1)" }
        );
      }
    }
  }
);

// src/plugin/settings.ts
var import_obsidian5 = require("obsidian");

// src/shared/constants.ts
var DEFAULT_HANDLE_SIZE_PX = 20;
var MIN_HANDLE_SIZE_PX = 10;
var MAX_HANDLE_SIZE_PX = 40;
var HANDLE_CORE_SIZE_RATIO = 0.5;
var GRIP_DOTS_CORE_SIZE_RATIO = 0.8;

// src/plugin/settings-types.ts
var NUMERIC_SETTING_RANGES = {
  handleSize: { min: MIN_HANDLE_SIZE_PX, max: MAX_HANDLE_SIZE_PX, step: 2 },
  handleHorizontalOffsetPx: { min: -80, max: 80, step: 1 },
  mobileDragLongPressMs: { min: 50, max: 800, step: 10 },
  autoScrollEdgeZonePx: { min: 20, max: 200, step: 4 },
  autoScrollMaxSpeedPx: { min: 4, max: 60, step: 2 }
};
var DEFAULT_SETTINGS = {
  handleColorMode: "theme",
  handleColor: "#8a8a8a",
  handleVisibility: "hover",
  handleIcon: "grip-dots",
  customHandleIcon: "grip-vertical",
  handleSize: DEFAULT_HANDLE_SIZE_PX,
  indicatorColorMode: "theme",
  indicatorColor: "#7a7a7a",
  enableMultiLineSelection: true,
  mobileDragLongPressMs: 200,
  autoScrollEdgeZonePx: 60,
  autoScrollMaxSpeedPx: 12,
  disableMobileDragModeAfterDrop: true,
  enableMobileTextLongPressDrag: true,
  mobileDragModeToggleEnabled: true,
  enableBlockSelectionHighlight: true,
  selectionVisualStyle: "subtle",
  handleHorizontalOffsetPx: 0,
  handleGutterPosition: "left",
  customBlockStyles: [],
  blockMenuOrders: {
    root: [...DEFAULT_BLOCK_MENU_ORDERS.root],
    heading: [...DEFAULT_BLOCK_MENU_ORDERS.heading],
    list: [...DEFAULT_BLOCK_MENU_ORDERS.list],
    callout: [...DEFAULT_BLOCK_MENU_ORDERS.callout],
    custom: []
  }
};

// src/plugin/settings.ts
function setMenuItemIcon(row, icon) {
  let iconSlot = row.querySelector(":scope > .setting-item-icon");
  if (!iconSlot) {
    iconSlot = row.ownerDocument.win.createDiv();
    iconSlot.className = "setting-item-icon";
    row.insertBefore(iconSlot, row.firstChild);
  }
  (0, import_obsidian5.setIcon)(iconSlot, icon);
}
function renderMenuPageIcons(container, pages) {
  if (!container.isConnected) return;
  const rows = Array.from(container.querySelectorAll(".setting-item.mod-navigable"));
  if (rows.length === 0) return;
  for (const page of pages) {
    const row = rows.find((item) => {
      var _a;
      return ((_a = item.querySelector(".setting-item-name")) == null ? void 0 : _a.textContent) === page.name;
    });
    if (!row) throw new Error(`Dragger: settings page "${page.name}" is missing`);
    setMenuItemIcon(row, page.icon);
  }
}
function menuRow(option, editStyle) {
  const { style } = option;
  return {
    name: option.label,
    icon: option.icon,
    ...style ? { action: () => editStyle(style) } : {}
  };
}
var IconSuggestModal = class extends import_obsidian5.FuzzySuggestModal {
  constructor(app, onChoose) {
    super(app);
    this.onChoose = onChoose;
    this.setPlaceholder(t().customHandleIconSearch);
  }
  getItems() {
    return Array.from(new Set((0, import_obsidian5.getIconIds)().map((id) => id.startsWith("lucide-") ? id.slice(7) : id))).sort();
  }
  getItemText(item) {
    return item;
  }
  renderSuggestion(match, el) {
    el.addClass("d-handle-icon-suggestion");
    (0, import_obsidian5.setIcon)(el.createSpan(), match.item);
    super.renderSuggestion(match, el.createSpan());
  }
  onChooseItem(item) {
    this.onChoose(item);
  }
};
var CustomBlockStyleModal = class extends import_obsidian5.Modal {
  constructor(app, style, isNew, onSave) {
    var _a;
    super(app);
    this.style = { ...style, linePrefix: (_a = style.linePrefix) != null ? _a : "" };
    this.isNew = isNew;
    this.onSave = onSave;
  }
  onOpen() {
    var _a;
    const i = t();
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl("h2", { text: this.isNew ? i.customStyleModalTitleNew : i.customStyleModalTitleEdit });
    new import_obsidian5.Setting(contentEl).setName(i.customStyleLabel).setDesc(i.customStyleLabelDesc).addText(
      (text) => text.setValue(this.style.label).onChange((val) => {
        this.style.label = val;
      })
    );
    let iconInput = null;
    const iconSetting = new import_obsidian5.Setting(contentEl).setName(i.customStyleIcon).setDesc(i.customStyleIconDesc);
    iconSetting.addExtraButton((btn) => {
      btn.setIcon(this.style.icon).setTooltip("Choose icon").onClick(() => {
        new IconSuggestModal(this.app, (chosenIcon) => {
          this.style.icon = chosenIcon;
          btn.setIcon(chosenIcon);
          iconInput == null ? void 0 : iconInput.setValue(chosenIcon);
        }).open();
      });
    });
    iconSetting.addText((text) => {
      iconInput = text;
      text.setValue(this.style.icon).onChange((val) => {
        this.style.icon = val.trim();
      });
    });
    new import_obsidian5.Setting(contentEl).setName(i.customStyleTemplate).setDesc(i.customStyleTemplateDesc).addTextArea(
      (text) => text.setValue(this.style.template).onChange((val) => {
        this.style.template = val;
      })
    );
    const variables = Object.entries((_a = this.style.variables) != null ? _a : {}).map(([name, value]) => ({ name, value }));
    const variableHeading = new import_obsidian5.Setting(contentEl).setName(i.customStyleVariables).setHeading();
    const variableList = contentEl.createDiv();
    const renderVariables = () => {
      variableList.empty();
      for (const variable of variables) {
        new import_obsidian5.Setting(variableList).addText(
          (text) => text.setPlaceholder(i.customStyleVariableName).setValue(variable.name).onChange((value) => {
            variable.name = value;
          })
        ).addText(
          (text) => text.setPlaceholder(i.customStyleVariableValue).setValue(variable.value).onChange((value) => {
            variable.value = value;
          })
        ).addExtraButton(
          (button) => button.setIcon("trash-2").setTooltip(i.customStyleRemoveVariable).onClick(() => {
            variables.splice(variables.indexOf(variable), 1);
            renderVariables();
          })
        );
      }
    };
    variableHeading.addExtraButton(
      (button) => button.setIcon("plus").setTooltip(i.customStyleAddVariable).onClick(() => {
        variables.push({ name: "", value: "" });
        renderVariables();
      })
    );
    renderVariables();
    new import_obsidian5.Setting(contentEl).setName(i.customStyleLinePrefix).setDesc(i.customStyleLinePrefixDesc).addText(
      (text) => {
        var _a2;
        return text.setPlaceholder('(Optional, e.g. "> " for callouts)').setValue((_a2 = this.style.linePrefix) != null ? _a2 : "").onChange((val) => {
          this.style.linePrefix = val.length > 0 ? val : void 0;
        });
      }
    );
    new import_obsidian5.Setting(contentEl).addButton(
      (btn) => btn.setButtonText(i.customStyleSave).setCta().onClick(() => {
        const label = this.style.label.trim();
        if (!label) return;
        if (!this.style.template.includes("${content}")) {
          new import_obsidian5.Notice(i.customStyleTemplateRequired);
          return;
        }
        const names = variables.map((variable) => variable.name.trim());
        if (names.some((name) => !/^[a-zA-Z0-9_-]+$/.test(name) || name === "content") || new Set(names).size !== names.length) {
          new import_obsidian5.Notice(i.customStyleInvalidVariables);
          return;
        }
        if (variables.length > 0) {
          this.style.variables = Object.fromEntries(
            variables.map((variable, index) => [names[index], variable.value])
          );
        } else {
          delete this.style.variables;
        }
        this.style.label = label;
        this.onSave(this.style);
        this.close();
      })
    ).addButton(
      (btn) => btn.setButtonText(i.customStyleCancel).onClick(() => {
        this.close();
      })
    );
  }
  onClose() {
    this.contentEl.empty();
  }
};
var DragNDropSettingTab = class extends import_obsidian5.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  update() {
    super.update();
    renderMenuPageIcons(this.containerEl, [{ name: t().headingBlockMenu, icon: "menu" }]);
  }
  getSettingDefinitions() {
    const i = t();
    const numeric = (key, range, name, desc) => ({
      name,
      desc,
      control: {
        type: "slider",
        key,
        min: range.min,
        max: range.max,
        step: range.step
      }
    });
    const mobileOnly = () => import_obsidian5.Platform.isMobile && this.plugin.settings.enableMobileTextLongPressDrag;
    const menuList = (listId, items) => ({
      type: "list",
      items,
      onReorder: (oldIndex, newIndex) => {
        const order = this.plugin.settings.blockMenuOrders[listId];
        const moved = order[oldIndex];
        if (!moved || !Number.isInteger(oldIndex) || !Number.isInteger(newIndex) || newIndex < 0 || newIndex >= order.length) {
          throw new Error("Dragger: invalid menu reorder indices");
        }
        order.splice(oldIndex, 1);
        order.splice(newIndex, 0, moved);
        this.saveAndRefresh();
      }
    });
    const entries = getBlockMenuEntries(this.plugin.settings);
    const groupIcons = entries.flatMap(
      (entry) => "options" in entry ? [{ name: entry.label, icon: entry.icon }] : []
    );
    const groupLists = /* @__PURE__ */ new Map();
    const editStyle = (style) => {
      new CustomBlockStyleModal(this.app, style, false, (updated) => {
        const styles = this.plugin.settings.customBlockStyles;
        const index = styles.findIndex((candidate) => candidate.id === updated.id);
        if (index < 0) throw new Error("Dragger: custom style is missing");
        styles[index] = updated;
        this.saveAndRefresh();
      }).open();
    };
    for (const entry of entries) {
      if ("options" in entry) {
        const rows = entry.options.map((option) => menuRow(option, editStyle));
        groupLists.set(entry.id, menuList(entry.id, rows));
      }
    }
    const customList = groupLists.get("custom");
    customList.onDelete = (index) => {
      const settings = this.plugin.settings;
      const id = settings.blockMenuOrders.custom[index];
      const styleIndex = settings.customBlockStyles.findIndex((style) => style.id === id);
      if (styleIndex < 0) throw new Error("Dragger: custom style is missing");
      settings.blockMenuOrders.custom.splice(index, 1);
      settings.customBlockStyles.splice(styleIndex, 1);
      this.saveAndRefresh();
    };
    customList.addItem = {
      name: i.customBlockStylesAdd,
      action: () => {
        new CustomBlockStyleModal(
          this.app,
          { id: crypto.randomUUID(), label: "", icon: "box", category: "custom", template: "${content}" },
          true,
          (created) => {
            this.plugin.settings.customBlockStyles.push(created);
            this.plugin.settings.blockMenuOrders.custom.push(created.id);
            this.saveAndRefresh();
          }
        ).open();
      }
    };
    const menuRows = entries.map(
      (entry) => "options" in entry ? { type: "page", name: entry.label, items: [groupLists.get(entry.id)] } : menuRow(entry, editStyle)
    );
    const handleHookIndex = entries.findIndex((entry) => "target" in entry);
    if (handleHookIndex < 0) throw new Error("Dragger: block menu has no conversion items");
    const handleHook = menuRows[handleHookIndex];
    handleHook.render = (setting, group) => {
      setMenuItemIcon(setting.settingEl, entries[handleHookIndex].icon);
      group.listEl.win.queueMicrotask(() => {
        if (!group.listEl.isConnected) return;
        renderMenuPageIcons(group.listEl, groupIcons);
        const sourceHandle = group.listEl.querySelector(".mod-drag-handle");
        if (!sourceHandle) throw new Error("Dragger: native menu reorder handle is missing");
        for (const row of Array.from(group.listEl.querySelectorAll(":scope > .setting-item"))) {
          if (row.querySelector(".mod-drag-handle")) continue;
          const control = row.querySelector(".setting-item-control");
          if (!control) throw new Error("Dragger: native menu row control is missing");
          const handle = sourceHandle.cloneNode(true);
          handle.addEventListener("click", (event) => event.stopPropagation());
          control.appendChild(handle);
        }
      });
    };
    return [
      {
        type: "page",
        name: i.headingAppearance,
        items: [
          {
            name: i.handleIcon,
            desc: i.handleIconDesc,
            control: {
              type: "dropdown",
              key: "handleIcon",
              options: {
                "grip-dots": i.iconGripDots,
                dot: i.iconDot,
                "grip-lines": i.iconGripLines,
                square: i.iconSquare,
                custom: i.optionCustom
              }
            }
          },
          {
            name: i.customHandleIcon,
            desc: this.plugin.settings.customHandleIcon,
            visible: () => this.plugin.settings.handleIcon === "custom",
            action: () => {
              new IconSuggestModal(this.app, (iconId) => {
                void this.setControlValue("customHandleIcon", iconId).then(() => this.update()).catch((error) => {
                  console.error("Dragger: failed to save custom handle icon", error);
                });
              }).open();
            }
          },
          {
            name: i.handleColor,
            desc: i.handleColorDesc,
            control: {
              type: "dropdown",
              key: "handleColorMode",
              options: { theme: i.optionTheme, custom: i.optionCustom }
            }
          },
          {
            name: i.handleColor,
            desc: i.handleColorDesc,
            visible: () => this.plugin.settings.handleColorMode === "custom",
            control: { type: "color", key: "handleColor" }
          },
          numeric("handleSize", NUMERIC_SETTING_RANGES.handleSize, i.handleSize, i.handleSizeDesc),
          {
            name: i.handleVisibility,
            desc: i.handleVisibilityDesc,
            control: {
              type: "dropdown",
              key: "handleVisibility",
              options: { hover: i.optionHover, always: i.optionAlways, hidden: i.optionHidden }
            }
          },
          {
            name: i.handleGutterPosition,
            desc: i.handleGutterPositionDesc,
            control: {
              type: "dropdown",
              key: "handleGutterPosition",
              options: { left: i.optionLeft, right: i.optionRight }
            }
          },
          numeric(
            "handleHorizontalOffsetPx",
            NUMERIC_SETTING_RANGES.handleHorizontalOffsetPx,
            i.handleOffset,
            i.handleOffsetDesc
          ),
          {
            name: i.selectionVisualStyle,
            desc: i.selectionVisualStyleDesc,
            control: {
              type: "dropdown",
              key: "selectionVisualStyle",
              options: {
                outline: i.optionBlockSelectionVisualOutline,
                subtle: i.optionBlockSelectionVisualSubtle,
                filled: i.optionBlockSelectionVisualFilled
              }
            }
          },
          {
            name: i.enableBlockSelectionHighlight,
            desc: i.enableBlockSelectionHighlightDesc,
            control: { type: "toggle", key: "enableBlockSelectionHighlight" }
          },
          {
            name: i.indicatorColor,
            desc: i.indicatorColorDesc,
            control: {
              type: "dropdown",
              key: "indicatorColorMode",
              options: { theme: i.optionTheme, custom: i.optionCustom }
            }
          },
          {
            name: i.indicatorColor,
            desc: i.indicatorColorDesc,
            visible: () => this.plugin.settings.indicatorColorMode === "custom",
            control: { type: "color", key: "indicatorColor" }
          }
        ]
      },
      {
        type: "page",
        name: i.headingBehavior,
        items: [
          {
            name: i.multiLineSelection,
            desc: i.multiLineSelectionDesc,
            control: { type: "toggle", key: "enableMultiLineSelection" }
          },
          numeric(
            "mobileDragLongPressMs",
            NUMERIC_SETTING_RANGES.mobileDragLongPressMs,
            i.mobileDragLongPressMs,
            i.mobileDragLongPressMsDesc
          ),
          numeric(
            "autoScrollEdgeZonePx",
            NUMERIC_SETTING_RANGES.autoScrollEdgeZonePx,
            i.autoScrollEdgeZonePx,
            i.autoScrollEdgeZonePxDesc
          ),
          numeric(
            "autoScrollMaxSpeedPx",
            NUMERIC_SETTING_RANGES.autoScrollMaxSpeedPx,
            i.autoScrollMaxSpeedPx,
            i.autoScrollMaxSpeedPxDesc
          ),
          {
            name: i.mobileTextLongPressDrag,
            desc: i.mobileTextLongPressDragDesc,
            control: {
              type: "toggle",
              key: "enableMobileTextLongPressDrag",
              disabled: () => !import_obsidian5.Platform.isMobile
            }
          },
          {
            name: i.disableMobileDragModeAfterDrop,
            desc: i.disableMobileDragModeAfterDropDesc,
            visible: mobileOnly,
            control: { type: "toggle", key: "disableMobileDragModeAfterDrop" }
          },
          {
            name: i.optionMobileDragModeToggleViewAction,
            visible: mobileOnly,
            control: { type: "toggle", key: "mobileDragModeToggleEnabled" }
          }
        ]
      },
      { type: "page", name: i.headingBlockMenu, items: [menuList("root", menuRows)] }
    ];
  }
  saveAndRefresh() {
    void this.plugin.saveSettings().then(() => this.update()).catch((error) => {
      console.error("Dragger: failed to save settings", error);
    });
  }
  getControlValue(key) {
    return this.plugin.settings[key];
  }
  async setControlValue(key, value) {
    this.plugin.settings[key] = value;
    await this.plugin.saveSettings();
  }
};

// src/plugin/settings-presentation.ts
var import_obsidian6 = require("obsidian");
function settingsPresentation(settings, state) {
  const visibility = settings.handleVisibility;
  const offset = settings.handleGutterPosition === "right" ? -settings.handleHorizontalOffsetPx : settings.handleHorizontalOffsetPx;
  const handleColor = settings.handleColorMode === "theme" ? "var(--interactive-accent)" : settings.handleColor;
  const size = settings.handleSize;
  let customIcon = "";
  if (settings.handleIcon === "custom") {
    const icon = (0, import_obsidian6.getIcon)(settings.customHandleIcon);
    if (!icon) throw new Error(`Dragger: custom handle icon "${settings.customHandleIcon}" is not registered`);
    icon.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    customIcon = `url("data:image/svg+xml,${encodeURIComponent(icon.outerHTML)}")`;
  }
  return {
    classes: {
      "d-handles-always": visibility === "always",
      "d-handles-hidden": visibility === "hidden",
      "d-mobile-handles-hidden": state.isMobile && !settings.enableMobileTextLongPressDrag,
      "d-mobile-drag-mode-enabled": state.mobileDragModeEnabled
    },
    attributes: {
      [DRAG_SOURCE_STYLE_ATTR]: settings.selectionVisualStyle,
      [DRAG_SOURCE_HIGHLIGHT_ATTR]: settings.enableBlockSelectionHighlight ? "on" : "off",
      [HANDLE_ICON_ATTR]: settings.handleIcon
    },
    cssProps: {
      "--d-handle-horizontal-offset-px": `${offset}px`,
      "--d-handle-color": handleColor,
      "--d-handle-color-hover": handleColor,
      // Theme mode: leave the variable unset so the drop indicator falls
      // back to the same accent-derived color as the source highlight
      // edge (--d-drag-source-border) in the stylesheet.
      "--d-drop-indicator-color": settings.indicatorColorMode === "custom" ? settings.indicatorColor : "",
      "--d-handle-size": `${size}px`,
      "--d-handle-core-size": `${Math.round(size * HANDLE_CORE_SIZE_RATIO)}px`,
      "--d-grip-dots-core-size": `${Math.round(size * GRIP_DOTS_CORE_SIZE_RATIO)}px`,
      "--d-custom-handle-icon": customIcon
    }
  };
}
var SettingsPresenter = class {
  constructor() {
    this.documents = /* @__PURE__ */ new Set();
    this.presentation = null;
  }
  /** Presents the settings in a document hosting a Dragger editor. Cheap to repeat. */
  presentIn(doc) {
    if (this.documents.has(doc)) return;
    this.forgetClosedDocuments();
    this.documents.add(doc);
    if (this.presentation !== null) show(doc.body, this.presentation);
  }
  update(presentation) {
    this.presentation = presentation;
    this.forgetClosedDocuments();
    for (const doc of this.documents) show(doc.body, presentation);
  }
  /** Removes the presentation from every document, and presents nothing until the next update. */
  clear() {
    const presentation = this.presentation;
    if (presentation !== null) {
      for (const doc of this.documents) {
        const body = doc.body;
        for (const name of Object.keys(presentation.classes)) body.classList.remove(name);
        for (const name of Object.keys(presentation.attributes)) body.removeAttribute(name);
        for (const name of Object.keys(presentation.cssProps)) body.style.removeProperty(name);
      }
    }
    this.documents.clear();
    this.presentation = null;
  }
  // A closed pop-out window, or a card that stopped editing.
  forgetClosedDocuments() {
    for (const doc of this.documents) {
      if (doc.defaultView === null) this.documents.delete(doc);
    }
  }
};
function show(body, presentation) {
  for (const [name, on] of Object.entries(presentation.classes)) body.classList.toggle(name, on);
  for (const [name, value] of Object.entries(presentation.attributes)) body.setAttribute(name, value);
  for (const [name, value] of Object.entries(presentation.cssProps)) {
    if (value === "") body.style.removeProperty(name);
    else body.style.setProperty(name, value);
  }
}

// src/plugin/settings-migrations.ts
var SCHEMA_VERSION_KEY = "schemaVersion";
var CURRENT_SCHEMA_VERSION = 14;
var MIGRATIONS = [
  // v0 -> v1: consolidate legacy field shapes from versions before the
  // migration system existed.
  (data) => {
    const next = { ...data };
    if ("alwaysShowHandles" in next && !("handleVisibility" in next)) {
      next.handleVisibility = next.alwaysShowHandles ? "always" : "hover";
    }
    delete next.alwaysShowHandles;
    if (next.selectionVisualStyle === "none") {
      next.selectionVisualStyle = "outline";
      if (!("enableBlockSelectionHighlight" in next)) {
        next.enableBlockSelectionHighlight = false;
      }
    }
    delete next.requireMobileDragMode;
    return next;
  },
  // v1 -> v2: retune auto-scroll defaults. Existing installs persisted a
  // complete data.json on load, so legacy default values need an explicit
  // migration; custom values are left untouched.
  (data) => {
    const next = { ...data };
    if (next.autoScrollEdgeZonePx === 88) {
      next.autoScrollEdgeZonePx = DEFAULT_SETTINGS.autoScrollEdgeZonePx;
    }
    if (next.autoScrollMaxSpeedPx === 22) {
      next.autoScrollMaxSpeedPx = DEFAULT_SETTINGS.autoScrollMaxSpeedPx;
    }
    return next;
  },
  // v2 -> v3: reduce accidental desktop multi-select entry during normal
  // handle drag. Existing installs persisted the old default value, so only
  // migrate that value and preserve custom timings.
  (data) => {
    const next = { ...data };
    if (next.mouseRangeSelectLongPressMs === 260) {
      next.mouseRangeSelectLongPressMs = 500;
    }
    return next;
  },
  // v3 -> v4: remove the old cross-file drag toggle and its implementation.
  (data) => {
    const next = { ...data };
    delete next.enableCrossFileDrag;
    return next;
  },
  // v4 -> v5: drop unused multiLineSelectionLongPressMs. Multi-select timing
  // is mouseRangeSelectLongPressMs; mobile drag arm is mobileDragLongPressMs.
  (data) => {
    const next = { ...data };
    delete next.multiLineSelectionLongPressMs;
    return next;
  },
  // v5 -> v6: replace the legacy 500 ms multi-select default. Preserve custom values.
  (data) => {
    const next = { ...data };
    if (next.mouseRangeSelectLongPressMs === 500) {
      next.mouseRangeSelectLongPressMs = 300;
    }
    return next;
  },
  // v6 -> v7: the single-value mobile drag mode toggle location collapsed to
  // a boolean. A persisted array is kept (any 'view-action' entry means on);
  // the legacy key is dropped in favour of mobileDragModeToggleEnabled. If
  // the legacy key is absent the default applies.
  (data) => {
    const next = { ...data };
    if ("mobileDragModeToggleLocations" in next) {
      const raw = next.mobileDragModeToggleLocations;
      next.mobileDragModeToggleEnabled = Array.isArray(raw) ? raw.includes("view-action") : Boolean(raw);
      delete next.mobileDragModeToggleLocations;
    }
    return next;
  },
  // v7 -> v8: add customBlockStyles if missing.
  (data) => {
    const next = { ...data };
    if (!("customBlockStyles" in next) || !Array.isArray(next.customBlockStyles)) {
      next.customBlockStyles = [...DEFAULT_SETTINGS.customBlockStyles];
    }
    return next;
  },
  // v8 -> v9: Callouts are built-in menu entries. Remove only unchanged
  // seeded styles; keep user edits and user-created Callout templates.
  (data) => {
    const next = { ...data };
    const legacyCallouts = [
      { type: "note", label: "Note", icon: "pencil" },
      { type: "tip", label: "Tip", icon: "lightbulb" },
      { type: "warning", label: "Warning", icon: "alert-triangle" }
    ].map(({ type, label, icon }) => ({
      id: `callout-${type}`,
      label,
      icon,
      category: "callout",
      template: `> [!${type}]
\${content}`,
      linePrefix: "> "
    }));
    if (Array.isArray(next.customBlockStyles)) {
      next.customBlockStyles = next.customBlockStyles.filter(
        (style) => !isRecord(style) || !legacyCallouts.some(
          (legacy) => Object.keys(style).length === Object.keys(legacy).length && Object.entries(legacy).every(([key, value]) => style[key] === value)
        )
      );
    }
    return next;
  },
  // v9 -> v10: persist the root menu order without changing custom styles.
  (data) => ({ ...data, blockMenuOrder: [...DEFAULT_BLOCK_MENU_ORDERS.root] }),
  // v10 -> v11: only block types can be reordered. Actions stay fixed.
  (data) => ({
    ...data,
    blockMenuOrder: Array.isArray(data.blockMenuOrder) ? data.blockMenuOrder.filter(
      (id) => id !== "separator" && id !== "copy" && id !== "cut" && id !== "delete"
    ) : data.blockMenuOrder
  }),
  // v11 -> v12: one order map for root and child lists; custom styles are
  // identified by their persisted IDs instead of their array positions.
  (data) => {
    const next = { ...data };
    if (!("customBlockStyles" in next)) next.customBlockStyles = [];
    const orders = structuredClone(DEFAULT_SETTINGS.blockMenuOrders);
    if ("blockMenuOrder" in next) orders.root = next.blockMenuOrder;
    orders.custom = customStyleIds(next.customBlockStyles);
    next.blockMenuOrders = orders;
    delete next.blockMenuOrder;
    return next;
  },
  // v12 -> v13: runtime collapse alignment replaces the old default offset.
  // Preserve an explicitly customized offset while migrating the old default.
  (data) => {
    const next = { ...data };
    if (next.handleHorizontalOffsetPx === -8) {
      next.handleHorizontalOffsetPx = DEFAULT_SETTINGS.handleHorizontalOffsetPx;
    }
    return next;
  },
  // v13 -> v14: remove the retired long-press selection delay.
  (data) => {
    const next = { ...data };
    delete next.mouseRangeSelectLongPressMs;
    return next;
  }
];
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function customStyleIds(styles) {
  if (!Array.isArray(styles)) throw new Error("Dragger: custom block styles must be an array");
  const ids = styles.map((style) => {
    if (!isRecord(style) || typeof style.id !== "string" || !style.id) {
      throw new Error("Dragger: custom block styles must have non-empty IDs");
    }
    return style.id;
  });
  if (new Set(ids).size !== ids.length) throw new Error("Dragger: custom block style IDs must be unique");
  return ids;
}
function clampNumericSettings(settings) {
  for (const key of Object.keys(NUMERIC_SETTING_RANGES)) {
    const { min, max } = NUMERIC_SETTING_RANGES[key];
    const raw = settings[key];
    settings[key] = Number.isFinite(raw) ? Math.round(Math.min(max, Math.max(min, raw))) : DEFAULT_SETTINGS[key];
  }
}
function migrateSettings(saved) {
  const raw = isRecord(saved) ? { ...saved } : {};
  const storedVersion = raw[SCHEMA_VERSION_KEY];
  const fromVersion = typeof storedVersion === "number" ? storedVersion : 0;
  let data = raw;
  for (let v = fromVersion; v < CURRENT_SCHEMA_VERSION; v++) {
    data = MIGRATIONS[v](data);
  }
  const merged = {
    ...DEFAULT_SETTINGS,
    customBlockStyles: [...DEFAULT_SETTINGS.customBlockStyles],
    blockMenuOrders: structuredClone(DEFAULT_SETTINGS.blockMenuOrders),
    ...data,
    [SCHEMA_VERSION_KEY]: CURRENT_SCHEMA_VERSION
  };
  const expectedOrders = { ...DEFAULT_BLOCK_MENU_ORDERS, custom: customStyleIds(merged.customBlockStyles) };
  const orders = merged.blockMenuOrders;
  if (!isRecord(orders) || Object.keys(orders).length !== Object.keys(expectedOrders).length) {
    throw new Error("Dragger: menu orders must contain exactly the configured lists");
  }
  for (const [listId, expected] of Object.entries(expectedOrders)) {
    const order = orders[listId];
    const expectedIds = new Set(expected);
    if (!Array.isArray(order) || order.length !== expected.length || new Set(order).size !== expected.length || order.some((id) => typeof id !== "string" || !expectedIds.has(id))) {
      throw new Error(`Dragger: ${listId} menu order must contain each item exactly once`);
    }
  }
  clampNumericSettings(merged);
  return merged;
}

// src/plugin/mobile-toolbar-commands.ts
var import_obsidian7 = require("obsidian");
function registerMobileToolbarCommands(plugin) {
  plugin.addCommand({
    id: "open-current-block-type-menu",
    name: "Change current block type",
    icon: "replace",
    mobileOnly: true,
    checkCallback: (checking) => {
      var _a, _b;
      if (!import_obsidian7.Platform.isMobile) return false;
      const markdownView = (_a = plugin.app.workspace.getMostRecentLeaf()) == null ? void 0 : _a.view;
      if ((markdownView == null ? void 0 : markdownView.getViewType()) !== "markdown") return false;
      const view = (_b = markdownView.editor) == null ? void 0 : _b.cm;
      if (!view) return false;
      if (!checking) {
        openBlockTypeMenu(view, null, plugin.settings);
      }
      return true;
    }
  });
  plugin.addCommand({
    id: "toggle-mobile-drag-mode",
    name: "Toggle mobile drag mode",
    icon: "hand",
    mobileOnly: true,
    checkCallback: (checking) => {
      if (!import_obsidian7.Platform.isMobile) return false;
      if (!checking) {
        plugin.toggleMobileDragMode();
      }
      return true;
    }
  });
}

// src/plugin/main.ts
var DragNDropPlugin = class extends import_obsidian8.Plugin {
  constructor() {
    super(...arguments);
    // The editor extension hands it each document that hosts an editor.
    this.settingsPresenter = new SettingsPresenter();
    this.editorExtensions = [];
    this.mobileDragModeActionByView = /* @__PURE__ */ new WeakMap();
    this.mobileDragModeActionEls = /* @__PURE__ */ new Set();
    this.mobileDragModeEnabled = false;
    // Suppress native caret/text selection while mobile drag mode is on.
    // Scroll/pan is NOT locked for the whole mode — only during active gesture
    // (see mobile gesture lock class driven by state_changed).
    this.onSelectStartWhileDragMode = (event) => {
      if (!this.mobileDragModeEnabled) return;
      event.preventDefault();
    };
    this.onSelectionChangeWhileDragMode = () => {
      if (!this.mobileDragModeEnabled) return;
      this.clearNativeSelection();
    };
  }
  async onload() {
    await this.loadSettings();
    this.editorExtensions[0] = dragHandleExtension(this);
    this.registerEditorExtension(this.editorExtensions);
    registerColumns(this);
    this.appliedGutterPosition = this.settings.handleGutterPosition;
    registerMobileToolbarCommands(this);
    this.app.workspace.onLayoutReady(() => this.registerMobileDragModeActions());
    this.registerEvent(this.app.workspace.on("layout-change", () => this.registerMobileDragModeActions()));
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.registerMobileDragModeActions()));
    this.registerEvent(this.app.workspace.on("file-open", () => this.registerMobileDragModeActions()));
    this.addSettingTab(new DragNDropSettingTab(this.app, this));
  }
  onunload() {
    this.setMobileDragModeEnabled(false);
    this.settingsPresenter.clear();
    for (const actionEl of this.mobileDragModeActionEls) {
      actionEl.remove();
    }
    this.mobileDragModeActionEls.clear();
  }
  async loadSettings() {
    this.settings = migrateSettings(await this.loadData());
    await this.saveData(this.settings);
    this.applySettings();
  }
  async saveSettings() {
    this.applySettings();
    await this.saveData(this.settings);
  }
  applySettings() {
    if (!this.settings.enableMobileTextLongPressDrag) {
      this.mobileDragModeEnabled = false;
    }
    this.settingsPresenter.update(
      settingsPresentation(this.settings, {
        isMobile: import_obsidian8.Platform.isMobile,
        mobileDragModeEnabled: this.mobileDragModeEnabled
      })
    );
    if (this.appliedGutterPosition !== void 0 && this.appliedGutterPosition !== this.settings.handleGutterPosition) {
      this.editorExtensions[0] = dragHandleExtension(this);
      this.app.workspace.updateOptions();
      this.appliedGutterPosition = this.settings.handleGutterPosition;
    }
    this.syncMobileDragModeActionVisibility();
  }
  // Called when a drop commits. Drives mobile-mode auto-disable.
  notifyDragDrop() {
    if (!import_obsidian8.Platform.isMobile) return;
    if (this.settings.disableMobileDragModeAfterDrop === false) return;
    this.setMobileDragModeEnabled(false);
  }
  isMobileDragModeEnabled() {
    return this.mobileDragModeEnabled;
  }
  isMobilePlatform() {
    return import_obsidian8.Platform.isMobile;
  }
  toggleMobileDragMode() {
    if (!this.settings.enableMobileTextLongPressDrag) {
      this.setMobileDragModeEnabled(false);
      return false;
    }
    this.setMobileDragModeEnabled(!this.mobileDragModeEnabled);
    return this.mobileDragModeEnabled;
  }
  setMobileDragModeEnabled(enabled) {
    if (this.mobileDragModeEnabled === enabled) return;
    this.mobileDragModeEnabled = enabled;
    if (enabled) {
      this.dismissActiveMobileInput();
      this.installMobileSelectionLock();
    } else {
      this.removeMobileSelectionLock();
    }
    this.applySettings();
    this.syncMobileDragModeActionIcons();
  }
  installMobileSelectionLock() {
    if (!import_obsidian8.Platform.isMobile) return;
    activeDocument.addEventListener("selectstart", this.onSelectStartWhileDragMode, true);
    activeDocument.addEventListener("selectionchange", this.onSelectionChangeWhileDragMode, true);
    this.clearNativeSelection();
  }
  removeMobileSelectionLock() {
    activeDocument.removeEventListener("selectstart", this.onSelectStartWhileDragMode, true);
    activeDocument.removeEventListener("selectionchange", this.onSelectionChangeWhileDragMode, true);
  }
  clearNativeSelection() {
    var _a, _b, _c;
    try {
      const selection = (_c = (_a = activeWindow.getSelection) == null ? void 0 : _a.call(activeWindow)) != null ? _c : (_b = window.getSelection) == null ? void 0 : _b.call(window);
      if (selection && selection.rangeCount > 0) selection.removeAllRanges();
    } catch (e) {
    }
  }
  dismissActiveMobileInput() {
    if (!import_obsidian8.Platform.isMobile) return;
    const win = activeWindow;
    const active = activeDocument.activeElement;
    if (!(active instanceof win.HTMLElement)) return;
    const shouldBlur = active.instanceOf(win.HTMLInputElement) || active.instanceOf(win.HTMLTextAreaElement) || active.isContentEditable || !!active.closest(".cm-content");
    if (!shouldBlur) return;
    active.blur();
    this.clearNativeSelection();
  }
  registerMobileDragModeActions() {
    if (!import_obsidian8.Platform.isMobile) return;
    if (!this.isMobileDragModeToggleEnabled()) {
      this.removeMobileDragModeActions();
      return;
    }
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = leaf.view;
      if (!(view instanceof import_obsidian8.MarkdownView)) continue;
      const existingActionEl = this.mobileDragModeActionByView.get(view);
      if (existingActionEl == null ? void 0 : existingActionEl.isConnected) continue;
      if (existingActionEl) {
        this.mobileDragModeActionEls.delete(existingActionEl);
      }
      const actionEl = view.addAction(
        this.getMobileDragModeActionIcon(),
        this.getMobileDragModeActionTitle(),
        (event) => {
          event.preventDefault();
          event.stopPropagation();
          this.toggleMobileDragMode();
        }
      );
      this.mobileDragModeActionByView.set(view, actionEl);
      this.mobileDragModeActionEls.add(actionEl);
      this.syncMobileDragModeActionEl(actionEl);
    }
  }
  syncMobileDragModeActionVisibility() {
    if (!import_obsidian8.Platform.isMobile) return;
    if (!this.isMobileDragModeToggleEnabled()) {
      this.removeMobileDragModeActions();
      return;
    }
    this.registerMobileDragModeActions();
  }
  removeMobileDragModeActions() {
    for (const actionEl of Array.from(this.mobileDragModeActionEls)) {
      actionEl.remove();
    }
    this.mobileDragModeActionEls.clear();
    this.mobileDragModeActionByView = /* @__PURE__ */ new WeakMap();
  }
  syncMobileDragModeActionIcons() {
    for (const actionEl of Array.from(this.mobileDragModeActionEls)) {
      if (!actionEl.isConnected) {
        this.mobileDragModeActionEls.delete(actionEl);
        continue;
      }
      this.syncMobileDragModeActionEl(actionEl);
    }
  }
  syncMobileDragModeActionEl(actionEl) {
    const title = this.getMobileDragModeActionTitle();
    (0, import_obsidian8.setIcon)(actionEl, this.getMobileDragModeActionIcon());
    actionEl.setAttribute("aria-label", title);
    actionEl.setAttribute("aria-pressed", String(this.mobileDragModeEnabled));
    actionEl.setAttribute("title", title);
  }
  getMobileDragModeActionIcon() {
    return this.mobileDragModeEnabled ? "check" : "hand";
  }
  getMobileDragModeActionTitle() {
    return this.mobileDragModeEnabled ? "Drag mode enabled" : "Drag mode disabled";
  }
  isMobileDragModeToggleEnabled() {
    return this.settings.enableMobileTextLongPressDrag && this.settings.mobileDragModeToggleEnabled;
  }
};

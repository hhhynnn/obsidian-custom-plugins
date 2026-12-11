import { Prec, type Extension } from "@codemirror/state";
import { EditorView, ViewPlugin, type ViewUpdate } from "@codemirror/view";
import { setIcon } from "obsidian";
import {
  catalog, choiceLabel, maximumTableSize, searchCatalog, standardLanguages, tableChoice,
  validLanguage, validSize, type Choice, type Group, type Item, type Result
} from "./catalog";
import { acceptsSlash, anchorAt, triggerAtCursor, type Anchor, type Trigger } from "./edit";

export interface MenuHost {
  readonly recent: Choice[];
  apply(anchor: Anchor, choice: Choice): Promise<void>;
}

type MenuButton = { button: HTMLButtonElement; choose: () => void; expandable?: boolean };
type InputMethod = "pointer" | "keyboard" | null;

const submenuCloseDelay = 250;

export function createMenuExtension(host: MenuHost): Extension {
  const plugin = ViewPlugin.define(view => new SlashMenu(view, host));
  return [
    plugin,
    Prec.highest(EditorView.domEventHandlers({
      keydown: (event, view) => view.plugin(plugin)?.handleKey(event) || false,
      compositionend: (_event, view) => { view.plugin(plugin)?.finishComposition(); }
    }))
  ];
}

class SlashMenu {
  private trigger: Trigger | null = null;
  private pendingComposition: number | undefined;
  private readonly win: Window;
  private readonly doc: Document;
  private readonly popup: HTMLDivElement;
  private readonly main: HTMLDivElement;
  private readonly secondary: HTMLDivElement;
  private mainButtons: MenuButton[] = [];
  private subButtons: MenuButton[] = [];
  private mainIndex = -1;
  private firstMainIndex = 0;
  private subIndex = -1;
  private inputMethod: InputMethod = null;
  private group: Group | null = null;
  private groupRow: HTMLButtonElement | null = null;
  private submenuOffset = 0;
  private submenuCloseTimer: number | undefined;
  private columns = 4;
  private rows = 3;
  private refreshGrid?: () => void;
  private destroyed = false;

  constructor(private view: EditorView, private host: MenuHost) {
    this.doc = view.dom.ownerDocument;
    this.win = this.doc.defaultView || window;
    this.popup = this.doc.createElement("div");
    this.popup.className = "slash-insert-popup";
    this.popup.setAttribute("role", "dialog");
    this.popup.setAttribute("aria-label", "斜杠插入菜单");
    this.main = this.popup.createDiv({ cls: "slash-insert-pane slash-insert-main" });
    this.secondary = this.popup.createDiv({ cls: "slash-insert-pane slash-insert-secondary" });
    this.secondary.hidden = true;
    this.popup.addEventListener("pointerdown", event => {
      if ((event.target as HTMLElement | null)?.closest("button")) event.preventDefault();
    });
    this.popup.addEventListener("pointermove", this.movePointer);
    this.popup.addEventListener("pointerleave", this.leavePane);
    this.secondary.addEventListener("pointerleave", this.leavePane);
    this.secondary.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") this.cancelSubmenuClose();
    });
    this.popup.addEventListener("keydown", event => {
      const typing = (event.target as HTMLElement | null)?.closest("input");
      if (typing && event.key !== "Escape" && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      if (typing && typing.type === "number" && event.key !== "Escape") return;
      if (this.handleKey(event)) event.preventDefault();
    });
  }

  update(update: ViewUpdate): void {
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
      if (!this.trigger && candidate && update.docChanged && this.view.hasFocus &&
        !update.transactions.some(transaction => transaction.isUserEvent("input.slash-insert"))) {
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

  finishComposition(): void {
    const pending = this.pendingComposition;
    this.pendingComposition = undefined;
    if (pending === undefined) return;
    this.win.requestAnimationFrame(() => {
      if (this.destroyed || this.trigger || !this.view.hasFocus) return;
      const current = triggerAtCursor(this.view.state);
      if (current?.from === pending) this.open(current);
    });
  }

  destroy(): void {
    this.destroyed = true;
    this.close();
  }

  private open(trigger: Trigger): void {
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

  private close(): void {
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

  private outside = (event: Event): void => {
    const target = event.target as Node | null;
    if (target && !this.popup.contains(target) && !this.view.dom.contains(target)) this.close();
  };

  private onScroll = (event: Event): void => {
    const target = event.target as Node;
    if (!this.popup.contains(target) || (this.groupRow && this.main.contains(target))) this.position();
  };

  private movePointer = (event: PointerEvent): void => {
    if (event.pointerType !== "mouse" || !this.trigger) return;
    this.setInputMethod("pointer");
    const target = event.target as Element | null;
    const button = target?.closest("button");
    if (this.secondary.contains(target)) {
      this.cancelSubmenuClose();
      this.subIndex = this.subButtons.findIndex(entry => entry.button === button);
      return;
    }
    const index = this.mainButtons.findIndex(entry => entry.button === button);
    const row = this.mainButtons[index];
    if (row) this.mainIndex = index;
    if (row?.expandable && !this.isEditingSubmenu()) {
      row.choose();
      return;
    }
    this.scheduleSubmenuClose();
  };

  private leavePane = (event: PointerEvent): void => {
    if (event.pointerType === "mouse") this.scheduleSubmenuClose();
  };

  private isEditingSubmenu(): boolean {
    const focused = this.doc.activeElement;
    return this.secondary.contains(focused) && focused?.tagName === "INPUT";
  }

  private scheduleSubmenuClose(): void {
    if (!this.group || this.inputMethod !== "pointer" || this.submenuCloseTimer !== undefined || this.isEditingSubmenu()) return;
    this.submenuCloseTimer = this.win.setTimeout(() => {
      this.submenuCloseTimer = undefined;
      if (!this.isEditingSubmenu()) this.back(false);
    }, submenuCloseDelay);
  }

  private cancelSubmenuClose(): void {
    if (this.submenuCloseTimer === undefined) return;
    this.win.clearTimeout(this.submenuCloseTimer);
    this.submenuCloseTimer = undefined;
  }

  private position = (): void => {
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
        // Keep the main pane under the pointer when either side can fit the submenu.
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

  private positionSubmenu(viewportTop: number, viewportBottom: number): void {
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
      write: offset => {
        if (offset !== null && this.groupRow === row) this.setSubmenuOffset(offset);
      }
    });
  }

  private setSubmenuOffset(offset: number): void {
    this.submenuOffset = offset;
    this.secondary.style.setProperty("--slash-submenu-offset", offset + "px");
    this.secondary.style.visibility = "";
  }

  private makeButton(parent: HTMLElement, className: string, choose: () => void): MenuButton {
    const button = parent.createEl("button", { cls: className, attr: { type: "button" } });
    button.addEventListener("click", choose);
    return { button, choose };
  }

  private icon(container: HTMLElement, name: string, tone: string): void {
    const icon = container.createSpan({ cls: ["slash-insert-icon", "slash-insert-" + tone], attr: { "aria-hidden": "true" } });
    setIcon(icon, name);
  }

  private row(parent: HTMLElement, entry: Pick<Item, "label" | "detail" | "icon" | "tone">,
    choose: () => void, expandable = false): MenuButton {
    const row = this.makeButton(parent, "slash-insert-row", choose);
    row.expandable = expandable;
    const button = row.button;
    this.icon(button, entry.icon, entry.tone);
    const text = button.createSpan({ cls: "slash-insert-text" });
    text.createSpan({ text: entry.label, cls: "slash-insert-label" });
    text.createSpan({ text: entry.detail, cls: "slash-insert-description" });
    if (expandable) button.createSpan({ text: "›", cls: "slash-insert-chevron", attr: { "aria-hidden": "true" } });
    return row;
  }

  private renderMain(): void {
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

  private resultRow(container: HTMLElement, result: Result): MenuButton {
    const { group, item, choice } = result;
    const entry = choice && !item
      ? { ...group, label: choiceLabel(choice), detail: group.label }
      : item ? { ...item, detail: group.label + " · " + item.detail } : group;
    const row = this.row(container, entry, () => {
      const index = this.mainButtons.indexOf(row);
      if (index >= 0) this.mainIndex = index;
      if (choice) this.apply(choice);
      else this.openGroup(group, row.button);
    }, !choice);
    row.button.dataset.group = group.id;
    if (item) row.button.dataset.item = item.id;
    return row;
  }

  private footer(container: HTMLElement, keys: [string, string][]): void {
    const footer = container.createDiv({ cls: "slash-insert-footer" });
    for (const [key, text] of keys) {
      const group = footer.createSpan();
      group.createEl("kbd", { text: key });
      group.createSpan({ text });
    }
  }

  private openGroup(group: Group, row: HTMLButtonElement): void {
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
    setIcon(back.button, "arrow-left");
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

  private renderOptions(group: Group): void {
    const content = this.secondary.createDiv({ cls: "slash-insert-scroll slash-insert-options" });
    if (group.id === "callout") content.classList.add("slash-insert-callouts");
    this.subIndex = -1;
    this.subButtons = group.id === "code"
      ? standardLanguages.map(([language, label]) => this.row(content, {
          label, detail: language ? "语言标记 " + language : "三反引号", icon: "code", tone: "blue"
        }, () => this.apply({ kind: "code", language })))
      : (group.items || []).map(entry => {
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
      form.addEventListener("submit", event => {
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

  private renderTable(): void {
    this.subButtons = [];
    const last = this.host.recent.find((choice): choice is Extract<Choice, { kind: "table" }> => choice.kind === "table");
    this.columns = last?.columns ?? 4;
    this.rows = last?.rows ?? 3;
    const body = this.secondary.createDiv({ cls: "slash-insert-scroll slash-insert-table" });
    const caption = body.createDiv({ cls: "slash-insert-table-caption" });
    caption.createSpan({ text: "第 1 行为表头" });
    const current = caption.createEl("output", { cls: "slash-insert-dimension" });
    const grid = body.createDiv({ cls: "slash-insert-grid", attr: { role: "group", "aria-label": "表格行列网格" } });
    const cells: { button: HTMLButtonElement; column: number; row: number }[] = [];
    for (let row = 1; row <= 8; row++) {
      for (let column = 1; column <= 8; column++) {
        const cell = this.makeButton(grid, "slash-insert-cell", () => this.apply({ kind: "table", columns: column, rows: row }));
        cell.button.setAttribute("aria-label", column + " 列 × " + row + " 行");
        cell.button.addEventListener("pointerenter", event => {
          if (event.pointerType !== "touch") this.setSize(column, row);
        });
        cells.push({ button: cell.button, column, row });
      }
    }
    const form = body.createEl("form", { cls: "slash-insert-table-form" });
    const countInput = (label: string) => {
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
      const columns = columnInput.valueAsNumber;
      const rows = rowInput.valueAsNumber;
      return validSize(columns) && validSize(rows) ? { kind: "table" as const, columns, rows } : null;
    };
    form.addEventListener("input", () => {
      const size = readSize();
      if (size) this.setSize(size.columns, size.rows);
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const size = readSize();
      if (size) this.apply(size);
    });
    this.refreshGrid();
    this.footer(this.secondary, [["↑↓←→", "定尺寸"], ["↵", "插入"], ["Esc", "返回"]]);
  }

  private setSize(columns: number, rows: number): void {
    this.columns = Math.max(1, Math.min(maximumTableSize, columns));
    this.rows = Math.max(1, Math.min(maximumTableSize, rows));
    this.refreshGrid?.();
  }

  private back(focus = true): void {
    this.cancelSubmenuClose();
    this.group = null;
    this.groupRow = null;
    this.setSubmenuOffset(0);
    this.secondary.hidden = true;
    this.secondary.empty();
    this.subButtons = [];
    this.refreshGrid = undefined;
    this.popup.classList.remove("has-secondary");
    this.paintSelection();
    if (focus && this.trigger) this.view.focus();
    this.position();
  }

  private apply(choice: Choice): void {
    if (!this.trigger) return;
    const anchor = anchorAt(this.view, this.trigger);
    this.close();
    this.view.focus();
    if (anchor) void this.host.apply(anchor, choice);
  }

  private setInputMethod(method: InputMethod): void {
    if (this.inputMethod === method) return;
    this.inputMethod = method;
    this.popup.classList.toggle("is-pointer", method === "pointer");
    if (method === "keyboard") this.cancelSubmenuClose();
    this.paintSelection();
  }

  private paintSelection(scroll = false): void {
    const selected = this.inputMethod === "keyboard"
      ? (this.group ? this.subButtons[this.subIndex] : this.mainButtons[this.mainIndex])?.button
      : undefined;
    for (const button of this.popup.querySelectorAll(".is-selected")) {
      if (button !== selected) button.classList.remove("is-selected");
    }
    selected?.classList.add("is-selected");
    if (scroll) selected?.scrollIntoView({ block: "nearest" });
  }

  handleKey(event: KeyboardEvent): boolean {
    if (!this.trigger || event.isComposing || this.view.composing || event.metaKey || event.ctrlKey || event.altKey) return false;
    const { key } = event;
    if (key === "Escape") {
      if (this.group) {
        this.setInputMethod("keyboard");
        this.back();
      }
      else {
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
      const directions: Record<string, [number, number]> = {
        ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]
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
}

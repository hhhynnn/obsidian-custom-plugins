import { getFrontMatterInfo, Notice, Plugin, type TFile } from "obsidian";
import { choiceLabel, cursorMark, getItem, parseChoice, type Choice, type FileMode } from "./catalog";
import { codeMarkdown, insertFootnote, insertProperties, insertTemplate, removeTrigger, sameEditor, tableMarkdown, type Anchor } from "./edit";
import { chooseFile, chooseSubpath, createSequenceDiagram, matchesFamily } from "./files";
import { createMenuExtension, type MenuHost } from "./menu";

export default class SlashInsertPlugin extends Plugin implements MenuHost {
  recent: Choice[] = [];
  private writeQueue: Promise<void> = Promise.resolve();
  private stopped = false;

  async onload(): Promise<void> {
    const data = await this.loadData() as { recent?: unknown } | null;
    if (Array.isArray(data?.recent)) {
      this.recent = data.recent.map(parseChoice).filter((choice): choice is Choice => choice !== null).slice(0, 4);
    }
    this.registerEditorExtension(createMenuExtension(this));
  }

  onunload(): void {
    this.stopped = true;
  }

  async apply(anchor: Anchor, choice: Choice): Promise<void> {
    const stillCurrent = () => !this.stopped && sameEditor(anchor) && this.app.workspace.getActiveFile() === anchor.file;
    const insert = (markdown: string, block: boolean) => stillCurrent() && insertTemplate(anchor, markdown, block);
    if (!stillCurrent()) return;

    try {
      switch (choice.kind) {
        case "table": {
          const { plugins } = this.app as typeof this.app & {
            plugins?: { getPlugin?: (id: string) => Plugin | null };
          };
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

      const item = getItem(choice.id);
      if (!item) return;
      const { action } = item;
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
            new Notice("已创建 " + diagram.path + "。笔记已变化，可通过「嵌入已有时序图」插入。", 7000);
          }
          return;
        }
        case "file": {
          const saved = choice.path ? this.app.vault.getFileByPath(choice.path) : null;
          const remembered = saved && matchesFamily(saved, action.family) ? saved : null;
          const file = remembered || await chooseFile(this.app, action.family);
          if (!file || !stillCurrent()) return;
          const subpath = remembered && choice.subpath !== undefined
            ? choice.subpath
            : await chooseSubpath(this.app, file, action.mode);
          if (subpath === null || !stillCurrent()) return;
          const link = this.fileLink(file, anchor.file.path, subpath, action.mode);
          const embed = action.mode.startsWith("embed") || action.mode === "pdf-page";
          if (insert(link, embed)) this.record({ ...choice, path: file.path, subpath });
        }
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      new Notice("插入「" + choiceLabel(choice) + "」失败。 " + reason, 6500);
    }
  }

  private fileLink(file: TFile, sourcePath: string, subpath: string, mode: FileMode): string {
    const link = this.app.fileManager.generateMarkdownLink(file, sourcePath, subpath);
    if (mode === "pdf-page") return "!" + link.replace(/(page=)1\b/, "$1" + cursorMark + "1" + cursorMark);
    return mode.startsWith("embed") ? "!" + link : link;
  }

  private addProperties(anchor: Anchor): boolean {
    const frontmatter = getFrontMatterInfo(anchor.doc.toString());
    const commands = (this.app as typeof this.app & {
      commands?: { commands?: Record<string, unknown>; executeCommandById: (id: string) => boolean };
    }).commands;
    const command = "markdown:add-metadata-property";
    if (commands?.commands?.[command] && removeTrigger(anchor)) {
      commands.executeCommandById(command);
      return true;
    }
    return insertProperties(anchor, frontmatter.exists, frontmatter.from);
  }

  private record(choice: Choice): void {
    const key = JSON.stringify(choice);
    this.recent = [choice, ...this.recent.filter(item => JSON.stringify(item) !== key)].slice(0, 4);
    const snapshot = this.recent;
    this.writeQueue = this.writeQueue.then(() => this.saveData({ recent: snapshot })).catch(() => {
      new Notice("无法保存斜杠菜单的最近使用记录。");
    });
  }
}

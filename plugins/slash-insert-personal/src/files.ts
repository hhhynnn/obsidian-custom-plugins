import { type App, FuzzySuggestModal, Notice, TFolder, type TFile, type Vault } from "obsidian";
import { type FileFamily, type FileMode } from "./catalog";
import sequenceSvg from "./sequence.drawio.svg";

const fileTypes: Record<Exclude<FileFamily, "attachment" | "diagram">, string[]> = {
  note: ["md"],
  image: ["png", "jpg", "jpeg", "gif", "bmp", "svg", "webp", "avif"],
  media: ["mp3", "wav", "m4a", "ogg", "oga", "flac", "mp4", "webm", "mkv", "mov", "ogv"],
  pdf: ["pdf"],
  canvas: ["canvas", "base"]
};

export function matchesFamily(file: TFile, family: FileFamily): boolean {
  if (family === "attachment") return file.extension.toLowerCase() !== "md";
  if (family === "diagram") return /\.drawio(?:\.(?:svg|png))?$/i.test(file.name);
  return fileTypes[family].includes(file.extension.toLowerCase());
}

class Picker<T> extends FuzzySuggestModal<T> {
  constructor(app: App, private values: T[], private describe: (value: T) => string,
    private finish: (value: T | null) => void) {
    super(app);
  }

  getItems(): T[] {
    return this.values;
  }

  getItemText(value: T): string {
    return this.describe(value);
  }

  onChooseItem(value: T): void {
    this.finish(value);
  }

  onClose(): void {
    super.onClose();
    queueMicrotask(() => this.finish(null));
  }
}

function choose<T>(app: App, values: T[], describe: (value: T) => string, label: string): Promise<T | null> {
  return new Promise(resolve => {
    const picker = new Picker(app, values, describe, resolve);
    picker.setPlaceholder(label);
    picker.open();
  });
}

export async function chooseFile(app: App, family: FileFamily): Promise<TFile | null> {
  const files = app.vault.getFiles().filter(file => matchesFamily(file, family));
  if (!files.length) {
    new Notice(family === "diagram" ? "仓库中没有符合条件的 draw.io 文件。" : "仓库中没有符合条件的文件。");
    return null;
  }
  return choose(app, files, file => file.path, "搜索仓库文件");
}

export async function chooseSubpath(app: App, file: TFile, mode: FileMode): Promise<string | null> {
  if (mode === "pdf-page") return "#page=1";
  if (mode === "embed" || mode === "link") return "";
  const cache = app.metadataCache.getFileCache(file);
  const heading = mode === "heading" || mode === "embed-heading";
  const candidates = heading
    ? (cache?.headings || []).map(value => "#" + value.heading)
    : Object.keys(cache?.blocks || {}).map(id => "#^" + id);
  if (!candidates.length) {
    new Notice(heading ? "这篇笔记里没有可链接的标题。" : "这篇笔记里没有带块 ID 的内容。");
    return null;
  }
  return choose(app, [...new Set(candidates)], value => value, heading ? "选择标题" : "选择块 ID");
}

export async function createSequenceDiagram(vault: Vault, note: TFile, stillCurrent: () => boolean): Promise<TFile | null> {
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
  if (!(folder instanceof TFolder)) throw new Error("同名文件占用了 drawio 目录。");

  const title = Array.from(note.basename.replace(/[\x00-\x1f\\/:*?"<>|#^[\]%]/g, "-").replace(/^\.+/, "").trim())
    .slice(0, 48).join("");
  const stem = directory + "/" + (title || "笔记") + "-时序图";
  for (let index = 1; stillCurrent(); index++) {
    const path = stem + (index === 1 ? "" : "-" + index) + ".drawio.svg";
    if (await vault.adapter.exists(path)) continue;
    if (!stillCurrent()) return null;
    try {
      return await vault.create(path, sequenceSvg);
    } catch (error) {
      // A second window can reserve the same filename between the check and create.
      if (!(await vault.adapter.exists(path))) throw error;
    }
  }
  return null;
}

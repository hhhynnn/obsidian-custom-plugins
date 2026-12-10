const { Notice, Plugin, requireApiVersion } = require("obsidian");
const { execFile } = require("node:child_process");
const { randomUUID } = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const { promisify } = require("node:util");
const { Script } = require("node:vm");

const run = promisify(execFile);
const assets = ["manifest.json", "main.js", "styles.css"];
const packages = {
  "realclaudian-personal": "claudian-view",
  "gantt-calendar-personal": "gantt-calendar-view",
};
const updateRef = "refs/remotes/origin/main";
const gitOptions = {
  encoding: "buffer",
  maxBuffer: 16 * 1024 * 1024,
  timeout: 30000,
  env: {
    ...process.env,
    GIT_TERMINAL_PROMPT: "0",
    GIT_SSH_COMMAND: "/usr/bin/ssh -o BatchMode=yes -o ConnectTimeout=8 -o StrictHostKeyChecking=yes",
  },
};

async function git(checkout, ...args) {
  const { stdout } = await run("/usr/bin/git", ["-C", checkout, ...args], gitOptions);
  return stdout;
}

async function replaceFile(target, content) {
  const temporary = path.join(path.dirname(target), `.plugin-update-${randomUUID()}.tmp`);
  try {
    await fs.writeFile(temporary, content, { flag: "wx" });
    await fs.rename(temporary, target);
  } finally {
    await fs.rm(temporary, { force: true });
  }
}

async function readChanges(checkout, base, revision, directory) {
  const changes = [];
  for (const id of Object.keys(packages)) {
    const source = `plugins/${id}`;
    const files = await Promise.all(assets.map(async name => {
      const target = path.join(directory, id, name);
      const [before, after] = await Promise.all([
        fs.readFile(target),
        git(checkout, "show", `${revision}:${source}/${name}`),
      ]);
      return { id, name, target, before, after };
    }));
    const manifest = JSON.parse(files[0].after.toString());
    if (manifest.id !== id || !/^\d+\.\d+\.\d+$/.test(manifest.version) ||
        !manifest.minAppVersion || !requireApiVersion(manifest.minAppVersion)) {
      throw new Error(`${id} 的插件标识、版本或最低 Obsidian 版本无法使用`);
    }
    new Script(files[1].after.toString(), { filename: `${id}/main.js` });
    for (const file of files) {
      if (file.before.equals(file.after)) continue;
      const previous = await git(checkout, "show", `${base}:${source}/${file.name}`);
      if (!file.before.equals(previous)) {
        throw new Error(`${id}/${file.name} 有尚未发布的本地改动。请先将改动合并到仓库。`);
      }
      changes.push(file);
    }
  }
  return changes;
}

module.exports = class PersonalPluginUpdates extends Plugin {
  onload() {
    this.addCommand({
      id: "update-from-github",
      name: "从个人 GitHub 更新插件",
      callback: () => void this.updateFromGitHub(),
    });
  }

  async updateFromGitHub() {
    if (this.updating) return;
    this.updating = true;
    const notice = new Notice("正在检查个人 GitHub 插件更新…", 0);
    try {
      const updated = await this.applyUpdate();
      new Notice(updated ? `已更新 ${updated} 个个人插件` : "个人插件已是最新版本");
    } catch (error) {
      new Notice(`个人插件更新失败\n${error.message}`, 6500);
    } finally {
      notice.hide();
      this.updating = false;
    }
  }

  async applyUpdate() {
    const settings = await this.loadData();
    const { checkoutPath, remote, appliedRevision, obsidianCli } = settings || {};
    if (!checkoutPath || !remote || !obsidianCli || !/^[0-9a-f]{40}$/.test(appliedRevision || "")) {
      throw new Error("个人插件更新配置不完整");
    }
    const origin = (await git(checkoutPath, "remote", "get-url", "origin")).toString().trim();
    if (origin !== remote) throw new Error("本地 Git 仓库的更新源与配置不一致");
    await git(checkoutPath, "fetch", "--no-tags", "origin", `refs/heads/main:${updateRef}`);
    const revision = (await git(checkoutPath, "rev-parse", updateRef)).toString().trim();
    if (revision === appliedRevision) return 0;

    const pluginDir = path.join(this.app.vault.adapter.getBasePath(), this.app.vault.configDir, "plugins");
    const changes = await readChanges(checkoutPath, appliedRevision, revision, pluginDir);
    const written = [];
    const changedIds = [...new Set(changes.map(file => file.id))];
    const openViews = new Set(changedIds.filter(id => this.app.workspace.getLeavesOfType(packages[id]).length > 0));
    try {
      for (const file of changes) {
        await replaceFile(file.target, file.after);
        written.push(file);
      }
      await this.reloadPackages(changedIds, openViews, obsidianCli);
      await this.saveData({ ...settings, appliedRevision: revision });
      return changedIds.length;
    } catch (error) {
      const recovery = await Promise.allSettled(written.map(file => replaceFile(file.target, file.before)));
      if (recovery.some(result => result.status === "rejected")) {
        throw new Error(`${error.message}\n部分插件文件恢复失败`, { cause: error });
      }
      if (written.length) await this.reloadPackages(changedIds, openViews, obsidianCli);
      throw error;
    }
  }

  async reloadPackages(ids, openViews, obsidianCli) {
    for (const id of ids) {
      if (!this.app.plugins.enabledPlugins.has(id)) continue;
      const { stdout } = await run(
        obsidianCli,
        [`vault=${this.app.vault.getName()}`, "plugin:reload", `id=${id}`],
        { timeout: 30000 },
      );
      const plugin = this.app.plugins.getPlugin(id);
      if (!stdout.includes("Reloaded:") || !plugin) throw new Error(`${id} 无法重新加载`);
      if (!openViews.has(id) || this.app.workspace.getLeavesOfType(packages[id]).length) continue;
      if (id === "gantt-calendar-personal") await plugin.activateView();
      else await plugin.views.activateView();
    }
  }
};

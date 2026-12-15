# Obsidian 个人插件

这个仓库提供 Obsidian 插件的可安装构建。基于上游修改的插件附有上游 MIT 许可证。

| 个人版目录 | 基于上游版本 |
| --- | --- |
| [Claudian](plugins/realclaudian-personal) | [YishenTu/claudian 2.3.54](https://github.com/YishenTu/claudian/releases/tag/2.3.54) |
| [Dream Table](plugins/dream-table-personal) | [desdrianton/obsidian_my_dream_table 1.0.3](https://github.com/desdrianton/obsidian_my_dream_table/releases/tag/1.0.3) |
| [Dragger](plugins/dragger-personal) | [Ariestar/obsidian-dragger 2.1.1](https://github.com/Ariestar/obsidian-dragger/releases/tag/2.1.1) |
| [Slash Insert](plugins/slash-insert-personal) | 本仓库开发 |

[Gantt Calendar（个人版）](plugins/gantt-calendar-personal) 已停止维护，历史安装包仍可查看。后续开发在独立项目 Wunderland Calendar 进行。[Obsidian 社区上架授权进度](https://github.com/sustcsugar/obsidian-gantt-calendar/issues/47)

## 首次安装

在仓库页面选择 **Code → Download ZIP**，或者通过 HTTPS 克隆。

```sh
git clone https://github.com/hhhynnn/obsidian-custom-plugins.git
```

把 `plugins/` 下需要的插件目录复制到 Obsidian 库的 `.obsidian/plugins/`。重新启动 Obsidian，在 **设置 → 第三方插件** 中停用对应的上游版本，再启用上表中的插件。

## 更新

**手动更新**。下载最新版，用新版的 `manifest.json`、`main.js` 和 `styles.css` 替换已安装个人版的对应文件，然后重新启动 Obsidian。插件设置保存在各自的本地配置中。

**macOS 命令面板更新**适用于 Claudian。安装 Claudian 后，启用 [Obsidian CLI](https://help.obsidian.md/cli) 并完成以下设置。

1. 将 `updater/` 的两个文件复制到库中的 `.obsidian/plugins/personal-plugin-updates/`。
2. 在同一目录创建 `data.json`。用 Git 检出目录的绝对路径替换 `checkoutPath`，用在该目录运行 `git rev-parse HEAD` 的完整输出替换 `appliedRevision`。`obsidianCli` 填写 `command -v obsidian` 返回的路径。

   ```json
   {
     "checkoutPath": "/absolute/path/obsidian-custom-plugins",
     "remote": "https://github.com/hhhynnn/obsidian-custom-plugins.git",
     "appliedRevision": "替换为当前已安装文件对应的完整 Git 提交哈希",
     "obsidianCli": "/usr/local/bin/obsidian"
   }
   ```

3. 在 **设置 → 第三方插件** 中启用 **个人插件更新**。日后在命令面板运行 **从个人 GitHub 更新插件**，即可通过 HTTPS 从 `main` 获取更新并重新加载改动过的插件。

## 发布自己的改动

1. 更新 `plugins/` 下对应目录里的 `manifest.json`、`main.js` 和 `styles.css`。
2. 检查 `manifest.json` 的 `id` 与目录名一致。
3. 将改动提交并推送至 `main`，再在 Obsidian 运行更新命令。

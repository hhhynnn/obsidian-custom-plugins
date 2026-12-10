# Obsidian 个人插件

这个私有仓库存放 Claudian 和 Gantt Calendar 的本地修改版。每个目录包含 Obsidian 加载所需的构建文件和上游 MIT 许可证。

| 个人版目录 | 基于上游版本 |
| --- | --- |
| [Claudian](plugins/realclaudian-personal) | [YishenTu/claudian 2.3.54](https://github.com/YishenTu/claudian/releases/tag/2.3.54) |
| [Gantt Calendar](plugins/gantt-calendar-personal) | [sustcsugar/obsidian-gantt-calendar 1.6.2](https://github.com/sustcsugar/obsidian-gantt-calendar/releases/tag/1.6.2) |

Gantt Calendar 的创建和编辑弹窗使用 Command + Enter 提交，普通 Enter 可以在描述框中换行。保存时换行会转为空格，以符合单行 Markdown 任务格式。

## 安装更新

在 Obsidian 命令面板运行 **从个人 GitHub 更新插件**。更新器通过本机 SSH 从此仓库的 `main` 分支获取插件文件，再重新加载发生变化的已启用插件。

## 发布自己的改动

1. 更新 `plugins/` 下对应目录里的 `manifest.json`、`main.js` 和 `styles.css`。
2. 检查 `manifest.json` 的 `id` 与目录名一致。合并 Gantt Calendar 的上游代码时，将插件管理器和设置页面中的插件 ID 引用设为 `gantt-calendar-personal`。
3. 将改动提交并推送至 `main`，再在 Obsidian 运行更新命令。

个人插件设置存放在 Obsidian 本地。更新器的本机配置记录 Git 检出路径、SSH 远程地址、Obsidian CLI 路径和目前安装的 Git 提交。

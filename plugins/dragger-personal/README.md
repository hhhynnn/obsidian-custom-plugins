# Dragger（个人版）

基于 Ariestar 的 Dragger 2.1.1 和 md-dragger 2.2.1。个人版的插件 ID 为 `dragger-personal`。[Dragger 上游版本](https://github.com/Ariestar/obsidian-dragger/releases/tag/2.1.1) · [拖拽引擎上游版本](https://github.com/Ariestar/md-dragger/tree/v2.2.1) · [MIT 许可证](LICENSE)

在 Obsidian 编辑笔记时，从块左侧的手柄开始拖动。拖动经过不同落点时，编辑区域实时显示放下后的块顺序、列表缩进和有序列表编号。松手写入笔记，按 Esc 取消。鼠标或触控笔适用这个预览。触屏按住手柄至拖拽就绪后，移动手指即可拖动当前块。

预览沿用正文宽度和换行设置，保留笔记标题与属性的显示。落点切换时，受影响的块以短位移动画过渡，动画跟随系统的「减少动态效果」设置。

桌面端按住六点手柄，无论停留多久，移动 4 像素即可开始拖拽。先选中多行文字再拖选区内的手柄，整组会一起移动。也可以先点一下选区内的手柄切换为整组高亮，再拖动。拖动选区外的手柄时，移动该手柄对应的块。进入块拖拽时恢复实时预览里的 Markdown 渲染，表格和代码块按完整块移动。

连续选区会整段高亮，组内原有的空行和空白会一起移动。排序时以移动方向上的组边缘确定落点。上下排序和列表缩进由正文实时预览，分栏时用竖线标出分隔位置。

## 并排分栏

在桌面端实时预览中，把块横向拖到目标块上，鼠标到达正文中线后开始显示分栏预览。出现竖向分隔线后松手，即可创建并排分栏。把一个标题拖到另一个标题右侧时，两边各自带上标题及其正文，范围到下一个同级或更高层标题之前。

- 把内容拖入已有栏内部，预览会描出目标栏。松手后内容追加到该栏末尾。
- 拖到布局右边缘或正文中线及其右侧的分隔线可以新增一栏。竖向落点线标出新栏的位置，最多六栏。

- 单击栏内正文或空白处即可在原栏使用实时预览。两种状态共用文字边距、列表缩进和标题到列表的间距。光标移到 Markdown 标记内时可展开编辑。点击另一栏可继续编辑，离开分栏区域会自动保存。macOS 按 `Cmd+Enter` 可立即保存，其他平台用 `Ctrl+Enter`。`Esc` 取消当前栏本次修改。
- 拖动列间分隔线可以调整两边的宽度。
- 拖动列手柄可换序，也可把整列移回正文。拖回时会预览渲染后的标题、列表和表格，松手后可用正文手柄继续拖动。只剩一列时，剩余内容也恢复为正文。
- 在同一编辑页，按住拖出内容的第一个手柄，将鼠标拖到原分栏所在区域的右半边。预览会标出恢复的栏位，松手后恢复原顺序和列宽。只剩一列时，可拖到剩下那段内容的右半边。
- 内容和宽度随笔记保存。阅读视图也会显示分栏，窄窗格中各列纵向排列。

## 安装

将本目录的 `main.js`、`manifest.json`、`styles.css` 放入库的 `.obsidian/plugins/dragger-personal/`。在「设置 → 第三方插件」中停用 Dragger，启用 Dragger（个人版）。如果需要沿用原设置，可以在首次启用前复制原插件的 `data.json`。

## 从源码构建

将两个上游仓库检出到同一父目录。先构建引擎，再构建 Obsidian 插件。将 `patches` 设为本目录的绝对路径。

```sh
git clone --depth 1 --branch v2.2.1 https://github.com/Ariestar/md-dragger.git
git clone --depth 1 --branch 2.1.1 https://github.com/Ariestar/obsidian-dragger.git
git -C md-dragger apply "$patches/engine.patch"
git -C obsidian-dragger apply "$patches/personal.patch"
(cd md-dragger && pnpm install --frozen-lockfile --ignore-scripts && pnpm test && pnpm build)
(cd obsidian-dragger && pnpm install --frozen-lockfile --ignore-scripts && node scripts/link-md.mjs && pnpm test && pnpm typecheck && pnpm build)
```

构建文件位于 `obsidian-dragger/dist/`。

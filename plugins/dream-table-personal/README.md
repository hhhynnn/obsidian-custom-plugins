# Dream Table（个人版）

基于 desdrianton 的 Dream Table 1.0.3。工具条、右键菜单、命令和弹窗使用简体中文。插件 ID 为 `dream-table-personal`，使用 `dreamtable` 代码块，可以直接打开已有表格。 [上游版本](https://github.com/desdrianton/obsidian_my_dream_table/releases/tag/1.0.3) · [MIT 许可证](LICENSE)

## 表格操作

- 鼠标进入表格时，整表工具栏显示在进入位置的上方。可在这里高亮表头行或列、设置等列宽和自适应列宽。拖动列边界可手动调整宽度。
- 按住 Ctrl（macOS 用 ⌘）单击可选格，也可以拖选。选中一个或多个单元格时，选区上方会显示对齐、字体格式和颜色工具，进入文字编辑时收起。悬停图标会显示中文说明。二级面板支持连续点选，按 Esc 或再次点击对应图标即可关闭。
- 在单元格内拖选文字时，跨到另一格即切换为单元格选区。同一次拖选回到起点时仍然选中单元格。松手后重新单击会在落点继续编辑。内容换行时，行高随之调整。
- 选中或正在编辑单元格时，可以粘贴完整的 Markdown 表格。内容从目标格向右、向下逐格写入，行列不够时自动增加。表头内容作为第一行，Markdown 分隔行自动跳过。
- 普通右键直接显示四个方向的插入项和删除行、删除列。合并和取消合并仅在当前选区可用时显示。按住 Alt（macOS 上为 Option）再右键，打开冻结、折叠等高级选项。

## 安装

将本目录的 `manifest.json`、`main.js`、`styles.css` 和 `LICENSE` 放到库的 `.obsidian/plugins/dream-table-personal/`。在 **设置 → 第三方插件** 中启用 **Dream Table（个人版）**。如果已启用上游 Dream Table，先停用上游版本，让个人版渲染 `dreamtable` 表格。

## 从源码重新构建

将 [personal.patch](personal.patch) 应用到上游 `1.0.3` 源码。补丁包含个人版改动和相应的测试。

```sh
git clone --branch 1.0.3 --depth 1 https://github.com/desdrianton/obsidian_my_dream_table.git
cd obsidian_my_dream_table
git apply /path/to/obsidian-custom-plugins/plugins/dream-table-personal/personal.patch
npm ci
npm test
npm run build
```

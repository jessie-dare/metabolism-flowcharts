# Mermaid Link 交互阅读器

## 阅读

[下载交互版](https://github.com/jessie-dare/metabolism-flowcharts/raw/refs/heads/gh-pages/index.html)，或打开构建好的 `dist/index.html`。在「流程图」中点击箭头阅读气泡，切到「文档」可在较宽的页面上阅读。两种模式都支持反应索引和节点索引。默认进入三羧酸循环与呼吸链。点击「顺乌头酸酶」或箭头查看反应，点击「柠檬酸」查看相关反应。按 Esc 或点击画布空白处关闭气泡。滚轮以指针为中心缩放，拖动平移，Shift + 滚轮横移。触屏上可单指拖动、双指缩放和平移。点击「全图」复位。

搜索支持节点名、反应标题、反应正文中的酶名和 R 编号。按 Ctrl/⌘ + K 或 / 快速打开搜索，上下方向键切换条目，按回车打开当前条目。点击文档中的图名可切换流程图。顶部的颜色主题默认跟随系统，也可选择「浅色」或「暗色」；浏览器允许本地存储时会记住选择，切换主题保留当前视野和打开的详情，新标签页沿用打开时的配色。气泡「返回」回到上一篇，Ctrl 或 Cmd 加点击图元可在新标签页阅读。内嵌文档和搜索均可离线使用。

## 构建与检查

使用 Node.js 24，在仓库根目录执行以下命令。

```sh
npm ci
npm run build
npm test
npm run snapshot
```

`npm run snapshot` 将本次通过测试的 HTML 复制到 `docs/index.html`，供项目主页下载。

浏览器测试默认使用 `/usr/bin/chromium`，可通过环境变量 `CHROMIUM` 指定其他路径。仅运行图和文档检查可用 `node --test tests/graph.mjs`。开发时运行 `npm run dev`，修改内容后重新构建即可生成新的单文件 HTML。分享文件会同时分享所有内嵌文档。

## 维护

1. 在 `diagrams/` 编辑标准 Mermaid 源码，并同步根目录 README 的对应图块。当前支持每行一条边的 flowchart，箭头使用 `-->`、`<-->` 或 `-.->`。节点写成 `A["名称 6C"]`，图元 ID 使用字母、数字、下划线，保留 autoEdge 前缀给渲染器。
2. 为节点编写 `nodes/名称.md`，为连线编写 `edges/起点--终点.md`。正文首行用一级标题，首个引用块用于悬浮摘要。更新相关节点页和反应索引。没有关联文档的普通图元仍会绘制。
3. 同一可逆反应建立反向相对软链接。共用正文的多条边也可以使用软链接。保留旧的 `reactions/Rxx.md` 兼容路径。请在支持软链接的文件系统上维护。构建也能识别 Git 在禁用软链接时检出的单行目标路径。
4. 链接优先级从高到低为显式指令、按名称推断、旧 R 编号。指令使用以仓库根目录为基准的路径。文件须位于 edges、nodes、reactions 或 metabolites 目录的第一层。请参阅[设计记录和示例](DESIGN.md)。

GitHub 的原生预览只显示标准图和下方的说明链接。交互版依赖 Mermaid 生成的 SVG 属性，升级 Mermaid 后请重新运行测试。

## 结构图的维护

反应页按反应式中的主要分子排列，途径页展示代表性分子。图中省略部分立体构型与电荷，不能用来判断生理 pH 下的质子化状态。课件页码对应反应说明，键线式由 RDKit 根据手工整理的 SMILES 绘制。糖环和质子转运示意图由 `scripts/course_figures.py` 绘制。节点页末的课件索引汇总相关反应的出处，页码按 PDF 阅读器从 1 开始计数。

在反应页「反应与碳流」下的首个引用块里，直接用 Markdown 图片表示主要分子。图片的替代文字会用作图注、悬浮摘要和搜索文本。点击分子可以放大查看完整的 SVG 和原图注，再次点击或按 Esc 关闭。辅因子和系数可直接写在式中，CO₂ 只用文字。R17 的写法如下。

```md
> ![丙酮酸](../assets/structures/pyr.svg) + CoA-SH + NAD⁺ → ![乙酰CoA](../assets/structures/ac.svg) + CO₂ + NADH + H⁺
```

不可逆和可逆步骤分别使用 → 和 ⇌。多个反应式用中文分号分开，阅读器会另起一行。总反应略去的中间体可放在同一引用块的下一段，参考 [R16](../reactions/R16.md)。

在仓库根目录运行 `python -m pip install rdkit` 和 `python scripts/structures.py` 可更新 SVG、节点页的「结构示意」和课件索引。脚本保留反应页手工编写的图文反应式。运行 `npm run build && npm test && npm run snapshot` 将图片打包进离线阅读器。

# 代谢图谱的 Markdown 数据库

每个化合物和每个反应各有一份源文件。先在 [database/compounds](../database/compounds/) 登记物质，再在 [database/reactions](../database/reactions/) 写明一个反应需要什么、生成什么、比例是多少。途径由反应之间共享的物质连接起来。同一个反应可以出现在多张图中，也可以被多棵合成树复用。

以柠檬酸为例，[柠檬酸](../database/compounds/柠檬酸.md)拥有稳定 ID `citrate`。[R20](../database/reactions/R20-柠檬酸合成.md) 的产物和 [R21](../database/reactions/R21-柠檬酸异构化.md) 的底物都引用这个 ID。R21 可逆，图鉴会把 R21 正向列入柠檬酸的用途，把 R21 逆向列入合成方式。更改化合物的显示名后，反应式及合成树标签会一起更新。

## 1. 新建化合物

在 `database/compounds/` 下新建 UTF-8 编码的普通 `.md` 文件。可以用中文名称作文件名。以下是 [柠檬酸.md](../database/compounds/柠檬酸.md) 的可编辑部分。

```md
---
id: citrate
name: 柠檬酸
english: Citrate
aliases:
  - 枸橼酸
  - CIT
category: 有机酸
role: metabolite
carbon: 6
formula: C6H8O7
structure: cit.svg
---

## 简介

三羧酸循环的第一个六碳中间物。乙酰CoA 提供两个碳，草酰乙酸提供四个碳。
```

| 字段 | 含义 |
| --- | --- |
| `id` | 必填。用小写英文字母、数字和单连字符组成，保持唯一和稳定。 |
| `name`、`category` | 必填。显示名和图鉴分类。新增分类会自动出现在筛选栏。 |
| `english`、`aliases` | 英文名和别名列表，用于搜索。名称与别名不区分大小写，须指向唯一物质。 |
| `role` | 默认 `metabolite`，允许在合成树中展开。能量物质 `energy`、辅酶 `cofactor` 和其他辅助项 `other` 分组计算收支。 |
| `carbon`、`carbonGroup` | 参与碳流的碳数及其范围。乙酰CoA 写 2 和「酰基」。链长不定时省略。 |
| `formula` | 可选的分子式，用于检索。部分有机酸以游离酸分子式登记，结构图可画成羧酸根。 |
| `structure`、`openStructure` | `assets/structures/` 内的 SVG 文件名。需要另画开链式时同时提供后者。省略结构图也能建树。 |

已有对象改名时请保留 ID，建议将旧名加入 `aliases`，让旧图仍能按名称匹配。胞质乙酰CoA 等区室标签可作为同一物质的别名。当前收支按物质合并，未区分区室。

## 2. 新建反应

在 `database/reactions/` 下新建文件，推荐命名为 `R编号-反应名.md`。以下示例摘自 [R20-柠檬酸合成.md](../database/reactions/R20-柠檬酸合成.md)。新增时换用未占用的编号。

```md
---
id: R20
name: 柠檬酸合成
kind: step
enzyme: 柠檬酸合酶
pathways: [三羧酸循环]
location: [线粒体基质]
reversible: false
inputs:
  - compound: acetyl-coa
    amount: 1
  - compound: oxaloacetate
    amount: 1
  - compound: water
    amount: 1
outputs:
  - compound: citrate
    amount: 1
  - compound: coa
    amount: 1
---

柠檬酸合酶使二碳乙酰基和四碳草酰乙酸缩合，随后硫酯键水解。

## 课件依据

- 《6 糖代谢》第 82 页
```

| 字段 | 含义 |
| --- | --- |
| `id`、`name` | 必填。ID 使用大写 R 加数字，同一反应的所有连线共用它。 |
| `kind` | `step` 表示单步，默认值。已知净计量的过程可用 `net`。仅说明多步碳流或生理过程时用 `overview`。 |
| `enzyme`、`pathways`、`location` | 可选的酶名、所属途径列表和发生位置列表，供查阅与检索。 |
| `reversible` | 单步和净反应必填，取 `true` 或 `false`。可逆反应自动生成反向查询和可用方向。 |
| `inputs`、`outputs` | 单步和净反应必填。每个条目引用化合物 ID 并给出正整数系数 `amount`。同一侧的同种物质合并书写。有开链图的物质可加 `form: open`。 |
| `intermediates` | 可选的有序中间体 ID 列表，如 R21 的顺乌头酸。仅参与展示和关联查询。 |
| `related` | 其他相关物质的 ID 列表，出现在「相关说明」。多步概述只通过此字段关联物质，省略方向、计量和中间体字段。 |

系数决定比例。若自然计量式出现半分子氧，可将整式同时乘二。用户在合成树中输入的目标量可以是 `0.5` 或 `1/3` 等数值。每次只展开指定方向上的主干原料，按「供应量 ÷ 该产物的系数」缩放整步的投入、产出和辅助物质。

单步与净反应的反应式直接由字段生成。多步概述仍可在正文中用引用块说明碳流，见 [R62](../database/reactions/R62-三羧酸循环总览.md)。图中一条概括性的箭头不足以确定计量系数，这类说明不会出现在合成树的反应选择中。

## 3. 保存、预览和校验

1. 编辑文件头的 YAML 及 Markdown 正文。一级标题由名称生成。请将自己的段落和 `## 课件依据` 放在自动生成区块之外。
2. 运行 `npm run sync`，为仓库阅读器更新图文反应式、双向链接、关联反应的课件索引、对应连线和两个总索引。自动内容以 `<!-- atlas:generated -->` 和 `<!-- /atlas:generated -->` 标记。重复执行不会重复插入。
3. 用 `npm run dev` 查看效果，或运行 `npm run build && npm test && npm run snapshot` 更新离线版。构建时忽略旧的自动内容，直接从 YAML 和正文重建。只改来源文档也能得到最新的网页。
4. 重复 ID、无效系数、未登记的物质、无效结构图及未闭合的生成区块会在构建时报告文件名。建议提交前运行 `git diff` 检查自己的改动和自动生成的链接。

图鉴和合成树可直接使用没有画进流程图的新反应。若需要画在图上，再编辑 `diagrams/*.mmd` 及根目录 README 中对应的图块。

## 4. 流程图和旧链接

节点按名称和别名匹配。箭头中写反应 ID 即可让不同方向、不同底物或不同图的连线打开同一份反应说明。显式 `@link` 优先级最高，其次是已有的反应编号，最后按旧的起点和终点路径匹配。两个相同端点之间若有多种反应，请写清编号。无文档的图元仍可绘制。

```mermaid
flowchart TD
  A["乙酰CoA 2C"] -->|R20 柠檬酸合酶| C["柠檬酸 6C"]
  B["草酰乙酸 4C"] -->|R20| C
  C iso@<-->|R21 顺乌头酸酶| D["异柠檬酸 6C"]
  %% @link iso database/reactions/R21-柠檬酸异构化.md
  %% @tooltip iso "保留六碳骨架"
```

- 每行一条边，支持 `-->`、`<-->`、`-.->`。ID 使用字母、数字、下划线或连字符，`autoEdge` 前缀留给解析器。
- `nodes/` 保留组合节点与过程的图示说明。`edges/`、`nodes/` 中指向已迁移正文的旧文件和 `reactions/Rxx.md` 仍可作为兼容入口。新建条目无需创建软链接，也无需改 TypeScript。
- 库内的反应通过 ID 引用物质。改动实际文件路径时，需同时更新指向该路径的旧软链接及手写 Markdown 链接。构建也识别 Git 禁用软链接时检出的单行相对路径。
- 仅在 `database/compounds/` 和 `database/reactions/` 目录的第一层存放数据文档。它们必须是普通文件。结构图与旧链接只在项目内解析。

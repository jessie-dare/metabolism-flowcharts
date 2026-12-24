---
id: R54
name: NADH 向呼吸链供电子
kind: step
enzyme: 复合体Ⅰ
pathways:
  - 呼吸链
location:
  - 线粒体内膜
reversible: false
inputs:
  - compound: nadh
    amount: 1
  - compound: proton
    amount: 1
  - compound: ubiquinone
    amount: 1
outputs:
  - compound: nad
    amount: 1
  - compound: ubiquinol
    amount: 1
---
# R54 · NADH 向呼吸链供电子

<!-- atlas:generated -->

[全部反应](../../edges/README.md) · [代谢总图](../../README.md)

## 反应与碳流

> ![NADH](../../assets/structures/nadh.svg) + ![H⁺](../../assets/structures/h.svg) + ![Q](../../assets/structures/q.svg) → ![NAD⁺](../../assets/structures/nad.svg) + ![QH₂](../../assets/structures/qh.svg)

<!-- /atlas:generated -->

复合体Ⅰ将电子经黄素和铁硫中心交给泛醌，同时驱动质子由基质移向膜间隙。碳骨架不参与电子传递。

*R 省略其余基团，仅展示参与氧化还原的部分。图示主要连接关系，省略部分立体信息与电荷。*

式中只列出氧化还原部分，不计跨膜泵出的质子。

## 课件依据

- 《5.2 生物氧化》第 27–29 页
- 《4 维生素与辅酶》第 15 页
- 《5.2 生物氧化》第 23 页

<!-- atlas:generated -->

## 反应信息

单步反应 · 复合体Ⅰ · 线粒体内膜 · 呼吸链

反应物　[NADH](../compounds/NADH.md) · [H⁺](../compounds/H⁺.md) · [Q](../compounds/Q.md)

产物　[NAD⁺](../compounds/NAD⁺.md) · [QH₂](../compounds/QH₂.md)

## 对应连线

- [三羧酸循环与呼吸链](../../README.md#map-3) · NADH → 呼吸链

<!-- /atlas:generated -->

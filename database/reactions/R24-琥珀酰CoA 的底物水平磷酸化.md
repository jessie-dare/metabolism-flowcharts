---
id: R24
name: 琥珀酰CoA 的底物水平磷酸化
kind: step
enzyme: 琥珀酰CoA合成酶
pathways:
  - 三羧酸循环
location:
  - 线粒体基质
reversible: true
inputs:
  - compound: succinyl-coa
    amount: 1
  - compound: gdp
    amount: 1
  - compound: phosphate
    amount: 1
outputs:
  - compound: succinate
    amount: 1
  - compound: gtp
    amount: 1
  - compound: coa
    amount: 1
---
# R24 · 琥珀酰CoA 的底物水平磷酸化

<!-- atlas:generated -->

[全部反应](../../edges/README.md) · [代谢总图](../../README.md)

## 反应与碳流

> ![琥珀酰CoA](../../assets/structures/sucCoA.svg) + GDP + Pi ⇌ ![琥珀酸](../../assets/structures/suc.svg) + GTP + CoA-SH

<!-- /atlas:generated -->

琥珀酰CoA 合成酶利用硫酯键断裂释放的能量合成 GTP。图中采用 GDP 型反应。

*循环中间物的羧基按课件画作 COO⁻。图示主要连接关系，省略部分立体信息与电荷。*

## 课件依据

- 《6 糖代谢》第 87 页

<!-- atlas:generated -->

## 反应信息

单步反应 · 琥珀酰CoA合成酶 · 线粒体基质 · 三羧酸循环

反应物　[琥珀酰CoA](../compounds/琥珀酰CoA.md) · [GDP](../compounds/GDP.md) · [Pi](../compounds/Pi.md)

产物　[琥珀酸](../compounds/琥珀酸.md) · [GTP](../compounds/GTP.md) · [CoA-SH](../compounds/CoA-SH.md)

## 对应连线

- [三大物质代谢总览](../../README.md#map-1) · 琥珀酰CoA → 琥珀酸
- [三羧酸循环与呼吸链](../../README.md#map-3) · 琥珀酰CoA ⇌ 琥珀酸
- [三羧酸循环与呼吸链](../../README.md#map-3) · 琥珀酰CoA → GTP

<!-- /atlas:generated -->

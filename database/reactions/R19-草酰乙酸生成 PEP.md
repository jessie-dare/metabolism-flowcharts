---
id: R19
name: 草酰乙酸生成 PEP
kind: step
enzyme: PEP羧激酶
pathways:
  - 糖异生
location:
  - 胞质
  - 线粒体基质
reversible: false
inputs:
  - compound: oxaloacetate
    amount: 1
  - compound: gtp
    amount: 1
outputs:
  - compound: phosphoenolpyruvate
    amount: 1
  - compound: carbon-dioxide
    amount: 1
  - compound: gdp
    amount: 1
---
# R19 · 草酰乙酸生成 PEP

<!-- atlas:generated -->

[全部反应](../../edges/README.md) · [代谢总图](../../README.md)

## 反应与碳流

> ![草酰乙酸](../../assets/structures/oaa.svg) + GTP → ![磷酸烯醇式丙酮酸](../../assets/structures/pep.svg) + CO₂ + GDP

<!-- /atlas:generated -->

PEP 羧激酶把脱羧与磷酸化偶联。与丙酮酸羧化合看，先加一个碳再脱去一个碳，共消耗 1 ATP 和 1 GTP。

*循环中间物的羧基按课件画作 COO⁻。图示主要连接关系，省略部分立体信息与电荷。*

## 课件依据

- 《6 糖代谢》第 134–136 页

<!-- atlas:generated -->

## 反应信息

单步反应 · PEP羧激酶 · 胞质 · 线粒体基质 · 糖异生

反应物　[草酰乙酸](../compounds/草酰乙酸.md) · [GTP](../compounds/GTP.md)

产物　[磷酸烯醇式丙酮酸](../compounds/磷酸烯醇式丙酮酸.md) · [CO₂](../compounds/CO₂.md) · [GDP](../compounds/GDP.md)

## 对应连线

- [三大物质代谢总览](../../README.md#map-1) · 草酰乙酸 → 磷酸烯醇式丙酮酸
- [糖酵解与糖异生](../../README.md#map-2) · 草酰乙酸 → 磷酸烯醇式丙酮酸

<!-- /atlas:generated -->

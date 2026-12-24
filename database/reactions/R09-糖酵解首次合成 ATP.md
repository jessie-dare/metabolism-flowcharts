---
id: R09
name: 糖酵解首次合成 ATP
kind: step
enzyme: 磷酸甘油酸激酶
pathways:
  - 糖酵解
  - 糖异生
location:
  - 胞质
reversible: true
inputs:
  - compound: bisphosphoglycerate
    amount: 1
  - compound: adp
    amount: 1
outputs:
  - compound: phosphoglycerate-3
    amount: 1
  - compound: atp
    amount: 1
---
# R09 · 糖酵解首次合成 ATP

<!-- atlas:generated -->

[全部反应](../../edges/README.md) · [代谢总图](../../README.md)

## 反应与碳流

> ![1,3-二磷酸甘油酸](../../assets/structures/bpg.svg) + ADP ⇌ ![3-磷酸甘油酸](../../assets/structures/pg3.svg) + ATP

<!-- /atlas:generated -->

磷酸甘油酸激酶把 C1 上的磷酸基直接转给 ADP。两分子三碳底物合计生成 2 ATP，抵消准备阶段的投入。

*图示主要连接关系，省略部分立体信息与电荷。*

## 课件依据

- 《6 糖代谢》第 33–34 页

<!-- atlas:generated -->

## 反应信息

单步反应 · 磷酸甘油酸激酶 · 胞质 · 糖酵解 · 糖异生

反应物　[1,3-二磷酸甘油酸](../compounds/1,3-二磷酸甘油酸.md) · [ADP](../compounds/ADP.md)

产物　[3-磷酸甘油酸](../compounds/3-磷酸甘油酸.md) · [ATP](../compounds/ATP.md)

## 对应连线

- [三大物质代谢总览](../../README.md#map-1) · 1,3-二磷酸甘油酸 ⇌ 3-磷酸甘油酸
- [糖酵解与糖异生](../../README.md#map-2) · 1,3-二磷酸甘油酸 ⇌ 3-磷酸甘油酸

<!-- /atlas:generated -->

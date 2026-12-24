---
id: R59
name: GTP 与 ATP 交换磷酸基
kind: step
enzyme: 核苷二磷酸激酶
pathways:
  - 核苷酸代谢
reversible: true
inputs:
  - compound: gtp
    amount: 1
  - compound: adp
    amount: 1
outputs:
  - compound: gdp
    amount: 1
  - compound: atp
    amount: 1
---
# R59 · GTP 与 ATP 交换磷酸基

<!-- atlas:generated -->

[全部反应](../../edges/README.md) · [代谢总图](../../README.md)

## 反应与碳流

> ![GTP](../../assets/structures/gtp.svg) + ![ADP](../../assets/structures/adp.svg) ⇌ ![GDP](../../assets/structures/gdp.svg) + ![ATP](../../assets/structures/atp.svg)

<!-- /atlas:generated -->

核苷二磷酸激酶将末端磷酸基转给 ADP。琥珀酰CoA 反应生成的 GTP 可折算为一个 ATP 当量，不能重复计入两次。

*图示主要连接关系，省略部分立体信息与电荷。*

## 课件依据

- 《6 糖代谢》第 87、93–94 页
- 《5.1 新陈代谢和生物能学》第 92 页

<!-- atlas:generated -->

## 反应信息

单步反应 · 核苷二磷酸激酶 · 核苷酸代谢

反应物　[GTP](../compounds/GTP.md) · [ADP](../compounds/ADP.md)

产物　[GDP](../compounds/GDP.md) · [ATP](../compounds/ATP.md)

## 对应连线

- [三羧酸循环与呼吸链](../../README.md#map-3) · GTP → ATP

<!-- /atlas:generated -->

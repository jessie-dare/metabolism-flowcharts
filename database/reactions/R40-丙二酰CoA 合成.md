---
id: R40
name: 丙二酰CoA 合成
kind: step
enzyme: 乙酰CoA羧化酶
pathways:
  - 脂肪酸合成
location:
  - 胞质
reversible: false
inputs:
  - compound: acetyl-coa
    amount: 1
  - compound: bicarbonate
    amount: 1
  - compound: atp
    amount: 1
outputs:
  - compound: malonyl-coa
    amount: 1
  - compound: adp
    amount: 1
  - compound: phosphate
    amount: 1
---
# R40 · 丙二酰CoA 合成

<!-- atlas:generated -->

[全部反应](../../edges/README.md) · [代谢总图](../../README.md)

## 反应与碳流

> ![乙酰CoA](../../assets/structures/ac.svg) + HCO₃⁻ + ATP → ![丙二酰CoA](../../assets/structures/mco.svg) + ADP + Pi

<!-- /atlas:generated -->

胞质乙酰CoA 羧化酶以生物素为辅基。新增的碳在脂肪酸合成的缩合步骤释放。总览将上游柠檬酸穿梭合并在同一箭头中。

*图示主要连接关系，省略部分立体信息与电荷。*

## 课件依据

- 《7 脂质代谢》第 102–106 页

<!-- atlas:generated -->

## 反应信息

单步反应 · 乙酰CoA羧化酶 · 胞质 · 脂肪酸合成

反应物　[乙酰CoA](../compounds/乙酰CoA.md) · [HCO₃⁻](../compounds/HCO₃⁻.md) · [ATP](../compounds/ATP.md)

产物　[丙二酰CoA](../compounds/丙二酰CoA.md) · [ADP](../compounds/ADP.md) · [Pi](../compounds/Pi.md)

## 对应连线

- [三大物质代谢总览](../../README.md#map-1) · 乙酰CoA → 丙二酰CoA
- [脂肪代谢](../../README.md#map-5) · 胞质乙酰CoA → 丙二酰CoA

<!-- /atlas:generated -->

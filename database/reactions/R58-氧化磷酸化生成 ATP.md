---
id: R58
name: 氧化磷酸化生成 ATP
kind: step
enzyme: ATP 合酶
pathways:
  - 氧化磷酸化
location:
  - 线粒体内膜
reversible: false
inputs:
  - compound: adp
    amount: 1
  - compound: phosphate
    amount: 1
outputs:
  - compound: atp
    amount: 1
  - compound: water
    amount: 1
related:
  - proton
---
# R58 · 氧化磷酸化生成 ATP

<!-- atlas:generated -->

[全部反应](../../edges/README.md) · [代谢总图](../../README.md)

## 反应与碳流

> ![ADP](../../assets/structures/adp.svg) + ![Pi](../../assets/structures/pi.svg) → ![ATP](../../assets/structures/atp.svg) + ![水](../../assets/structures/water.svg)

<!-- /atlas:generated -->

质子沿电化学梯度经 ATP 合酶回到基质，驱动旋转和催化位点的构象变化，从而合成并释放 ATP。

*图示主要连接关系，省略部分立体信息与电荷。*

式中只列合成 ATP 的部分，不据此推算跨膜转移的质子数。

## 课件依据

- 《5.2 生物氧化》第 44–48 页

<!-- atlas:generated -->

## 反应信息

单步反应 · ATP 合酶 · 线粒体内膜 · 氧化磷酸化

反应物　[ADP](../compounds/ADP.md) · [Pi](../compounds/Pi.md)

产物　[ATP](../compounds/ATP.md) · [水](../compounds/水.md)

相关物质　[H⁺](../compounds/H⁺.md)

## 对应连线

- [三羧酸循环与呼吸链](../../README.md#map-3) · 质子电化学梯度 → ATP

<!-- /atlas:generated -->

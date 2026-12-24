# 代谢图谱 · Metabolism Atlas

从一分子葡萄糖出发，追踪碳骨架如何在糖、脂肪和氨基酸代谢之间流动。

**5 张流程图　·　134 条连线　·　73 个节点　·　64 篇反应说明**

| [01　Flowcharts · 流程图渲染](#flowcharts) | [02　Markdown · 文档预览](#markdown) |
| --- | --- |
| 沿箭头追踪底物、产物与碳数变化。 | 按代谢物或反应查阅反应式、碳收支和课件页码。 |
| [浏览五张图](#flowcharts)　·　[三羧酸循环](#map-3) | [反应索引](edges/README.md)　·　[节点索引](nodes/README.md) |

**[在线打开流程图](https://jessie-dare.github.io/metabolism-flowcharts/)**　·　**[在线阅读 Markdown](https://jessie-dare.github.io/metabolism-flowcharts/#markdown)**　·　[下载离线版 HTML](https://github.com/jessie-dare/metabolism-flowcharts/raw/refs/heads/gh-pages/index.html) · [阅读器使用说明](renderer/README.md) · [文件命名规则](renderer/DESIGN.md)

在线版与离线版均可点击箭头或酶名，在气泡中阅读反应。主要分子的结构直接显示在反应式中，点击可放大。切换到「文档」可独立阅读。GitHub 内可直接浏览下方流程图，通过图下的 R 编号进入说明。

![选中丙酮酸脱氢酶复合体连线，气泡内展示 R17 丙酮酸氧化脱羧的图文反应式](assets/atlas.png)

<a id="markdown"></a>

## Markdown 文档预览

**柠檬酸变成异柠檬酸时，少了一个碳吗？** 打开 [R21 · 柠檬酸异构化](edges/柠檬酸--异柠檬酸.md) 可以看到这一步的碳收支。

> <img src="assets/structures/cit.svg" width="28%" align="middle" alt="柠檬酸"> ⇌ <img src="assets/structures/acon.svg" width="28%" align="middle" alt="顺乌头酸"> ⇌ <img src="assets/structures/iso.svg" width="28%" align="middle" alt="异柠檬酸">

顺乌头酸酶先脱水再加水，改变羟基所在位置。这一步保留全部六个碳。到 [R22 · 异柠檬酸氧化脱羧](edges/异柠檬酸--α-酮戊二酸.md) 才释放 CO₂。

[上一步 · 柠檬酸合成](edges/乙酰CoA--柠檬酸.md)　·　[查看柠檬酸相关反应](nodes/柠檬酸.md)　·　[在图中查看](#map-3)

<a id="flowcharts"></a>

## Flowcharts 流程图渲染

| 代谢途径 | 从哪里看起 | 反应说明 |
| --- | --- | --- |
| [01　三大物质代谢总览](#map-1) | 乙酰 CoA 如何连接三大物质代谢？ | [54 条连线](#list-1) |
| [02　糖酵解与糖异生](#map-2) | 糖异生怎样绕过糖酵解的不可逆步骤？ | [15 条连线](#list-2) |
| [03　三羧酸循环与呼吸链](#map-3) | NADH 和 FADH₂ 如何参与能量转换？ | [26 条连线](#list-3) |
| [04　氨基酸的七大代谢入口](#map-4) | 不同氨基酸的碳骨架去向何处？ | [17 条连线](#list-4) |
| [05　脂肪代谢](#map-5) | 脂肪酸每轮 β-氧化后还剩几个碳？ | [22 条连线](#list-5) |

**碳数**按参与代谢的碳骨架标注。乙酰CoA 2C 只计乙酰基。脂肪酸的 n 表示当轮链长，甘油三酯的 Σn 表示三条脂酰链的总碳数，糖原的 m 表示葡萄糖残基数。ATP、NADH 等能量或电子载体不计入碳流。

图中部分箭头合并了多步反应。虚线还可表示还原力或伴随产物。反应页侧重碳收支，省略部分质子、水和辅助底物。Pi 表示无机磷酸，PPi 表示焦磷酸。

<a id="map-1"></a>

## 三大物质代谢总览

[Mermaid 源码](diagrams/01-overview.mmd) · [反应说明](#list-1)

```mermaid
flowchart TD
    subgraph S1["糖代谢"]
        A["葡萄糖 6C"] -->|R01 己糖激酶 消耗ATP| B["葡萄糖-6-磷酸 6C"]
        B -->|R02 葡萄糖-6-磷酸酶| A
        B <-->|R03| C["果糖-6-磷酸 6C"]
        C -->|R04 PFK-1 消耗ATP| D["果糖-1,6-二磷酸 6C"]
        D -->|R05 果糖-1,6-二磷酸酶| C
        D <-->|R06| E["磷酸二羟丙酮 3C"]
        D <-->|R06| F["甘油醛-3-磷酸 3C"]
        E <-->|R07| F
        F <-->|R08 产生NADH| H["1,3-二磷酸甘油酸 3C"]
        H <-->|R09 产生ATP| I["3-磷酸甘油酸 3C"]
        I <-->|R10| J["2-磷酸甘油酸 3C"]
        J <-->|R11| K["磷酸烯醇式丙酮酸 PEP 3C"]
        K -->|R12 丙酮酸激酶 产生ATP| L["丙酮酸 3C"]
        L <-->|R13 乳酸脱氢酶| M["乳酸 3C"]
        B <-->|R14| N["葡萄糖-1-磷酸 6C"]
        N <-->|R15 糖原合成与分解| O["糖原 6mC"]
        B -->|R16| PP["磷酸戊糖途径"]
        PP -->|R16| NADPH["NADPH"]
        PP -->|R16| R5P["核糖-5-磷酸 5C"]
    end

    subgraph S2["代谢枢纽"]
        L -->|R17 丙酮酸脱氢酶复合体| P["乙酰CoA 2C"]
        L -->|R18 丙酮酸羧化酶 消耗ATP| Q["草酰乙酸 4C"]
        Q -->|R19 PEP羧激酶 消耗GTP| K
    end

    subgraph S3["三羧酸循环 TCA"]
        P -->|R20 提供2C| R["柠檬酸 6C"]
        Q -->|R20 提供4C| R
        R <-->|R21| T["异柠檬酸 6C"]
        T -->|R22 NADH + CO₂| U["α-酮戊二酸 5C"]
        U -->|R23 NADH + CO₂| V["琥珀酰CoA 4C"]
        V -->|R24 GTP| W["琥珀酸 4C"]
        W -->|R25 FADH₂| X["延胡索酸 4C"]
        X <-->|R26| Y["苹果酸 4C"]
        Y <-->|R27 NADH| Q
    end

    subgraph S4["脂肪代谢"]
        E <-->|R28| FA["甘油-3-磷酸 3C"]
        GL["甘油 3C"] -->|R29| FA
        FA -->|R30| TG["甘油三酯 3C + ΣnC"]
        FC["脂酰CoA nC"] -->|R30| TG
        TG -->|R31 脂解| GL
        TG -->|R31 脂解| FF["脂肪酸 nC"]
        FF -->|R32 活化| FC
        FC -->|R38 β-氧化| P
        P -->|R40 转运后羧化| MC["丙二酰CoA 3C"]
        MC -->|R41 脂肪酸合酶| FF
        NADPH -.->|R41 提供还原力| FF
    end

    subgraph S5["酮体代谢"]
        P -->|R42| AC["乙酰乙酰CoA 4C"]
        AC -->|R43| HM["HMG-CoA 6C"]
        HM -->|R44| AA["乙酰乙酸 4C"]
        AA <-->|R45| HB["β-羟丁酸 4C"]
        AA -->|R46| AT["丙酮 3C"]
    end

    subgraph S6["氨基酸代谢"]
        A1["丙氨酸 3C 等"] -->|R47| L
        A2["天冬氨酸 4C 等"] -->|R53| Q
        A3["谷氨酸 5C 等"] -->|R50| U
        A4["缬氨酸 5C 等"] -->|R51| V
        A5["苯丙氨酸 9C 等"] -->|R52| X
        A6["亮氨酸 6C 等"] -->|R48| P
        A7["赖氨酸 6C 等"] -->|R49| AC
    end

    classDef sugar fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef hub fill:#fee2e2,stroke:#dc2626,stroke-width:3px,color:#991b1b
    classDef tca fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef fat fill:#ffedd5,stroke:#ea580c,color:#9a3412
    classDef amino fill:#f3e8ff,stroke:#9333ea,color:#581c87
    classDef ketone fill:#fef9c3,stroke:#ca8a04,color:#854d0e

    class A,B,C,D,E,F,H,I,J,K,M,N,O,PP,NADPH,R5P sugar
    class L,P,Q hub
    class R,T,U,V,W,X,Y tca
    class FA,GL,FC,TG,FF,MC fat
    class A1,A2,A3,A4,A5,A6,A7 amino
    class AC,HM,AA,HB,AT ketone
```

<a id="list-1"></a>

| 反应说明 | 图中连线 |
| --- | --- |
| [R01 葡萄糖磷酸化](edges/葡萄糖--葡萄糖-6-磷酸.md) | 葡萄糖 6C → 葡萄糖-6-磷酸 6C |
| [R02 葡萄糖-6-磷酸水解](edges/葡萄糖-6-磷酸--葡萄糖.md) | 葡萄糖-6-磷酸 6C → 葡萄糖 6C |
| [R03 磷酸己糖异构化](edges/葡萄糖-6-磷酸--果糖-6-磷酸.md) | 葡萄糖-6-磷酸 6C ⇌ 果糖-6-磷酸 6C |
| [R04 果糖-6-磷酸磷酸化](edges/果糖-6-磷酸--果糖-1,6-二磷酸.md) | 果糖-6-磷酸 6C → 果糖-1,6-二磷酸 6C |
| [R05 果糖-1,6-二磷酸水解](edges/果糖-1,6-二磷酸--果糖-6-磷酸.md) | 果糖-1,6-二磷酸 6C → 果糖-6-磷酸 6C |
| [R06 六碳糖裂解](edges/果糖-1,6-二磷酸--磷酸二羟丙酮.md) | 果糖-1,6-二磷酸 6C ⇌ 磷酸二羟丙酮 3C<br>果糖-1,6-二磷酸 6C ⇌ 甘油醛-3-磷酸 3C |
| [R07 磷酸丙糖异构化](edges/磷酸二羟丙酮--甘油醛-3-磷酸.md) | 磷酸二羟丙酮 3C ⇌ 甘油醛-3-磷酸 3C |
| [R08 甘油醛-3-磷酸氧化](edges/甘油醛-3-磷酸--1,3-二磷酸甘油酸.md) | 甘油醛-3-磷酸 3C ⇌ 1,3-二磷酸甘油酸 3C |
| [R09 糖酵解首次合成 ATP](edges/1,3-二磷酸甘油酸--3-磷酸甘油酸.md) | 1,3-二磷酸甘油酸 3C ⇌ 3-磷酸甘油酸 3C |
| [R10 磷酸甘油酸变位](edges/3-磷酸甘油酸--2-磷酸甘油酸.md) | 3-磷酸甘油酸 3C ⇌ 2-磷酸甘油酸 3C |
| [R11 烯醇化酶脱水](edges/2-磷酸甘油酸--磷酸烯醇式丙酮酸.md) | 2-磷酸甘油酸 3C ⇌ 磷酸烯醇式丙酮酸 PEP 3C |
| [R12 丙酮酸激酶反应](edges/磷酸烯醇式丙酮酸--丙酮酸.md) | 磷酸烯醇式丙酮酸 PEP 3C → 丙酮酸 3C |
| [R13 乳酸生成](edges/丙酮酸--乳酸.md) | 丙酮酸 3C ⇌ 乳酸 3C |
| [R14 磷酸葡萄糖变位](edges/葡萄糖-6-磷酸--葡萄糖-1-磷酸.md) | 葡萄糖-6-磷酸 6C ⇌ 葡萄糖-1-磷酸 6C |
| [R15 糖原合成与分解](edges/葡萄糖-1-磷酸--糖原.md) | 葡萄糖-1-磷酸 6C ⇌ 糖原 6mC |
| [R16 磷酸戊糖途径](edges/葡萄糖-6-磷酸--磷酸戊糖途径.md) | 葡萄糖-6-磷酸 6C → 磷酸戊糖途径<br>磷酸戊糖途径 → NADPH<br>磷酸戊糖途径 → 核糖-5-磷酸 5C |
| [R17 丙酮酸氧化脱羧](edges/丙酮酸--乙酰CoA.md) | 丙酮酸 3C → 乙酰CoA 2C |
| [R18 丙酮酸羧化](edges/丙酮酸--草酰乙酸.md) | 丙酮酸 3C → 草酰乙酸 4C |
| [R19 草酰乙酸生成 PEP](edges/草酰乙酸--磷酸烯醇式丙酮酸.md) | 草酰乙酸 4C → 磷酸烯醇式丙酮酸 PEP 3C |
| [R20 柠檬酸合成](edges/乙酰CoA--柠檬酸.md) | 乙酰CoA 2C → 柠檬酸 6C<br>草酰乙酸 4C → 柠檬酸 6C |
| [R21 柠檬酸异构化](edges/柠檬酸--异柠檬酸.md) | 柠檬酸 6C ⇌ 异柠檬酸 6C |
| [R22 异柠檬酸氧化脱羧](edges/异柠檬酸--α-酮戊二酸.md) | 异柠檬酸 6C → α-酮戊二酸 5C |
| [R23 α-酮戊二酸氧化脱羧](edges/α-酮戊二酸--琥珀酰CoA.md) | α-酮戊二酸 5C → 琥珀酰CoA 4C |
| [R24 琥珀酰CoA 的底物水平磷酸化](edges/琥珀酰CoA--琥珀酸.md) | 琥珀酰CoA 4C → 琥珀酸 4C |
| [R25 琥珀酸脱氢](edges/琥珀酸--延胡索酸.md) | 琥珀酸 4C → 延胡索酸 4C |
| [R26 延胡索酸水合](edges/延胡索酸--苹果酸.md) | 延胡索酸 4C ⇌ 苹果酸 4C |
| [R27 苹果酸脱氢](edges/苹果酸--草酰乙酸.md) | 苹果酸 4C ⇌ 草酰乙酸 4C |
| [R28 甘油-3-磷酸与糖代谢](edges/磷酸二羟丙酮--甘油-3-磷酸.md) | 磷酸二羟丙酮 3C ⇌ 甘油-3-磷酸 3C |
| [R29 甘油磷酸化](edges/甘油--甘油-3-磷酸.md) | 甘油 3C → 甘油-3-磷酸 3C |
| [R30 甘油三酯合成](edges/甘油-3-磷酸--甘油三酯.md) | 甘油-3-磷酸 3C → 甘油三酯 3C + ΣnC<br>脂酰CoA nC → 甘油三酯 3C + ΣnC |
| [R31 甘油三酯水解](edges/甘油三酯--甘油.md) | 甘油三酯 3C + ΣnC → 甘油 3C<br>甘油三酯 3C + ΣnC → 脂肪酸 nC |
| [R32 脂肪酸活化](edges/脂肪酸--脂酰CoA.md) | 脂肪酸 nC → 脂酰CoA nC |
| [R38 脂肪酸 β-氧化总览](edges/脂酰CoA--乙酰CoA.md) | 脂酰CoA nC → 乙酰CoA 2C |
| [R40 丙二酰CoA 合成](edges/乙酰CoA--丙二酰CoA.md) | 乙酰CoA 2C → 丙二酰CoA 3C |
| [R41 软脂酸合成](edges/丙二酰CoA--脂肪酸.md) | 丙二酰CoA 3C → 脂肪酸 nC<br>NADPH → 脂肪酸 nC |
| [R42 乙酰乙酰CoA 形成](edges/乙酰CoA--乙酰乙酰CoA.md) | 乙酰CoA 2C → 乙酰乙酰CoA 4C |
| [R43 HMG-CoA 合成](edges/乙酰乙酰CoA--HMG-CoA.md) | 乙酰乙酰CoA 4C → HMG-CoA 6C |
| [R44 HMG-CoA 裂解](edges/HMG-CoA--乙酰乙酸.md) | HMG-CoA 6C → 乙酰乙酸 4C |
| [R45 β-羟丁酸生成](edges/乙酰乙酸--β-羟丁酸.md) | 乙酰乙酸 4C ⇌ β-羟丁酸 4C |
| [R46 丙酮生成](edges/乙酰乙酸--丙酮.md) | 乙酰乙酸 4C → 丙酮 3C |
| [R47 氨基酸进入丙酮酸](edges/丙氨酸等--丙酮酸.md) | 丙氨酸 3C 等 → 丙酮酸 3C |
| [R53 氨基酸进入草酰乙酸](edges/天冬氨酸等--草酰乙酸.md) | 天冬氨酸 4C 等 → 草酰乙酸 4C |
| [R50 氨基酸进入 α-酮戊二酸](edges/谷氨酸等--α-酮戊二酸.md) | 谷氨酸 5C 等 → α-酮戊二酸 5C |
| [R51 氨基酸进入琥珀酰CoA](edges/缬氨酸等--琥珀酰CoA.md) | 缬氨酸 5C 等 → 琥珀酰CoA 4C |
| [R52 氨基酸进入延胡索酸](edges/苯丙氨酸等--延胡索酸.md) | 苯丙氨酸 9C 等 → 延胡索酸 4C |
| [R48 氨基酸进入乙酰CoA](edges/亮氨酸等--乙酰CoA.md) | 亮氨酸 6C 等 → 乙酰CoA 2C |
| [R49 氨基酸进入四碳生酮产物](edges/赖氨酸等--乙酰乙酰CoA.md) | 赖氨酸 6C 等 → 乙酰乙酰CoA 4C |

<a id="map-2"></a>

## 糖酵解与糖异生

[Mermaid 源码](diagrams/02-glycolysis-gluconeogenesis.mmd) · [反应说明](#list-2)

```mermaid
flowchart TD
    A["葡萄糖 6C"]
    B["葡萄糖-6-磷酸 6C"]
    C["果糖-6-磷酸 6C"]
    D["果糖-1,6-二磷酸 6C"]
    E["磷酸二羟丙酮 3C"]
    F["甘油醛-3-磷酸 3C"]
    G["1,3-二磷酸甘油酸 3C"]
    H["3-磷酸甘油酸 3C"]
    I["2-磷酸甘油酸 3C"]
    J["磷酸烯醇式丙酮酸 3C"]
    K["丙酮酸 3C"]
    L["草酰乙酸 4C"]

    A -->|R01 ① 己糖激酶| B
    B -->|R02 葡萄糖-6-磷酸酶| A
    B <-->|R03 ② 磷酸葡萄糖异构酶| C
    C -->|R04 ③ 磷酸果糖激酶-1| D
    D -->|R05 果糖-1,6-二磷酸酶| C
    D <-->|R06 ④ 醛缩酶| E
    D <-->|R06 ④ 醛缩酶| F
    E <-->|R07 ⑤ 磷酸丙糖异构酶| F
    F <-->|R08 ⑥ 甘油醛-3-磷酸脱氢酶| G
    G <-->|R09 ⑦ 磷酸甘油酸激酶| H
    H <-->|R10 ⑧ 磷酸甘油酸变位酶| I
    I <-->|R11 ⑨ 烯醇化酶| J
    J -->|R12 ⑩ 丙酮酸激酶| K
    K -->|R18 丙酮酸羧化酶| L
    L -->|R19 PEP羧激酶| J

    classDef key fill:#fee2e2,stroke:#dc2626,stroke-width:2px,color:#991b1b
    classDef bypass fill:#dcfce7,stroke:#16a34a,color:#14532d
    class A,C,J,K key
    class L bypass

    linkStyle 0,3,12 stroke:#dc2626,stroke-width:3px
    linkStyle 1,4,13,14 stroke:#16a34a,stroke-width:3px
```

<a id="list-2"></a>

| 反应说明 | 图中连线 |
| --- | --- |
| [R01 葡萄糖磷酸化](edges/葡萄糖--葡萄糖-6-磷酸.md) | 葡萄糖 6C → 葡萄糖-6-磷酸 6C |
| [R02 葡萄糖-6-磷酸水解](edges/葡萄糖-6-磷酸--葡萄糖.md) | 葡萄糖-6-磷酸 6C → 葡萄糖 6C |
| [R03 磷酸己糖异构化](edges/葡萄糖-6-磷酸--果糖-6-磷酸.md) | 葡萄糖-6-磷酸 6C ⇌ 果糖-6-磷酸 6C |
| [R04 果糖-6-磷酸磷酸化](edges/果糖-6-磷酸--果糖-1,6-二磷酸.md) | 果糖-6-磷酸 6C → 果糖-1,6-二磷酸 6C |
| [R05 果糖-1,6-二磷酸水解](edges/果糖-1,6-二磷酸--果糖-6-磷酸.md) | 果糖-1,6-二磷酸 6C → 果糖-6-磷酸 6C |
| [R06 六碳糖裂解](edges/果糖-1,6-二磷酸--磷酸二羟丙酮.md) | 果糖-1,6-二磷酸 6C ⇌ 磷酸二羟丙酮 3C<br>果糖-1,6-二磷酸 6C ⇌ 甘油醛-3-磷酸 3C |
| [R07 磷酸丙糖异构化](edges/磷酸二羟丙酮--甘油醛-3-磷酸.md) | 磷酸二羟丙酮 3C ⇌ 甘油醛-3-磷酸 3C |
| [R08 甘油醛-3-磷酸氧化](edges/甘油醛-3-磷酸--1,3-二磷酸甘油酸.md) | 甘油醛-3-磷酸 3C ⇌ 1,3-二磷酸甘油酸 3C |
| [R09 糖酵解首次合成 ATP](edges/1,3-二磷酸甘油酸--3-磷酸甘油酸.md) | 1,3-二磷酸甘油酸 3C ⇌ 3-磷酸甘油酸 3C |
| [R10 磷酸甘油酸变位](edges/3-磷酸甘油酸--2-磷酸甘油酸.md) | 3-磷酸甘油酸 3C ⇌ 2-磷酸甘油酸 3C |
| [R11 烯醇化酶脱水](edges/2-磷酸甘油酸--磷酸烯醇式丙酮酸.md) | 2-磷酸甘油酸 3C ⇌ 磷酸烯醇式丙酮酸 3C |
| [R12 丙酮酸激酶反应](edges/磷酸烯醇式丙酮酸--丙酮酸.md) | 磷酸烯醇式丙酮酸 3C → 丙酮酸 3C |
| [R18 丙酮酸羧化](edges/丙酮酸--草酰乙酸.md) | 丙酮酸 3C → 草酰乙酸 4C |
| [R19 草酰乙酸生成 PEP](edges/草酰乙酸--磷酸烯醇式丙酮酸.md) | 草酰乙酸 4C → 磷酸烯醇式丙酮酸 3C |

<a id="map-3"></a>

## 三羧酸循环与呼吸链

[Mermaid 源码](diagrams/03-tca-respiration.mmd) · [反应说明](#list-3)

```mermaid
flowchart TD
    A["丙酮酸 3C"] -->|R17 丙酮酸脱氢酶复合体| B["乙酰CoA 2C"]
    A -.->|R17| N["NADH"]
    A -.->|R17| CO["CO₂ 1C"]

    B -->|R20| C["柠檬酸 6C"]
    K["草酰乙酸 4C"] -->|R20 ① 柠檬酸合酶| C
    C <-->|R21 ② 顺乌头酸酶| D["异柠檬酸 6C"]
    D -->|R22 ③ 异柠檬酸脱氢酶| E["α-酮戊二酸 5C"]
    E -->|R23 ④ α-酮戊二酸脱氢酶复合体| F["琥珀酰CoA 4C"]
    F <-->|R24 ⑤ 琥珀酰CoA合成酶| G["琥珀酸 4C"]
    G <-->|R25 ⑥ 琥珀酸脱氢酶| H["延胡索酸 4C"]
    H <-->|R26 ⑦ 延胡索酸酶| I["苹果酸 4C"]
    I <-->|R27 ⑧ 苹果酸脱氢酶| K

    D -.->|R22| N
    D -.->|R22| CO
    E -.->|R23| N
    E -.->|R23| CO
    F -.->|R24| GT["GTP"]
    G -.->|R25| FA["FADH₂"]
    I -.->|R27| N

    N -->|R54| R["呼吸链"]
    FA -->|R55| R
    O["氧气"] -->|R56| R
    R -->|R56| W["水"]
    R -->|R57| P["质子电化学梯度"]
    P -->|R58 ATP合酶| ATP["ATP"]
    GT -->|R59| ATP

    classDef carbon fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef energy fill:#fef3c7,stroke:#d97706,color:#92400e
    classDef hub fill:#fee2e2,stroke:#dc2626,color:#991b1b
    class C,D,E,F,G,H,I,K carbon
    class N,FA,GT,ATP energy
    class A,B hub
```

<a id="list-3"></a>

| 反应说明 | 图中连线 |
| --- | --- |
| [R17 丙酮酸氧化脱羧](edges/丙酮酸--乙酰CoA.md) | 丙酮酸 3C → 乙酰CoA 2C<br>丙酮酸 3C → NADH<br>丙酮酸 3C → CO₂ 1C |
| [R20 柠檬酸合成](edges/乙酰CoA--柠檬酸.md) | 乙酰CoA 2C → 柠檬酸 6C<br>草酰乙酸 4C → 柠檬酸 6C |
| [R21 柠檬酸异构化](edges/柠檬酸--异柠檬酸.md) | 柠檬酸 6C ⇌ 异柠檬酸 6C |
| [R22 异柠檬酸氧化脱羧](edges/异柠檬酸--α-酮戊二酸.md) | 异柠檬酸 6C → α-酮戊二酸 5C<br>异柠檬酸 6C → NADH<br>异柠檬酸 6C → CO₂ 1C |
| [R23 α-酮戊二酸氧化脱羧](edges/α-酮戊二酸--琥珀酰CoA.md) | α-酮戊二酸 5C → 琥珀酰CoA 4C<br>α-酮戊二酸 5C → NADH<br>α-酮戊二酸 5C → CO₂ 1C |
| [R24 琥珀酰CoA 的底物水平磷酸化](edges/琥珀酰CoA--琥珀酸.md) | 琥珀酰CoA 4C ⇌ 琥珀酸 4C<br>琥珀酰CoA 4C → GTP |
| [R25 琥珀酸脱氢](edges/琥珀酸--延胡索酸.md) | 琥珀酸 4C ⇌ 延胡索酸 4C<br>琥珀酸 4C → FADH₂ |
| [R26 延胡索酸水合](edges/延胡索酸--苹果酸.md) | 延胡索酸 4C ⇌ 苹果酸 4C |
| [R27 苹果酸脱氢](edges/苹果酸--草酰乙酸.md) | 苹果酸 4C ⇌ 草酰乙酸 4C<br>苹果酸 4C → NADH |
| [R54 NADH 向呼吸链供电子](edges/NADH--呼吸链.md) | NADH → 呼吸链 |
| [R55 复合体Ⅱ向泛醌供电子](edges/FADH₂--呼吸链.md) | FADH₂ → 呼吸链 |
| [R56 氧还原成水](edges/氧气--呼吸链.md) | 氧气 → 呼吸链<br>呼吸链 → 水 |
| [R57 质子电化学梯度形成](edges/呼吸链--质子电化学梯度.md) | 呼吸链 → 质子电化学梯度 |
| [R58 氧化磷酸化生成 ATP](edges/质子电化学梯度--ATP.md) | 质子电化学梯度 → ATP |
| [R59 GTP 与 ATP 交换磷酸基](edges/GTP--ATP.md) | GTP → ATP |

<a id="map-4"></a>

## 氨基酸的七大代谢入口

[Mermaid 源码](diagrams/04-amino-acids.mmd) · [反应说明](#list-4)

```mermaid
flowchart LR
    A["丙氨酸 3C、半胱氨酸 3C<br/>甘氨酸 2C、丝氨酸 3C<br/>色氨酸 11C、苏氨酸 4C"] -->|R47| P["丙酮酸 3C"]

    B["异亮氨酸 6C、亮氨酸 6C<br/>色氨酸 11C、苏氨酸 4C"] -->|R48| AC["乙酰CoA 2C"]

    C["亮氨酸 6C、赖氨酸 6C<br/>苯丙氨酸 9C、酪氨酸 9C<br/>色氨酸 11C"] -->|R49| AAC["乙酰乙酰CoA 4C 或乙酰乙酸 4C"]

    D["谷氨酸 5C、谷氨酰胺 5C<br/>精氨酸 6C、组氨酸 6C<br/>脯氨酸 5C"] -->|R50| AK["α-酮戊二酸 5C"]

    E["异亮氨酸 6C、蛋氨酸 5C<br/>缬氨酸 5C"] -->|R51| SC["琥珀酰CoA 4C"]

    F["苯丙氨酸 9C、酪氨酸 9C"] -->|R52| FU["延胡索酸 4C"]

    G["天冬氨酸 4C、天冬酰胺 4C"] -->|R53| OA["草酰乙酸 4C"]

    P -->|R18| OA
    P -->|R17| AC
    AK -->|R23| SC
    SC -->|R63| FU
    FU -->|R64| OA

    OA -->|R60| GL["糖异生"]
    GL -->|R60| GS["葡萄糖 6C"]

    AC -->|R61| KE["生酮途径"]
    AAC -->|R61| KE
    KE -->|R61| KT["酮体 4C 或 3C"]

    classDef amino fill:#f3e8ff,stroke:#9333ea,color:#581c87
    classDef glucogenic fill:#fee2e2,stroke:#dc2626,color:#991b1b
    classDef ketogenic fill:#dcfce7,stroke:#16a34a,color:#14532d

    class A,B,C,D,E,F,G amino
    class P,AK,SC,FU,OA,GL,GS glucogenic
    class AC,AAC,KE,KT ketogenic
```

<a id="list-4"></a>

| 反应说明 | 图中连线 |
| --- | --- |
| [R47 氨基酸进入丙酮酸](edges/丙氨酸等--丙酮酸.md) | 丙氨酸 3C、半胱氨酸 3C、甘氨酸 2C、丝氨酸 3C、色氨酸 11C、苏氨酸 4C → 丙酮酸 3C |
| [R48 氨基酸进入乙酰CoA](edges/亮氨酸等--乙酰CoA.md) | 异亮氨酸 6C、亮氨酸 6C、色氨酸 11C、苏氨酸 4C → 乙酰CoA 2C |
| [R49 氨基酸进入四碳生酮产物](edges/赖氨酸等--乙酰乙酰CoA.md) | 亮氨酸 6C、赖氨酸 6C、苯丙氨酸 9C、酪氨酸 9C、色氨酸 11C → 乙酰乙酰CoA 4C 或乙酰乙酸 4C |
| [R50 氨基酸进入 α-酮戊二酸](edges/谷氨酸等--α-酮戊二酸.md) | 谷氨酸 5C、谷氨酰胺 5C、精氨酸 6C、组氨酸 6C、脯氨酸 5C → α-酮戊二酸 5C |
| [R51 氨基酸进入琥珀酰CoA](edges/缬氨酸等--琥珀酰CoA.md) | 异亮氨酸 6C、蛋氨酸 5C、缬氨酸 5C → 琥珀酰CoA 4C |
| [R52 氨基酸进入延胡索酸](edges/苯丙氨酸等--延胡索酸.md) | 苯丙氨酸 9C、酪氨酸 9C → 延胡索酸 4C |
| [R53 氨基酸进入草酰乙酸](edges/天冬氨酸等--草酰乙酸.md) | 天冬氨酸 4C、天冬酰胺 4C → 草酰乙酸 4C |
| [R18 丙酮酸羧化](edges/丙酮酸--草酰乙酸.md) | 丙酮酸 3C → 草酰乙酸 4C |
| [R17 丙酮酸氧化脱羧](edges/丙酮酸--乙酰CoA.md) | 丙酮酸 3C → 乙酰CoA 2C |
| [R23 α-酮戊二酸氧化脱羧](edges/α-酮戊二酸--琥珀酰CoA.md) | α-酮戊二酸 5C → 琥珀酰CoA 4C |
| [R63 琥珀酰CoA 到延胡索酸](edges/琥珀酰CoA--延胡索酸.md) | 琥珀酰CoA 4C → 延胡索酸 4C |
| [R64 延胡索酸到草酰乙酸](edges/延胡索酸--草酰乙酸.md) | 延胡索酸 4C → 草酰乙酸 4C |
| [R60 糖异生的碳流](edges/草酰乙酸--糖异生.md) | 草酰乙酸 4C → 糖异生<br>糖异生 → 葡萄糖 6C |
| [R61 肝脏生成酮体](edges/乙酰CoA--生酮途径.md) | 乙酰CoA 2C → 生酮途径<br>乙酰乙酰CoA 4C 或乙酰乙酸 4C → 生酮途径<br>生酮途径 → 酮体 4C 或 3C |

<a id="map-5"></a>

## 脂肪代谢

[Mermaid 源码](diagrams/05-lipids.mmd) · [反应说明](#list-5)

```mermaid
flowchart TD
    A["甘油三酯 3C + ΣnC"] -->|R31 脂解| B["甘油 3C"]
    A -->|R31 脂解| C["脂肪酸 nC"]

    B -->|R29 甘油激酶 消耗ATP| D["甘油-3-磷酸 3C"]
    D <-->|R28 甘油-3-磷酸脱氢酶| E["磷酸二羟丙酮 3C"]
    E -->|R60| F["糖异生"]
    F -->|R60| G["葡萄糖 6C"]

    C -->|R32 脂酰CoA合成酶| H["脂酰CoA nC"]
    H -->|R33 长链脂酰基经肉碱穿梭| I["线粒体内脂酰CoA nC"]

    subgraph Beta["β-氧化"]
        I -->|R34 ① 脱氢 产生FADH₂| J["烯脂酰CoA nC"]
        J -->|R35 ② 加水| K["β-羟脂酰CoA nC"]
        K -->|R36 ③ 脱氢 产生NADH| L["β-酮脂酰CoA nC"]
        L -->|R37 ④ 硫解| M["乙酰CoA 2C"]
        L -->|R37| N["脂酰CoA (n−2)C"]
        N -->|R37 下一轮| I
    end

    M -->|R62| O["三羧酸循环"]
    M -->|R61| P["酮体合成"]
    M -->|R39 经柠檬酸穿梭| Q["胞质乙酰CoA 2C"]

    subgraph Syn["脂肪酸合成"]
        Q -->|R40 乙酰CoA羧化酶| R["丙二酰CoA 3C"]
        R -->|R41 脂肪酸合酶 消耗NADPH| S["软脂酸 16C"]
    end

    S -.->|R41 属于| C
    H -->|R30 酯化| A
    D -->|R30 提供甘油骨架| A

    classDef hub fill:#fee2e2,stroke:#dc2626,color:#991b1b
    classDef fat fill:#ffedd5,stroke:#ea580c,color:#9a3412
    classDef sugar fill:#dbeafe,stroke:#2563eb,color:#1e3a8a

    class M,Q hub
    class A,C,H,I,J,K,L,N,R,S fat
    class B,D,E,F,G sugar
```

<a id="list-5"></a>

| 反应说明 | 图中连线 |
| --- | --- |
| [R31 甘油三酯水解](edges/甘油三酯--甘油.md) | 甘油三酯 3C + ΣnC → 甘油 3C<br>甘油三酯 3C + ΣnC → 脂肪酸 nC |
| [R29 甘油磷酸化](edges/甘油--甘油-3-磷酸.md) | 甘油 3C → 甘油-3-磷酸 3C |
| [R28 甘油-3-磷酸与糖代谢](edges/磷酸二羟丙酮--甘油-3-磷酸.md) | 甘油-3-磷酸 3C ⇌ 磷酸二羟丙酮 3C |
| [R60 糖异生的碳流](edges/草酰乙酸--糖异生.md) | 磷酸二羟丙酮 3C → 糖异生<br>糖异生 → 葡萄糖 6C |
| [R32 脂肪酸活化](edges/脂肪酸--脂酰CoA.md) | 脂肪酸 nC → 脂酰CoA nC |
| [R33 肉碱穿梭](edges/脂酰CoA--线粒体内脂酰CoA.md) | 脂酰CoA nC → 线粒体内脂酰CoA nC |
| [R34 β-氧化第一步脱氢](edges/线粒体内脂酰CoA--烯脂酰CoA.md) | 线粒体内脂酰CoA nC → 烯脂酰CoA nC |
| [R35 β-氧化第二步水合](edges/烯脂酰CoA--β-羟脂酰CoA.md) | 烯脂酰CoA nC → β-羟脂酰CoA nC |
| [R36 β-氧化第三步脱氢](edges/β-羟脂酰CoA--β-酮脂酰CoA.md) | β-羟脂酰CoA nC → β-酮脂酰CoA nC |
| [R37 β-氧化第四步硫解](edges/β-酮脂酰CoA--乙酰CoA.md) | β-酮脂酰CoA nC → 乙酰CoA 2C<br>β-酮脂酰CoA nC → 脂酰CoA (n−2)C<br>脂酰CoA (n−2)C → 线粒体内脂酰CoA nC |
| [R62 三羧酸循环总览](edges/乙酰CoA--三羧酸循环.md) | 乙酰CoA 2C → 三羧酸循环 |
| [R61 肝脏生成酮体](edges/乙酰CoA--生酮途径.md) | 乙酰CoA 2C → 酮体合成 |
| [R39 柠檬酸穿梭](edges/乙酰CoA--胞质乙酰CoA.md) | 乙酰CoA 2C → 胞质乙酰CoA 2C |
| [R40 丙二酰CoA 合成](edges/乙酰CoA--丙二酰CoA.md) | 胞质乙酰CoA 2C → 丙二酰CoA 3C |
| [R41 软脂酸合成](edges/丙二酰CoA--脂肪酸.md) | 丙二酰CoA 3C → 软脂酸 16C<br>软脂酸 16C → 脂肪酸 nC |
| [R30 甘油三酯合成](edges/甘油-3-磷酸--甘油三酯.md) | 脂酰CoA nC → 甘油三酯 3C + ΣnC<br>甘油-3-磷酸 3C → 甘油三酯 3C + ΣnC |

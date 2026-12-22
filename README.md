# 糖、脂肪与氨基酸代谢

五张 Mermaid 流程图以丙酮酸、乙酰 CoA 和草酰乙酸为线索，串联主要代谢途径。图中省略了部分中间反应和跨膜运输步骤。双向箭头旁的能量变化按分解方向标注。

1. [三大物质代谢总览](diagrams/01-overview.mmd)
2. [糖酵解与糖异生](diagrams/02-glycolysis-gluconeogenesis.mmd)
3. [三羧酸循环与呼吸链](diagrams/03-tca-respiration.mmd)
4. [氨基酸的七大代谢入口](diagrams/04-amino-acids.mmd)
5. [脂肪代谢](diagrams/05-lipids.mmd)

## 三大物质代谢总览

红色节点标出三个代谢枢纽。 [查看源码](diagrams/01-overview.mmd)

```mermaid
flowchart TD
    subgraph S1["糖代谢"]
        A[葡萄糖] -->|己糖激酶 消耗ATP| B[葡萄糖-6-磷酸]
        B -->|葡萄糖-6-磷酸酶| A
        B <--> C[果糖-6-磷酸]
        C -->|PFK-1 消耗ATP| D[果糖-1,6-二磷酸]
        D -->|果糖-1,6-二磷酸酶| C
        D <--> E[磷酸二羟丙酮]
        D <--> F[甘油醛-3-磷酸]
        E <--> F
        F <-->|产生NADH| H[1,3-二磷酸甘油酸]
        H <-->|产生ATP| I[3-磷酸甘油酸]
        I <--> J[2-磷酸甘油酸]
        J <--> K[磷酸烯醇式丙酮酸 PEP]
        K -->|丙酮酸激酶 产生ATP| L[丙酮酸]
        L <-->|乳酸脱氢酶| M[乳酸]
        B <--> N[葡萄糖-1-磷酸]
        N <-->|糖原合成与分解| O[糖原]
        B --> PP[磷酸戊糖途径]
        PP --> NADPH[NADPH]
        PP --> R5P[核糖-5-磷酸]
    end

    subgraph S2["代谢枢纽"]
        L -->|丙酮酸脱氢酶复合体| P[乙酰CoA]
        L -->|丙酮酸羧化酶 消耗ATP| Q[草酰乙酸]
        Q -->|PEP羧激酶 消耗GTP| K
    end

    subgraph S3["三羧酸循环 TCA"]
        P -->|提供2C| R[柠檬酸 6C]
        Q -->|提供4C| R
        R <--> T[异柠檬酸 6C]
        T -->|NADH + CO₂| U[α-酮戊二酸 5C]
        U -->|NADH + CO₂| V[琥珀酰CoA 4C]
        V -->|GTP| W[琥珀酸 4C]
        W -->|FADH₂| X[延胡索酸 4C]
        X <--> Y[苹果酸 4C]
        Y <-->|NADH| Q
    end

    subgraph S4["脂肪代谢"]
        E <--> FA[甘油-3-磷酸]
        GL[甘油] --> FA
        FA --> TG[甘油三酯]
        FC[脂酰CoA] --> TG
        TG -->|脂解| GL
        TG -->|脂解| FF[脂肪酸]
        FF -->|活化| FC
        FC -->|β-氧化| P
        P -->|转运后羧化| MC[丙二酰CoA]
        MC -->|脂肪酸合酶| FF
        NADPH -.->|提供还原力| FF
    end

    subgraph S5["酮体代谢"]
        P --> AC[乙酰乙酰CoA]
        AC --> HM[HMG-CoA]
        HM --> AA[乙酰乙酸]
        AA <--> HB[β-羟丁酸]
        AA --> AT[丙酮]
    end

    subgraph S6["氨基酸代谢"]
        A1[丙氨酸等] --> L
        A2[天冬氨酸等] --> Q
        A3[谷氨酸等] --> U
        A4[缬氨酸等] --> V
        A5[苯丙氨酸等] --> X
        A6[亮氨酸等] --> P
        A7[赖氨酸等] --> AC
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

## 糖酵解与糖异生

红色箭头表示糖酵解的三个不可逆步骤，绿色箭头表示糖异生的绕行反应。 [查看源码](diagrams/02-glycolysis-gluconeogenesis.mmd)

```mermaid
flowchart TD
    A[葡萄糖]
    B[葡萄糖-6-磷酸]
    C[果糖-6-磷酸]
    D[果糖-1,6-二磷酸]
    E[磷酸二羟丙酮]
    F[甘油醛-3-磷酸]
    G[1,3-二磷酸甘油酸]
    H[3-磷酸甘油酸]
    I[2-磷酸甘油酸]
    J[磷酸烯醇式丙酮酸]
    K[丙酮酸]
    L[草酰乙酸]

    A -->|① 己糖激酶| B
    B -->|葡萄糖-6-磷酸酶| A
    B <-->|② 磷酸葡萄糖异构酶| C
    C -->|③ 磷酸果糖激酶-1| D
    D -->|果糖-1,6-二磷酸酶| C
    D <-->|④ 醛缩酶| E
    D <-->|④ 醛缩酶| F
    E <-->|⑤ 磷酸丙糖异构酶| F
    F <-->|⑥ 甘油醛-3-磷酸脱氢酶| G
    G <-->|⑦ 磷酸甘油酸激酶| H
    H <-->|⑧ 磷酸甘油酸变位酶| I
    I <-->|⑨ 烯醇化酶| J
    J -->|⑩ 丙酮酸激酶| K
    K -->|丙酮酸羧化酶| L
    L -->|PEP羧激酶| J

    classDef key fill:#fee2e2,stroke:#dc2626,stroke-width:2px,color:#991b1b
    classDef bypass fill:#dcfce7,stroke:#16a34a,color:#14532d
    class A,C,J,K key
    class L bypass

    linkStyle 0,3,12 stroke:#dc2626,stroke-width:3px
    linkStyle 1,4,13,14 stroke:#16a34a,stroke-width:3px
```

## 三羧酸循环与呼吸链

虚线指向相应反应产生的还原当量、GTP 或二氧化碳。 [查看源码](diagrams/03-tca-respiration.mmd)

```mermaid
flowchart TD
    A[丙酮酸 3C] -->|丙酮酸脱氢酶复合体| B[乙酰CoA 2C]
    A -.-> N[NADH]
    A -.-> CO[CO₂]

    B --> C[柠檬酸 6C]
    K[草酰乙酸 4C] -->|① 柠檬酸合酶| C
    C <-->|② 顺乌头酸酶| D[异柠檬酸 6C]
    D -->|③ 异柠檬酸脱氢酶| E[α-酮戊二酸 5C]
    E -->|④ α-酮戊二酸脱氢酶复合体| F[琥珀酰CoA 4C]
    F <-->|⑤ 琥珀酰CoA合成酶| G[琥珀酸 4C]
    G <-->|⑥ 琥珀酸脱氢酶| H[延胡索酸 4C]
    H <-->|⑦ 延胡索酸酶| I[苹果酸 4C]
    I <-->|⑧ 苹果酸脱氢酶| K

    D -.-> N
    D -.-> CO
    E -.-> N
    E -.-> CO
    F -.-> GT[GTP]
    G -.-> FA[FADH₂]
    I -.-> N

    N --> R[呼吸链]
    FA --> R
    O[氧气] --> R
    R --> W[水]
    R --> P[质子电化学梯度]
    P -->|ATP合酶| ATP[ATP]
    GT --> ATP

    classDef carbon fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef energy fill:#fef3c7,stroke:#d97706,color:#92400e
    classDef hub fill:#fee2e2,stroke:#dc2626,color:#991b1b
    class C,D,E,F,G,H,I,K carbon
    class N,FA,GT,ATP energy
    class A,B hub
```

## 氨基酸的七大代谢入口

同一种氨基酸可以有多个代谢去向。图中汇总了不同物种的途径，尤其是苏氨酸的代谢存在物种差异。 [查看源码](diagrams/04-amino-acids.mmd)

```mermaid
flowchart LR
    A["丙氨酸、半胱氨酸<br/>甘氨酸、丝氨酸<br/>色氨酸、苏氨酸"] --> P[丙酮酸]

    B["异亮氨酸、亮氨酸<br/>色氨酸、苏氨酸"] --> AC[乙酰CoA]

    C["亮氨酸、赖氨酸<br/>苯丙氨酸、酪氨酸<br/>色氨酸"] --> AAC[乙酰乙酰CoA或乙酰乙酸]

    D["谷氨酸、谷氨酰胺<br/>精氨酸、组氨酸<br/>脯氨酸"] --> AK[α-酮戊二酸]

    E["异亮氨酸、蛋氨酸<br/>苏氨酸、缬氨酸"] --> SC[琥珀酰CoA]

    F["苯丙氨酸、酪氨酸"] --> FU[延胡索酸]

    G["天冬氨酸、天冬酰胺"] --> OA[草酰乙酸]

    P --> OA
    P --> AC
    AK --> SC
    SC --> FU
    FU --> OA

    OA --> GL[糖异生]
    GL --> GS[葡萄糖]

    AC --> KE[生酮途径]
    AAC --> KE
    KE --> KT[酮体]

    classDef amino fill:#f3e8ff,stroke:#9333ea,color:#581c87
    classDef glucogenic fill:#fee2e2,stroke:#dc2626,color:#991b1b
    classDef ketogenic fill:#dcfce7,stroke:#16a34a,color:#14532d

    class A,B,C,D,E,F,G amino
    class P,AK,SC,FU,OA,GL,GS glucogenic
    class AC,AAC,KE,KT ketogenic
```

## 脂肪代谢

沿甘油和脂肪酸两条支路分别追踪甘油三酯分解后的碳骨架。 [查看源码](diagrams/05-lipids.mmd)

```mermaid
flowchart TD
    A[甘油三酯] -->|脂解| B[甘油]
    A -->|脂解| C[脂肪酸]

    B -->|甘油激酶 消耗ATP| D[甘油-3-磷酸]
    D <-->|甘油-3-磷酸脱氢酶| E[磷酸二羟丙酮]
    E --> F[糖异生]
    F --> G[葡萄糖]

    C -->|脂酰CoA合成酶| H[脂酰CoA]
    H -->|长链脂酰基经肉碱穿梭| I[线粒体内脂酰CoA]

    subgraph Beta["β-氧化"]
        I -->|① 脱氢 产生FADH₂| J[烯脂酰CoA]
        J -->|② 加水| K[β-羟脂酰CoA]
        K -->|③ 脱氢 产生NADH| L[β-酮脂酰CoA]
        L -->|④ 硫解| M[乙酰CoA]
        L --> N[缩短2C的脂酰CoA]
        N --> I
    end

    M --> O[三羧酸循环]
    M --> P[酮体合成]
    M -->|经柠檬酸穿梭| Q[胞质乙酰CoA]

    subgraph Syn["脂肪酸合成"]
        Q -->|乙酰CoA羧化酶| R[丙二酰CoA]
        R -->|脂肪酸合酶 消耗NADPH| S[软脂酸 16C]
    end

    S --> C
    H -->|酯化| A
    D -->|提供甘油骨架| A

    classDef hub fill:#fee2e2,stroke:#dc2626,color:#991b1b
    classDef fat fill:#ffedd5,stroke:#ea580c,color:#9a3412
    classDef sugar fill:#dbeafe,stroke:#2563eb,color:#1e3a8a

    class M,Q hub
    class A,C,H,I,J,K,L,N,R,S fat
    class B,D,E,F,G sugar
```

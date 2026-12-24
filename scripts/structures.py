"""Run from repository root with Python + RDKit to regenerate molecular diagrams."""
from pathlib import Path
from xml.sax.saxutils import escape
import course_figures
from rdkit import Chem
from rdkit.Chem.Draw import rdMolDraw2D

# Connectivity diagrams. Stereochemical markers are included where useful.
data = """
葡萄糖 glu O=CC(O)C(O)C(O)C(O)CO
葡萄糖-6-磷酸 g6p O=CC(O)C(O)C(O)C(O)COP(=O)(O)O
果糖-6-磷酸 f6p OCC(=O)C(O)C(O)C(O)COP(=O)(O)O
果糖-1,6-二磷酸 fbp OP(=O)(O)OCC(=O)C(O)C(O)C(O)COP(=O)(O)O
磷酸二羟丙酮 dhap OCC(=O)COP(=O)(O)O
甘油醛-3-磷酸 gap O=CC(O)COP(=O)(O)O
1,3-二磷酸甘油酸 bpg OP(=O)(O)OC(=O)C(O)COP(=O)(O)O
3-磷酸甘油酸 pg3 OC(=O)C(O)COP(=O)(O)O
2-磷酸甘油酸 pg2 OC(=O)C(OP(=O)(O)O)CO
磷酸烯醇式丙酮酸 pep C=C(OP(=O)(O)O)C(=O)O
丙酮酸 pyr CC(=O)C(=O)O
乳酸 lac C[C@H](O)C(=O)O
葡萄糖-1-磷酸 g1p OCC1OC(OP(=O)(O)O)C(O)C(O)C1O
UDP-葡萄糖 udpg OCC1OC(OP(=O)(O)OP(=O)(O)O[8*])C(O)C(O)C1O
糖原 glyc [1*]OC1C(O)C(O)C(O[2*])OC1CO
6-磷酸葡糖酸内酯 lactone O=C1OC(COP(=O)(O)O)C(O)C(O)C1O
6-磷酸葡糖酸 pg6 OC(=O)C(O)C(O)C(O)C(O)COP(=O)(O)O
核酮糖-5-磷酸 ru5p OCC(=O)C(O)C(O)COP(=O)(O)O
核糖-5-磷酸 r5p O=CC(O)C(O)C(O)COP(=O)(O)O
乙酰CoA ac CC(=O)S[3*]
草酰乙酸 oaa OC(=O)CC(=O)C(=O)O
柠檬酸 cit OC(=O)CC(O)(C(=O)O)CC(=O)O
顺乌头酸 acon OC(=O)C/C(C(=O)O)=C/C(=O)O
异柠檬酸 iso OC(=O)CC(C(=O)O)C(O)C(=O)O
α-酮戊二酸 akg OC(=O)CCC(=O)C(=O)O
琥珀酰CoA sucCoA OC(=O)CCC(=O)S[3*]
琥珀酸 suc OC(=O)CCC(=O)O
延胡索酸 fum OC(=O)/C=C/C(=O)O
苹果酸 mal OC(=O)C[C@H](O)C(=O)O
甘油-3-磷酸 g3p OCC(O)COP(=O)(O)O
甘油 gol OCC(O)CO
磷脂酸 pa [1*]C(=O)OCC(OC(=O)[2*])COP(=O)(O)O
1,2-甘油二酯 dag [1*]C(=O)OCC(OC(=O)[2*])CO
甘油三酯 tag [1*]C(=O)OCC(OC(=O)[2*])COC(=O)[4*]
脂肪酸 fa [5*]C(=O)O
脂酰CoA fac [5*]CCC(=O)S[3*]
脂酰肉碱 car [5*]C(=O)OC(CC(=O)[O-])C[N+](C)(C)C
烯脂酰CoA en [5*]/C=C/C(=O)S[3*]
β-羟脂酰CoA hy [5*][C@H](O)CC(=O)S[3*]
β-酮脂酰CoA keto [5*]C(=O)CC(=O)S[3*]
脂酰CoA（缩短两碳） short [5*]C(=O)S[3*]
丙二酰CoA mco OC(=O)CC(=O)S[3*]
软脂酸 pal CCCCCCCCCCCCCCCC(=O)O
乙酰乙酰CoA aac CC(=O)CC(=O)S[3*]
HMG-CoA hmg OC(=O)CC(C)(O)CC(=O)S[3*]
乙酰乙酸 aa CC(=O)CC(=O)O
β-羟丁酸 bhb C[C@H](CC(=O)O)O
丙酮 ace CC(=O)C
丙酰CoA prop CCC(=O)S[3*]
D-甲基丙二酰CoA mm OC(=O)[C@H](C)C(=O)S[3*]
L-甲基丙二酰CoA mml OC(=O)[C@@H](C)C(=O)S[3*]
CO₂ co2 O=C=O
氧气 o2 O=O
水 water [H]O[H]
质子 h [H+]
碳酸氢根 bicarbonate OC(=O)[O-]
焦磷酸 ppi OP(=O)(O)OP(=O)(O)O
辅酶A coa [9*]C(=O)NCCC(=O)NCCS
AMP amp [6*]OP(=O)(O)O
NADP⁺ nadp [5*][n+]1cc(C(N)=O)ccc1
无机磷酸 pi OP(=O)(O)O
ATP atp [6*]OP(=O)(O)OP(=O)(O)OP(=O)(O)O
ADP adp [6*]OP(=O)(O)OP(=O)(O)O
GTP gtp [7*]OP(=O)(O)OP(=O)(O)OP(=O)(O)O
GDP gdp [7*]OP(=O)(O)OP(=O)(O)O
NADH nadh [5*]N1C=C(C(N)=O)CC=C1
NADPH nadph [5*]N1C=C(C(N)=O)CC=C1
NAD⁺ nad [5*][n+]1cc(C(N)=O)ccc1
泛醌（Q） q COC1=C(OC)C(=O)C(C)=C([5*])C1=O
泛醇（QH₂） qh COc1c(OC)c(O)c(C)c([5*])c1O
FAD fad Cc1cc2nc3c(=O)[nH]c(=O)nc3n([5*])c2cc1C
FADH₂ fadh Cc1cc2Nc3c(=O)[nH]c(=O)[nH]c3N([5*])c2cc1C
"""
amino = """
丙氨酸 ala C
半胱氨酸 cys CS
甘氨酸 gly -
丝氨酸 ser CO
色氨酸 trp Cc1c[nH]c2ccccc12
苏氨酸 thr [C@H](O)C
亮氨酸 leu CC(C)C
赖氨酸 lys CCCCN
苯丙氨酸 phe Cc1ccccc1
酪氨酸 tyr Cc1ccc(O)cc1
异亮氨酸 ile [C@@H](C)CC
蛋氨酸 met CCSC
缬氨酸 val C(C)C
天冬氨酸 asp CC(=O)O
天冬酰胺 asn CC(=O)N
谷氨酸 glt CCC(=O)O
谷氨酰胺 gln CCC(=O)N
精氨酸 arg CCCNC(=N)N
组氨酸 his Cc1cnc[nH]1
脯氨酸 pro ring
"""
for line in amino.strip().splitlines():
    name, key, side = line.split()
    smiles = {'-':'NCC(=O)O','ring':'N1CCC[C@H]1C(=O)O'}.get(side, f'N[C@@H]({side})C(=O)O')
    data += f'{name} {key} {smiles}\n'

labels = {1:'R1',2:'R2',3:'CoA',4:'R3',5:'R',6:'Ado',7:'Guo',8:'Urd',9:'R'}
for line in data.strip().splitlines():
    name,key,smiles = line.split()
    mol = Chem.MolFromSmiles(smiles, sanitize=True)
    assert mol, key
    if key in "oaa cit acon iso akg sucCoA suc fum mal".split():
        # Match the carboxylates used in chapter 6, pp. 82–90.
        for (idx,) in mol.GetSubstructMatches(Chem.MolFromSmarts("[OH1;$([OH1]C=O)]")):
            atom = mol.GetAtomWithIdx(idx)
            atom.SetFormalCharge(-1)
            atom.SetNoImplicit(True)
        Chem.SanitizeMol(mol)
    if key == 'water':
        mol = Chem.AddHs(mol)
    for atom in mol.GetAtoms():
        if not atom.GetAtomicNum():
            atom.SetProp('atomLabel',labels[atom.GetIsotope()])
    draw = rdMolDraw2D.MolDraw2DSVG(320,154)
    opt = draw.drawOptions()
    opt.padding = .09
    opt.fixedBondLength = 37
    opt.maxFontSize = 21
    opt.bondLineWidth = 2
    opt.updateAtomPalette({6:(.09,.21,.27),8:(.78,.19,.16),7:(.1,.3,.72),16:(.62,.38,.04),15:(.55,.24,.64)})
    draw.DrawMolecule(mol)
    draw.FinishDrawing()
    svg = draw.GetDrawingText().replace('iso-8859-1','UTF-8').replace("height='154px'", "height='186px'").replace('320 154','320 186')
    title = {'amp':'AMP · Ado 代表腺苷','coa':'辅酶A · 末端巯基','udpg':'UDP-葡萄糖 · Urd 代表尿苷','glyc':'糖原 · 主链葡萄糖残基','gtp':'GTP · Guo 代表鸟苷','gdp':'GDP · Guo 代表鸟苷','atp':'ATP · Ado 代表腺苷','adp':'ADP · Ado 代表腺苷','hy':'L-3-羟脂酰CoA','en':'反式 Δ²-烯脂酰CoA'}.get(key,name)
    if key in ('fad','fadh','nad','nadh','nadp','nadph'):
        title += ' · 氧化还原中心'
    svg = svg.replace('</svg>',f'<text x="160" y="172" font-family="sans-serif" font-size="16" text-anchor="middle" fill="#12675f">{escape(title)}</text></svg>').replace("height='154.0'", "height='186.0'")
    Path('assets/structures',key+'.svg').write_text(svg)

# Markdown and its indexes are maintained separately by npm run sync.
course_figures.generate()

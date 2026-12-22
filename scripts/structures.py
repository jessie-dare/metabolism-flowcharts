"""Run from repository root with Python + RDKit to regenerate molecular diagrams."""
from pathlib import Path
from xml.sax.saxutils import escape
import re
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

names = {}
labels = {1:'R1',2:'R2',3:'CoA',4:'R3',5:'R',6:'Ado',7:'Guo',8:'Urd'}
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
    title = {'udpg':'UDP-葡萄糖 · Urd 代表尿苷','glyc':'糖原 · 主链葡萄糖残基','gtp':'GTP · Guo 代表鸟苷','gdp':'GDP · Guo 代表鸟苷','atp':'ATP · Ado 代表腺苷','adp':'ADP · Ado 代表腺苷','hy':'L-3-羟脂酰CoA','en':'反式 Δ²-烯脂酰CoA'}.get(key,name)
    if key in ('fad','fadh','nad','nadh','nadph'):
        title += ' · 氧化还原中心'
    svg = svg.replace('</svg>',f'<text x="160" y="172" font-family="sans-serif" font-size="16" text-anchor="middle" fill="#12675f">{escape(title)}</text></svg>').replace("height='154.0'", "height='186.0'")
    Path('assets/structures',key+'.svg').write_text(svg)
    names[key]=name

# Each line follows the carbon skeleton or principal redox pair in R01–R64.
reactions = """
glu-ring g6p-ring
g6p-ring glu-ring
g6p-ring f6p-ring
f6p-ring fbp-ring
fbp-ring f6p-ring
fbp dhap gap
dhap gap
gap bpg
bpg pg3
pg3 pg2
pg2 pep
pep pyr
pyr lac
g6p-ring g1p-ring
g1p-ring udpg glyc
g6p lactone pg6 ru5p co2 r5p
pyr ac co2
pyr oaa
oaa pep co2
ac oaa cit
cit acon iso
iso akg co2
akg sucCoA co2
sucCoA suc gtp
suc fum
fum mal
mal oaa
dhap g3p
gol g3p
g3p pa dag tag
tag gol fa
fa fac
fac car
fac en
en hy
hy keto
keto ac short
fac ac
ac oaa cit
ac mco
ac mco pal co2
ac aac
aac ac hmg
hmg aa ac
aa bhb
aa ace co2
ala akg pyr glt
leu ac aa
phe tyr aa fum co2
gln glt akg
prop mm mml sucCoA
phe tyr fum aa co2
asp akg oaa glt
nadh q nad qh
fadh q fad qh
o2 water
gradient
adp pi atp water
gtp adp gdp atp
pyr oaa pep glu
ac aa bhb ace
ac oaa cit co2
sucCoA suc fum
fum mal oaa
""".strip().splitlines()
assert len(reactions)==64
course_figures.generate()
nodes = {v:k for k,v in names.items()}
names['gradient']='质子跨膜转运'
for key in ('glu','g6p','g1p','f6p','fbp'):
    names[key+'-ring']=names[key]+'环式'
    nodes[names[key]]=key+'-ring '+key if key!='g1p' else 'g1p-ring'
nodes.update({
    '三羧酸循环':'ac oaa cit','呼吸链':'nadh fadh q o2','生酮途径':'aa bhb ace',
    '乙酰乙酰CoA 或乙酰乙酸':'aac aa','磷酸戊糖途径':'g6p ru5p r5p',
    '糖异生':'pyr oaa pep glu','线粒体内脂酰CoA':'fac','胞质乙酰CoA':'ac',
    '脂酰CoA (n−2)C':'short','质子电化学梯度':'gradient','酮体 或':'aa bhb ace',
    '酮体合成':'ac aa bhb ace',
})
for path in Path('nodes').glob('*、*.md'):
    nodes[path.stem]=' '.join(nodes[n] for n in path.stem.split('、'))

def figures(keys):
    keys=keys.split()
    imgs='\n'.join(f'![{names[k]}结构示意图](../assets/structures/{k}.svg)' for k in keys)
    notes=[]
    if any(k.endswith('-ring') for k in keys):
        notes.append('环式以 α 型为例，紫色 P 表示磷酸基。')
    if set(keys).intersection('oaa cit acon iso akg sucCoA suc fum mal'.split()):
        notes.append('循环中间物的羧基按课件画作 COO⁻。')
    if set(keys).intersection('glu g6p f6p fbp ru5p r5p'.split()):
        notes.append('部分糖以开链式表示，便于比较碳骨架。')
    if 'glyc' in keys:
        notes.append('R1、R2 表示主链两侧相邻残基，未画出分支。')
    if set(keys).intersection('nadh nad nadph fad fadh q qh'.split()):
        notes.append('R 省略其余基团，仅展示参与氧化还原的部分。')
    if set(keys).intersection('fac hy keto short fa tag pa dag car en'.split()):
        notes.append('R 或带编号的 R 表示烃链，各图链长可不同。')
    if 'nadph' in keys:
        notes.append('NADPH 比 NADH 多出的磷酸基位于腺苷核糖的 2′ 位，未在图中展开。')
    if 'mm' in keys:
        notes.append('虚楔线指向纸面后方，实楔线指向前方。两种构型的碳数相同。')
    if 'gradient' in keys:
        notes.append('橙色箭头表示 H⁺ 从基质泵向膜间隙，绿色箭头表示 H⁺ 经 ATP 合酶回流。图中数量不表示转运比例。')
    if not all(k.endswith('-ring') or k in ('gradient','co2','o2','water') for k in keys):
        notes.append('图示主要连接关系，省略部分立体信息与电荷。')
    return '## 结构示意\n\n'+imgs+'\n\n*'+''.join(notes)+'*\n\n' if notes else '## 结构示意\n\n'+imgs+'\n\n'

def insert(path,marker,keys):
    source=path.read_text()
    assert marker in source
    source=re.sub(r'## 结构示意\n\n.*?(?='+marker+')','',source,flags=re.S)
    block=figures(keys)
    if path.parent.name == 'nodes':
        # Derive lecture references from linked reaction pages, including aliases.
        refs = []
        for reaction in re.findall(r'\[(R\d+) ·',source):
            text = Path('reactions',reaction+'.md').read_text()
            for ref in re.findall(r'^- 《.+$',text,re.M):
                if ref not in refs:
                    refs.append(ref)
        if path.stem in {'NADH','NADPH','FADH₂'}:
            refs.insert(0,'- 《4 维生素与辅酶》第 '+('14' if path.stem=='FADH₂' else '15')+' 页')
        source=source.split('\n## 课件索引')[0].rstrip()+'\n'
        if refs:
            source+='\n## 课件索引\n\n'+'\n'.join(dict.fromkeys(refs))+'\n'
    path.write_text(source.replace(marker,block+marker))

for i,keys in enumerate(reactions,1):
    insert(Path(f'reactions/R{i:02}.md').resolve(),'## 对应连线',keys)
for path in Path('nodes').glob('*.md'):
    if path.stem!='README':
        insert(path,'## 相关反应与途径',nodes[path.stem.removesuffix('等')])

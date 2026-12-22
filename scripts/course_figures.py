"""Original SVG schematics following the lecture's ring and transport conventions."""
from pathlib import Path
from xml.sax.saxutils import escape

INK = "#163544"
TEAL = "#08665f"
RED = "#b12d24"
P = "#723ba8"


def label(x, y, text, color=INK, size=15, anchor="middle"):
    return (f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" '
            f'text-anchor="{anchor}">{escape(text)}</text>')


def line(x, y, u, v, width=2, color=INK):
    return f'<path d="M{x} {y} L{u} {v}" stroke="{color}" stroke-width="{width}"/>'


def save(key, title, parts):
    Path("assets/structures", key + ".svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="186" '
        'viewBox="0 0 320 186" font-family="sans-serif">\n'
        f'<title>{escape(title)}</title>\n<rect width="320" height="186" fill="white"/>\n'
        + "\n".join(parts) + "\n" + label(160, 172, title, TEAL, 16) + "\n</svg>\n"
    )


def ring(key, title, fructose=False, p1=False, p6=False):
    # D sugars, alpha anomers. Hydrogens on the ring carbons are implicit.
    if fructose:
        points = [(236, 65), (199, 106), (121, 106), (84, 65), (160, 44)]
        substituents = [-1, 1, -1, 1]
    else:
        points = [(236, 78), (200, 106), (118, 106), (82, 78), (118, 50), (200, 50)]
        substituents = [-1, -1, 1, -1, 1]
    parts = [line(*a, *b, 4 if i == 1 else 2)
             for i, (a, b) in enumerate(zip(points, points[1:] + points[:1]))]
    x, y = points[-1]
    parts += [f'<circle cx="{x}" cy="{y}" r="10" fill="white"/>', label(x, y+6, "O", RED, 18)]
    for i, ((x, y), sign) in enumerate(zip(points, substituents)):
        group = "OH"
        if i == len(substituents)-1:
            group = "P–O–CH₂" if p6 else "CH₂OH"
        elif i == 0 and not fructose and p1:
            group = "O–P"
        # Place the bond directly under the carbon (or the bridging O at C1).
        parts.append(line(x,y,x,y-20*sign))
        if group == "P–O–CH₂":
            parts.append(label(x-6,y-25,"P–O–",P,15,"end"))
            parts.append(label(x-5,y-25,"CH₂",P,15,"start"))
        elif group == "CH₂OH":
            parts.append(label(x-5,y-25,group,RED,15,"start"))
        else:
            parts.append(label(x-6,y-30*sign+5,group,P if "P" in group else RED,15,"start"))
    if fructose:
        parts += [line(236,65,236,45), label(231,35,"CH₂–O–P" if p1 else "CH₂OH",P if p1 else RED,15,"start")]
    save(key, title, parts)


def generate():
    ring("glu-ring", "α-D-葡萄糖")
    ring("g6p-ring", "α-D-葡萄糖-6-磷酸", p6=True)
    ring("g1p-ring", "α-D-葡萄糖-1-磷酸", p1=True)
    ring("f6p-ring", "α-D-果糖-6-磷酸", True, p6=True)
    ring("fbp-ring", "α-D-果糖-1,6-二磷酸", True, True, True)
    parts = [label(12, 23, "膜间隙", TEAL, 14, "start"),
             label(12, 144, "基质", TEAL, 14, "start"),
             '<rect x="8" y="65" width="304" height="36" rx="6" fill="#dcefed"/>',
             label(30,88,"内膜",TEAL,14)]
    for x, name in [(85,"I"),(145,"III"),(205,"IV")]:
        parts += [f'<rect x="{x-23}" y="57" width="46" height="52" rx="8" fill="#215365"/>',
                  label(x-9,89,name,"white"),line(x+9,124,x+9,42,3,"#cf6a30"),
                  f'<path d="M{x+3} 45 l6 -10 6 10Z" fill="#cf6a30"/>']
    for x in range(85,301,38):
        parts.append(label(x,23,"H⁺",RED))
    parts += [label(270,88,"ATP 合酶",TEAL,12),line(270,35,270,70,3,TEAL),
              line(270,94,270,118,3,TEAL),'<path d="M264 115 l6 10 6 -10Z" fill="#08665f"/>',
              label(270,144,"H⁺",RED)]
    save("gradient", "呼吸链泵出质子，ATP 合酶介导回流", parts)

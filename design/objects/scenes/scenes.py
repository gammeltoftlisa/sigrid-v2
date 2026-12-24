# The tools at work, each on white cloth seen from above, written into Skiss's "I bruk" section.
# Rules are in ../GUIDE.md. Run: python3 scenes.py
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from lib import *
src = open(SKISS).read()
SC = []

def scissors_scene(key, tool, name, desc, label, teeth=False):
    D = 8.0; T = lambda s: s / D
    m = noshadow(reid(tile(src, tool), '_' + key))
    m = re.sub(r'<path d="\{\{gl0\}\}".*?</path>', '', m, flags=re.S)
    mk = f'<mask id="{key}Lo" maskUnits="userSpaceOnUse" x="-200" y="-200" width="600" height="600"><rect x="-200" y="-200" width="600" height="600" fill="#fff"/><g transform="rotate(-58 76 64)"><rect x="79" y="-100" width="200" height="300" fill="#000"/></g></mask>'
    m = re.sub(r'(<g class="a" style="animation: cutB 4.2s infinite[^"]*")', r'\1 mask="url(#' + key + 'Lo)"', m)
    m = mk + m
    m = m.replace('animation: cutB 4.2s infinite', f'animation: {key}B {D}s linear infinite').replace('animation: cutA 4.2s infinite', f'animation: {key}A {D}s linear infinite')
    O = (76, 64); ang = math.radians(-58); u = (math.cos(ang), math.sin(ang)); nrm = (-u[1], u[0])
    sc = 0.5; R = 22; step = 16
    S = (52, 110); L = (110 - 20) / -u[1]; E = (S[0] + u[0] * L, S[1] + u[1] * L)
    at = lambda d: (S[0] + u[0] * d, S[1] + u[1] * d)
    n = math.ceil(L / step)
    mv, bA, bB, cut = [], [], [], []
    t = 0.4; d0 = -R
    mv += [(0, tr(*at(d0))), (T(t), tr(*at(d0)))]; bA += [(0, 'transform:rotate(-9deg)')]; bB += [(0, 'transform:rotate(9deg)')]; cut += [(0, 'stroke-dashoffset:100'), (T(t), 'stroke-dashoffset:100')]
    reach = 0
    for k in range(n):
        p = -R + k * step
        mv += [(T(t + .32), tr(*at(p)))]; bA += [(T(t), 'transform:rotate(-9deg)'), (T(t + .32), 'transform:rotate(-9deg)')]; bB += [(T(t), 'transform:rotate(9deg)'), (T(t + .32), 'transform:rotate(9deg)')]
        cut += [(T(t + .32), f'stroke-dashoffset:{f(100 * (1 - reach / L))}')]
        reach = min(L, p + R)
        t += .32; bA += [(T(t + .34), 'transform:rotate(-.4deg)')]; bB += [(T(t + .34), 'transform:rotate(.4deg)')]; mv += [(T(t + .34), tr(*at(p)))]
        cut += [(T(t + .34), f'stroke-dashoffset:{f(100 * (1 - reach / L))}')]; t += .34
    tc = t
    # the scissors open and glide back to where they start; the cut-off piece slides away, rests, and comes back
    bA += [(T(tc + .3), 'transform:rotate(-9deg)'), (1, 'transform:rotate(-9deg)')]; bB += [(T(tc + .3), 'transform:rotate(9deg)'), (1, 'transform:rotate(9deg)')]
    mv += [(T(tc + .3), tr(*at(-R + (n - 1) * step - 6))), (T(tc + 1.4), tr(*at(d0))), (1, tr(*at(d0)))]
    cut += [(T(D - .06), 'stroke-dashoffset:0'), (T(D - .05), 'stroke-dashoffset:100'), (1, 'stroke-dashoffset:100')]
    off = (nrm[0] * 8, nrm[1] * 8)
    oc = [(0, tr(0, 0)), (T(tc + .4), tr(0, 0)), (T(tc + 1.4), tr(*off)), (T(D - 1.1), tr(*off)), (T(D - .1), tr(0, 0)), (1, tr(0, 0))]
    swap = [(0, 'visibility:visible'), (T(tc), 'visibility:visible'), (T(tc + .01), 'visibility:hidden'), (T(D - .05), 'visibility:hidden'), (T(D - .04), 'visibility:visible')]
    swap2 = [(0, 'visibility:hidden'), (T(tc), 'visibility:hidden'), (T(tc + .01), 'visibility:visible'), (T(D - .05), 'visibility:visible'), (T(D - .04), 'visibility:hidden')]
    # the edge the blades leave: straight, or toothed for pinking shears
    def edge(a, b):
        if not teeth: return [a, b]
        o = []; Lb = math.hypot(b[0] - a[0], b[1] - a[1]); k = int(Lb / 2.6)
        for i in range(k + 1):
            q = lerp(a, b, i / k); h = 0.9 if i % 2 else -0.9
            o.append((q[0] + nrm[0] * h, q[1] + nrm[1] * h))
        return o
    ed = edge(S, E)
    left = [(14, 20), E] + ed[::-1][1:-1] + [S, (14, 110)]
    right = [E, (146, 20), (146, 110), S] + ed[1:-1]
    chalk = f'<path d="{poly([S, E], False)}" style="{CHALK}"/>'
    cutl = f'<path d="{poly(ed, False)}" pathLength="100" style="{CUT};stroke-dasharray:100 100;animation:{key}C {D}s linear infinite"/>'
    tool_g = lit(f'<g class="a" style="animation:{key}M {D}s linear infinite">{place(m, (0, 0), O, sc)}</g>')
    inner = (f'<g style="animation:{key}W {D}s step-end infinite">{cloth(poly([(14,20),(146,20),(146,110),(14,110)]))}{chalk}{cutl}</g>'
             f'<g style="animation:{key}V {D}s step-end infinite">{cloth(poly(left))}<g class="a" style="animation:{key}O {D}s linear infinite">{cloth(poly(right), 1.3)}</g></g>' + tool_g)
    style = kf(key + 'M', mv) + kf(key + 'A', bA) + kf(key + 'B', bB) + kf(key + 'C', cut) + kf(key + 'O', oc) + kf(key + 'W', swap) + kf(key + 'V', swap2)
    SC.append(figure(label, name, desc, inner, style, round(tc + 2, 2)))

scissors_scene('u1', 'Sax', 'Klippa med sax', 'Saxen klipper längs kritlinjen, ett klipp i taget: bladen öppnas, saxen skjuts fram och bladen sluts. Snittet följer bakom dem. När linjen är klippt glider den avklippta biten undan, och båda kanterna är raka.', 'Sax som klipper längs en kritlinje')
scissors_scene('u2', 'Zigzagsax', 'Klippa med zigzagsax', 'Zigzagsaxen klipper på samma sätt, klipp för klipp längs linjen. Kanten den lämnar är tandad på båda bitarna, och den fransar sig inte.', 'Zigzagsax som klipper en tandad kant', teeth=True)


# ---------- pinning: two layers, the pins go in one after another, straight across the edge, heads over the edge
def pin_scene():
    key = 'u3'; D = 9.0; T = lambda x: x / D
    pin = tool(src, 'Knappnål', key)
    tip, deg, sc = (127.6, 91.1), 33.1, 0.45
    edge = 30; xs = [40, 80, 120]; A, B, end = 42, 53, 76   # the tip goes under at A, up at B, ends at `end`
    lay = cloth(poly([(14, edge + .8), (146, edge + .8), (146, 110), (14, 110)])) + cloth(poly([(14.6, edge), (145.4, edge), (145.4, 108.6), (14.6, 108.6)]), .5)
    seam = f'<path d="M20 {(A + B) / 2} H140" style="{CHALK}"/>'
    g, st = '', ''
    for i, x in enumerate(xs):
        t0 = .6 + i * 1.9
        k = f'{key}p{i}'
        mv = [(0, tr(x, A - 64)), (T(t0), tr(x, A - 64)), (T(t0 + .55), tr(x, A)), (T(t0 + .75), tr(x, A)), (T(t0 + 1.45), tr(x, end)),
              (T(D - 1.3 + i * .12), tr(x, end)), (T(D - .7 + i * .12), tr(x, A - 64)), (1, tr(x, A - 64))]
        st += kf(k, mv)
        # the pin's middle is under the cloth between A and B: a mask fixed to the cloth
        g += (f'<mask id="{k}m" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="120"><rect width="160" height="120" fill="#fff"/><rect x="{x - 6}" y="{A}" width="12" height="{B - A}" fill="#000"/></mask>'
              f'<g mask="url(#{k}m)" filter="url(#tsh)"><g class="a" style="animation:{k} {D}s cubic-bezier(.45,0,.55,1) infinite">{place(reid(pin, str(i)), (0, 0), tip, sc, 90 - deg)}</g></g>')
        # where it went in and came out the cloth dimples a little
        st += kf(k + 'd', [(0, 'opacity:0'), (T(t0 + .6), 'opacity:0'), (T(t0 + .8), 'opacity:1'), (T(D - .7 + i * .12), 'opacity:1'), (T(D - .5 + i * .12), 'opacity:0'), (1, 'opacity:0')])
        g = (f'<g style="animation:{k}d {D}s linear infinite">' + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="1.6" ry=".7" style="fill:#1C2026;opacity:.12;filter:url(#tcC)"/>' for y in (A, B)) + '</g>') + g
    SC.append(figure('Knappnålar som sticks genom två lager tyg', 'Nåla', 'Två lager ligger kant mot kant. Nålarna sticks in en i taget, rakt över sömmen med huvudet utanför kanten: in genom båda lagren, under och upp igen. Så kan maskinen sy fram till varje nål och dra ut den.', lay + seam + g, st, round(D - 1.5, 2)))
pin_scene()

# ---------- sewing: the cloth feeds back under the foot one stitch at a time while the needle goes up and down; the seam comes out behind the foot
def machine_scene():
    key = 'u5'; cyc = 1.6; N = 7; D = cyc * (N + 1); T = lambda x: x / D; s = 4.0
    m = tile(src, 'Pressarfot och nål')
    m = m.replace('animation: needleUD 1.6s cubic-bezier(.45,0,.55,1) infinite', f'animation: {key}N {D}s linear infinite')
    m = reid(m, key)
    M = 'matrix(1 0 .42 .5 80 75.2)'   # the needle plate's plane: (X across, D towards you)
    cl = (cloth(poly([(-70, -200), (8.6, -200), (8.6, 120), (-70, 120)]), .4))
    lower = f'<path d="M9.3 -200 V120" style="fill:none;stroke:#1C2026;stroke-opacity:.18;stroke-width:.8"/>'
    stitches = ''.join(f'<path d="M-1 {f(-k * s - .7)} V{f(-k * s - s + .7)}" style="{THREAD}"/>' for k in range(-N - 1, 40))
    feed, needle = [(0, 'transform:translate(0px,0px)')], [(0, 'transform:translateY(0px)')]
    for k in range(N):
        a = k * cyc
        needle += [(T(a + cyc * .5), 'transform:translateY(12px)'), (T(a + cyc), 'transform:translateY(0px)')]
        feed += [(T(a + cyc * .72), f'transform:translate(0px,{f(-k * s)}px)'), (T(a + cyc), f'transform:translate(0px,{f(-(k + 1) * s)}px)')]
    feed += [(T(D - .25), f'transform:translate(0px,{f(-N * s)}px)'), (1, 'transform:translate(0px,0px)')]; needle += [(1, 'transform:translateY(0px)')]
    fade = [(0, 'opacity:1'), (T(D - .45), 'opacity:1'), (T(D - .1), 'opacity:0'), (1, 'opacity:1')]
    st = kf(key + 'F', feed) + kf(key + 'N', needle) + kf(key + 'S', fade)
    # the stitches only exist where the needle has been: behind it (D < 0)
    work = (f'<g transform="{M}"><defs><clipPath id="{key}bk"><rect x="-200" y="-400" width="400" height="400"/></clipPath></defs>'
            f'<g class="a" style="animation:{key}F {D}s cubic-bezier(.4,0,.6,1) infinite">{cl}{lower}</g>'
            f'<g clip-path="url(#{key}bk)"><g class="a" style="animation:{key}F {D}s cubic-bezier(.4,0,.6,1) infinite">{stitches}</g></g></g>')
    anchor = '<path class="shA" d="{{pfShA}}"'
    assert m.count(anchor) == 1
    m = m.replace(anchor, work + anchor)
    SC.append(figure('Tyg som matas under pressarfoten medan nålen syr', 'Sy på maskin', 'Nålen går ner genom tyget och upp igen, och mellan två stygn för matarna tyget ett stygn bakåt. Kanten följer foten. Sömmen kommer ut bakom foten, ett stygn i taget.', m, st, round(D - .3, 2)))
machine_scene()


def mover(key, frames, dur, inner, ease='linear'):
    # frames: (seconds, x, y, rot); the tool's working point sits at (0, 0) of `inner`
    return f'<g class="a" style="animation:{key} {dur}s {ease} infinite">{inner}</g>', kf(key, [(t / dur, tr(x, y, r)) for t, x, y, r in frames])

def stitch_line(x0, x1, y, L=3.2, g=1.3, style=None):
    o, x = '', x0
    while x + L <= x1 + .01: o += f'M{f(x)} {f(y)} H{f(x + L)} '; x += L + g
    return f'<path d="{o}" style="{style or THREAD}"/>'

# ---------- chalk along a ruler
def chalk_scene():
    key = 'u6'; D = 7.0; T = lambda x: x / D
    ruler = place(tool(src, 'Linjal', key + 'r'), (24, 68.2), (13.2, 70), .82, 10.3)
    ch = place(tool(src, 'Skräddarkrita', key + 'c'), (0, 0), (95.0, 69.4), .5)
    y = 62.2; x0, x1 = 132, 34
    g, k1 = mover(key + 'M', [(0, x0 + 30, y - 14, 0), (.6, x0 + 30, y - 14, 0), (1.3, x0, y, 0), (4.4, x1, y, 0), (5.0, x1 - 6, y - 10, 0), (6.4, x0 + 30, y - 14, 0), (D, x0 + 30, y - 14, 0)], D, ch, 'cubic-bezier(.45,0,.55,1)')
    # the line shows where the chalk has been
    rv = kf(key + 'R', [(0, tr(x0, 0)), (T(1.3), tr(x0, 0)), (T(4.4), tr(x1, 0)), (1, tr(x1, 0))])
    fade = kf(key + 'F', [(0, 'opacity:0'), (T(1.25), 'opacity:0'), (T(1.3), 'opacity:1'), (T(D - .4), 'opacity:1'), (1, 'opacity:0')])
    line = (f'<defs><clipPath id="{key}k"><rect class="a" x="0" y="0" width="200" height="120" style="animation:{key}R {D}s cubic-bezier(.45,0,.55,1) infinite"/></clipPath></defs>'
            f'<g clip-path="url(#{key}k)" style="animation:{key}F {D}s linear infinite"><path d="M{x1} {y} H{x0}" style="{CHALK}"/></g>')
    inner = cloth(poly([(10, 18), (150, 18), (150, 106), (10, 106)])) + lit(ruler) + line + lit(g)
    SC.append(figure('Skräddarkrita som drar en linje längs en linjal', 'Krita längs linjal', 'Linjalen ligger still på tyget. Kritans kant följer linjalens kant hela vägen, och linjen kommer fram precis där kritan har varit.', inner, k1 + rv + fade, 4.6))

# ---------- seam gauge: the slider set at the seam allowance, a mark at its end, then on along the edge
def gauge_scene():
    key = 'u7'; D = 8.4; T = lambda x: x / D
    edge = 98; sa = 13.5
    gg = place(tool(src, 'Sömmätare', key + 'g'), (0, 0), (26.6, 74.9), .5, -72)
    pen = place(tool(src, 'Markeringspenna', key + 'p'), (0, 0), (131.1, 35.4), .42, -112)
    xs = [34, 60, 86, 112]
    gf, pf, dots, st = [(0, -20, edge, 0)], [(0, -10, edge - sa - 20, 0)], '', ''
    t = .5
    for i, x in enumerate(xs):
        gf += [(t, x - 22 if i == 0 else xs[i - 1], edge, 0), (t + .6, x, edge, 0)]
        pf += [(t + .6, x + 10, edge - sa - 14, 0), (t + 1.0, x + .4, edge - sa + .3, 0), (t + 1.25, x + .4, edge - sa + .3, 0), (t + 1.55, x + 10, edge - sa - 12, 0)]
        st += kf(f'{key}d{i}', [(0, 'opacity:0'), (T(t + 1.05), 'opacity:0'), (T(t + 1.2), 'opacity:1'), (T(D - .4), 'opacity:1'), (1, 'opacity:0')])
        dots += f'<g style="animation:{key}d{i} {D}s linear infinite"><path d="M{f(x - 2.2)} {f(edge - sa)} H{f(x + 2.2)}" style="fill:none;stroke:#1C2026;stroke-opacity:.5;stroke-width:1.6;stroke-linecap:round"/></g>'
        t += 1.7
    gf += [(t + .4, xs[-1] + 6, edge, 0), (t + 1.2, 180, edge, 0), (D, 180, edge, 0)]
    pf += [(t + 1.0, 190, edge - sa - 30, 0), (D, 190, edge - sa - 30, 0)]
    g1, k1 = mover(key + 'G', gf, D, gg, 'cubic-bezier(.45,0,.55,1)')
    g2, k2 = mover(key + 'P', pf, D, pen, 'cubic-bezier(.45,0,.55,1)')
    inner = cloth(poly([(8, 14), (152, 14), (152, edge), (8, edge)])) + dots + lit(g1) + lit(g2)
    SC.append(figure('Sömmätare längs tygkanten och markeringspenna som sätter märken', 'Mäta sömsmån', 'Sömmätarens skjutmarkör står på 1,5 cm. Måttet läggs med änden mot kanten, och pennan sätter ett märke vid markören. Sedan flyttas måttet längs kanten. Märkena blir en linje lika långt in hela vägen.', inner, k1 + k2 + st, round(t, 2)))

# ---------- pressing: the iron glides over the cloth, and the creases are gone where it has been
def iron_scene():
    key = 'u8'; D = 7.6; T = lambda x: x / D
    m = tile(src, 'Strykjärn')
    m = m.replace('animation: ironGo 6s cubic-bezier(.45,0,.55,1) infinite; ', '').replace('animation: ironSh 6s cubic-bezier(.45,0,.55,1) infinite', '')
    m = re.sub(r'<path class="hl" d="\{\{glI\}\}".*?</path>', '', m, flags=re.S)
    m = reid(noshadow(m), key)
    iron = place(m, (0, 0), (16.8, 100.5), .62)   # the iron's point on the cloth
    band = [(10, 50), (150, 50), (160, 112), (0, 112)]
    cr = ''
    import random; R = random.Random(5)
    for i in range(6):
        x = 22 + i * 23 + R.uniform(-5, 5); w = R.uniform(16, 24); y0 = 56 + R.uniform(0, 6); y1 = 110 - R.uniform(0, 4)
        c = f'M{f(x)} {f(y0)} C{f(x + w * .15)} {f(y0 + 10)} {f(x + w * .35)} {f(y1 - 12)} {f(x + w * .6)} {f(y1)}'
        cr += (f'<path d="{c}" transform="translate(1.4 .3)" style="fill:none;stroke:#1C2026;stroke-opacity:.075;stroke-width:5;stroke-linecap:round;filter:url(#tcS)"/>'
               f'<path d="{c}" transform="translate(.7 .2)" style="fill:none;stroke:#1C2026;stroke-opacity:.07;stroke-width:1.6;stroke-linecap:round;filter:url(#tcC)"/>'
               f'<path d="{c}" style="fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;filter:url(#tcC)"/>')
    x0, x1 = 110, 4
    g, k1 = mover(key + 'M', [(0, x0, 0, 0), (.6, x0, 0, 0), (3.8, x1, 0, 0), (5.0, x1, 0, 0), (6.6, x0, 0, 0), (D, x0, 0, 0)], D,
                  f'<g transform="translate(0 100)">{iron}</g>', 'cubic-bezier(.45,0,.55,1)')
    # the creases are pressed out from the iron's point on: a mask that only grows while it goes forward
    mk = kf(key + 'K', [(0, tr(x0 + 2, 0)), (T(.6), tr(x0 + 2, 0)), (T(3.8), tr(x1 + 2, 0)), (1, tr(x1 + 2, 0))])
    back = kf(key + 'B', [(0, 'opacity:1'), (T(D - .5), 'opacity:0'), (1, 'opacity:1')])
    inner = (cloth(poly(band), .4) + f'<mask id="{key}m" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="120"><rect width="160" height="120" fill="#fff"/>'
             f'<rect class="a" x="0" y="0" width="200" height="120" fill="#000" style="animation:{key}K {D}s cubic-bezier(.45,0,.55,1) infinite"/></mask>'
             f'<g mask="url(#{key}m)">{cr}</g><g style="animation:{key}B {D}s linear infinite"><g mask="url(#{key}m2)"></g></g>' + lit(g))
    # where the creases come back for the next pass
    inner = inner.replace(f'<g style="animation:{key}B {D}s linear infinite"><g mask="url(#{key}m2)"></g></g>', '')
    SC.append(figure('Strykjärn som glider över tyget och pressar bort vecken', 'Pressa', 'Strykjärnet glider långsamt fram med spetsen först. Där det har varit ligger tyget slätt, och vecken framför spetsen finns kvar tills järnet når dem.', inner, k1 + mk, 4.9))

chalk_scene(); gauge_scene(); iron_scene()

# ---------- unpicking: the seam ripper's long point slides under the stitches and cuts them one by one
def rip_scene():
    key = 'u9'; D = 6.6; T = lambda x: x / D
    rp = place(tool(src, 'Sprättkniv', key), (0, 0), (118.2, 36.4), .5, 29.9)
    y = 58; x0, x1 = 30, 128
    seam = stitch_line(22, 138, y)
    import random; R = random.Random(11); ends = ''
    x = 22
    while x + 3.2 <= 138:
        for (ex, dirn) in ((x, -1), (x + 3.2, 1)):
            if R.random() < .55:
                a = math.radians(R.uniform(-70, 70) + (180 if dirn < 0 else 0)); l = R.uniform(.7, 1.5)
                ends += f'M{f(ex)} {f(y + R.uniform(-.3, .3))} l{f(math.cos(a) * l)} {f(math.sin(a) * l)} '
        x += 4.5
    ends = f'<path d="{ends}" style="fill:none;stroke:#1C2026;stroke-opacity:.8;stroke-width:.9;stroke-linecap:round"/>'
    g, k1 = mover(key + 'M', [(0, x0 - 40, y + 1, 0), (.5, x0 - 40, y + 1, 0), (1.2, x0, y + 1, 0), (4.4, x1, y + 1, 0), (5.0, x1 + 50, y - 6, 0), (D, x1 + 50, y - 6, 0)], D, rp, 'cubic-bezier(.45,0,.55,1)')
    mv = kf(key + 'K', [(0, tr(x0, 0)), (T(1.2), tr(x0, 0)), (T(4.4), tr(x1, 0)), (1, tr(x1, 0))])
    back = kf(key + 'B', [(0, 'opacity:0'), (T(D - .5), 'opacity:0'), (1, 'opacity:1')])
    inner = (cloth(poly([(12, 30), (148, 30), (148, 100), (12, 100)])) + cloth(poly([(12.6, 29.2), (147.4, 29.2), (147.4, y + .6), (12.6, y + .6)]), .4) +
             f'<defs><clipPath id="{key}a"><rect class="a" x="0" y="0" width="200" height="120" style="animation:{key}K {D}s cubic-bezier(.45,0,.55,1) infinite"/></clipPath>'
             f'<clipPath id="{key}b"><rect class="a" x="-200" y="0" width="200" height="120" style="animation:{key}K {D}s cubic-bezier(.45,0,.55,1) infinite"/></clipPath></defs>'
             f'<g clip-path="url(#{key}a)">{seam}</g><g clip-path="url(#{key}b)">{ends}</g>' + lit(g))
    SC.append(figure('Sprättkniv som skär upp en söm stygn för stygn', 'Sprätta upp en söm', 'Den långa spetsen glider in under stygnen längs sömmen, och eggen i klykan skär av dem ett i taget. Bakom den finns bara korta trådändar kvar.', inner, k1 + mv, 4.6))

# ---------- threading elastic through a casing: the bodkin goes in at one end, shows as a bump under the cloth, and comes out at the other
def bodkin_scene():
    key = 'ua'; D = 8.0; T = lambda x: x / D
    m = tile(src, 'Trädnål')
    m = re.sub(r'<(path|g)[^>]*\{\{e[ab][A-Za-z]*\}\}[^>]*/>', '', m)
    m = re.sub(r'<g clip-path="url\(#ce[ab]\)"><path[^>]*/></g>', '', m)
    m = re.sub(r'<clipPath id="ce[ab]"><path[^>]*/></clipPath>', '', m)
    bk = place(reid(noshadow(m), key), (0, 0), (49.7, 68.5), .5, 22)   # the eye end at (0, 0), pointing right
    y = 52; xa, xb = 28, 132
    el = (f'<path d="M-200 {f(-1.6)} H1 V1.6 H-200 Z" style="fill:#fff;stroke:#1C2026;stroke-width:1.1"/>'
          + ''.join(f'<path d="M-200 {f(v)} H0" style="fill:none;stroke:#1C2026;stroke-opacity:.28;stroke-width:.6"/>' for v in (-.8, 0, .8)))
    tool_ = f'<g>{el}{bk}</g>'
    g, k1 = mover(key + 'M', [(0, xa - 52, y, 0), (.6, xa - 52, y, 0), (5.6, xb + 8, y, 0), (6.6, xb + 8, y, 0), (D, xb + 8, y, 0)], D, tool_, 'cubic-bezier(.4,0,.6,1)')
    reset = kf(key + 'R', [(0, 'opacity:1'), (T(D - .5), 'opacity:1'), (T(D - .2), 'opacity:0'), (1, 'opacity:1')])
    # the casing: a folded-over band stitched down; between its ends the bodkin is under the cloth
    casing = (stitch_line(xa + 1, xb - 1, y + 6.5) + f'<path d="M{xa} {y + 7.6} H{xb}" style="fill:none;stroke:#1C2026;stroke-opacity:.1;stroke-width:1.4;filter:url(#tcC)"/>'
              + ''.join(f'<path d="M{x} {y - 5.6} V{y + 5.6}" style="fill:none;stroke:#1C2026;stroke-opacity:.5;stroke-width:1.6;stroke-linecap:round"/>' for x in (xa + .3, xb - .3)))
    inside = f'<mask id="{key}in" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="120"><rect width="160" height="120" fill="#fff"/><rect x="{xa}" y="{y - 6}" width="{xb - xa}" height="12" fill="#000"/></mask>'
    under = f'<mask id="{key}un" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="120"><rect x="{xa}" y="{y - 6}" width="{xb - xa}" height="12" fill="#fff"/></mask>'
    bump = (f'<filter id="{key}bf" x="-.2" y="-1" width="1.4" height="3"><feGaussianBlur in="SourceAlpha" stdDeviation="1.6"/><feOffset dx=".8" dy="1.4" result="b"/><feFlood flood-color="#1C2026" flood-opacity=".16"/><feComposite in2="b" operator="in"/></filter>')
    inner = (cloth(poly([(xa, y - 6.5), (xb, y - 6.5), (xb, 104), (xa, 104)])) + inside + under + bump
             + f'<g style="animation:{key}R {D}s linear infinite"><g mask="url(#{key}un)" filter="url(#{key}bf)">{g}</g><g mask="url(#{key}in)">{lit(g)}</g></g>' + casing)
    SC.append(figure('Trädnål som drar resår genom en kanal i tyget', 'Trä resår', 'Kanalen är tygets överkant, vikt ner och sydd fast, öppen i båda sidorna. Trädnålen går in i öppningen med resåren fäst i ögat. Inne i kanalen syns den som en bula som skjuts fram under tyget, och vid andra änden kommer den ut med resåren efter sig.', inner, k1 + reset, 6.4))

rip_scene(); bodkin_scene()


# ---------- turning a corner: the point turner inside the turned piece pushes the blunt corner out sharp
def corner_scene():
    key = 'ub'; D = 6.4; T = lambda x: x / D
    pt = place(tool(src, 'Vändpinne', key), (0, 0), (121.6, 38), .5, -32)   # tip at (0, 0), pointing up and to the right
    X0, C, Y1 = 58, (104, 24), 66   # the piece: open along the bottom, sewn round the other three sides
    def piece(r):
        a = (C[0] - r, C[1]); b = (C[0], C[1] + r)
        return f'M{X0} {Y1} L{X0} {C[1]} L{f(a[0])} {f(a[1])} Q{f(C[0] - r * .1)} {f(C[1] + r * .1)} {f(b[0])} {f(b[1])} L{C[0]} {Y1} Z'
    def seamd(r):
        q = 3.5; r2 = max(r - q, 1.2)
        return f'M{X0 + q} {Y1 - 1} L{X0 + q} {C[1] + q} L{f(C[0] - q - r2)} {C[1] + q} Q{C[0] - q} {C[1] + q} {C[0] - q} {f(C[1] + q + r2)} L{C[0] - q} {Y1 - 1}'
    def k4(fn, a_, b_):
        return [(0, f'd:path("{fn(a_)}")'), (T(2.0), f'd:path("{fn(a_)}")'), (T(2.9), f'd:path("{fn(b_)}")'), (T(D - .5), f'd:path("{fn(b_)}")'), (1, f'd:path("{fn(a_)}")')]
    blunt = piece(9)
    dk = kf(key + 'P', k4(piece, 9, .01)); sm = kf(key + 'S', k4(seamd, 9, 3.6))
    c = cloth(blunt, .6).replace(f'd="{blunt}"', f'd="{blunt}" class="{key}p"')
    seam = f'<path class="{key}s" d="{seamd(9)}" style="fill:none;stroke:#1C2026;stroke-opacity:.2;stroke-width:1;stroke-dasharray:3 1.6"/>'
    # the opening: the two layers' edges along the bottom
    mouth = f'<path d="M{X0 + .5} {Y1 - .6} H{C[0] - .5}" style="fill:none;stroke:#1C2026;stroke-opacity:.35;stroke-width:1.2"/>'
    ang = math.radians(-58); u = (math.cos(ang), math.sin(ang))
    tip_far = (C[0] - 2.4, C[1] + 2.4); back = lambda d: (tip_far[0] - u[0] * d, tip_far[1] - u[1] * d)
    g, k1 = mover(key + 'M', [(0, *back(26), 0), (.4, *back(26), 0), (1.8, *back(7), 0), (2.9, *tip_far, 0), (3.6, *tip_far, 0), (5.0, *back(26), 0), (D, *back(26), 0)], D, pt, 'cubic-bezier(.45,0,.55,1)')
    bump = f'<filter id="{key}bf" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur in="SourceAlpha" stdDeviation="2"/><feOffset dx=".9" dy="1.5" result="b"/><feFlood flood-color="#1C2026" flood-opacity=".12"/><feComposite in2="b" operator="in"/></filter>'
    ins = f'<mask id="{key}i" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="120"><rect x="0" y="0" width="160" height="{Y1}" fill="#fff"/></mask>'
    out = f'<mask id="{key}o" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="120"><rect x="0" y="{Y1}" width="160" height="60" fill="#fff"/></mask>'
    inner = bump + ins + out + c + f'<g mask="url(#{key}i)" filter="url(#{key}bf)">{g}</g>' + seam + mouth + f'<g mask="url(#{key}o)">{lit(g)}</g>'
    st = k1 + dk + sm + f'.{key}p{{animation:{key}P {D}s cubic-bezier(.45,0,.55,1) infinite}}.{key}s{{animation:{key}S {D}s cubic-bezier(.45,0,.55,1) infinite}}'
    SC.append(figure('Vändpinne som trycker ut ett hörn inifrån', 'Vända hörn', 'Biten är sydd runt tre sidor och vänd rätt ut genom öppningen, och hörnet är trubbigt. Vändpinnen förs in genom öppningen och syns som en bula under tyget. Spetsen trycker försiktigt ut hörnet tills det blir spetsigt.', inner, st, 4.0))

# ---------- backstitch by hand: in behind, under, up ahead; every stitch meets the last
def backstitch_scene():
    key = 'uc'; N = 4; cyc = 1.9; D = cyc * N + 1.4; T = lambda x: x / D
    m = tile(src, 'Handsömnadsnål')
    m = re.sub(r'<path class="h" d="\{\{th(Back|0)\}\}"[^>]*>(<animate[^>]*/>)?(</path>)?', '', m)
    m = re.sub(r'<path class="hl" d="\{\{ndGl\}\}".*?</path>', '', m, flags=re.S)
    m = re.sub(r'animation:[^;"]*;?\s*', '', m)
    Ln = 44
    # a fine needle: tip at (0, 0), eye at the far end
    body = f'M0 0 L-9 -.55 L{-Ln + 3} -.75 Q{-Ln} -.8 {-Ln} 0 Q{-Ln} .8 {-Ln + 3} .75 L-9 .55 Z'
    nd = (f'<path d="{body}" style="fill:#fff;stroke:#1C2026;stroke-width:1.1;stroke-linejoin:round"/>'
          f'<path d="M{-Ln + 1.6} 0 H{-Ln + 5.4}" style="fill:none;stroke:#1C2026;stroke-width:.9;stroke-linecap:round"/>'
          f'<path d="M-10 -.15 H{-Ln + 8}" style="fill:none;stroke:#1C2026;stroke-opacity:.25;stroke-width:.6"/>')
    y = 60; L = 11; x0 = 46; h = lambda k: x0 + k * L
    nf, th, mk, sts = [], [], [], ''
    eye = lambda tipx: tipx - Ln
    t = .3
    nf.append((0, h(0) - 30, y - 10, 0)); th.append((0, h(1), h(1)))
    for i in range(1, N + 1):
        a, b, c = h(i - 1), h(i), h(i + 1)
        s0 = t; s1 = s0 + .35; s2 = s1 + .45; s3 = s2 + .6; s4 = s3 + .5
        nf += [(s0, a - 4, y - 3, 0), (s1, a, y, 0), (s2, c + 3, y, 0), (s3, c + Ln + 8, y, 0), (s4, b - 4, y - 3, 0)]
        # thread: from where it last came up (b) to the eye, until the eye goes in at a; then from c to the eye
        v = (s3 - s2) / ((c + Ln + 8) - (c + 3))
        te_in = s2 + (a + Ln - (c + 3)) * v; te_out = s2 + (c + Ln - (c + 3)) * v
        th += [(s0, b, eye(a - 4)), (s1, b, eye(a)), (s2, b, eye(c + 3)), (te_in, b, a), (te_in + .001, c, c), (te_out, c, c), (s3, c, eye(c + Ln + 8)), (s4, c, eye(b - 4))]
        mk.append((s0, a))
        sts += kf(f'{key}t{i}', [(0, 'opacity:0'), (T(te_in), 'opacity:0'), (T(te_in + .01), 'opacity:1'), (T(D - .4), 'opacity:1'), (1, 'opacity:0')])
        t = s4
    nf += [(D - .4, h(0) - 30, y - 10, 0), (D, h(0) - 30, y - 10, 0)]
    th += [(D - .4, h(1), eye(h(0) - 30)), (D, h(1), h(1))]
    g, k1 = mover(key + 'M', nf, D, nd)
    thk = kf(key + 'T', [(tt / D, f'd:path("M{f(p)} {y} Q{f((p + q) / 2)} {f(y + min(7, abs(q - p) * .16))} {f(q)} {y}")') for tt, p, q in th])
    # where the needle is under the cloth: from the hole behind to the hole ahead
    mkf = kf(key + 'K', [(0, tr(h(0), 0))] + sum([[(T(tt - .05), tr(mk[j - 1][1] if j else h(0), 0)), (T(tt), tr(x, 0))] for j, (tt, x) in enumerate(mk)], []) + [(1, tr(mk[-1][1], 0))])
    stitches = ''.join(f'<g style="animation:{key}t{i} {D}s linear infinite"><path d="M{f(h(i - 1) + .4)} {y} H{f(h(i) - .4)}" style="{THREAD}"/></g>' for i in range(1, N + 1))
    inner = (cloth(poly([(10, 26), (150, 26), (150, 100), (10, 100)])) + f'<path d="M{h(0)} {y} H{h(N + 1)}" style="{CHALK};stroke-opacity:.14"/>' + stitches +
             f'<path class="{key}th" d="M0 0" style="{THREAD}"/>' +
             f'<mask id="{key}m" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="120"><rect width="160" height="120" fill="#fff"/><rect class="a" x="0" y="{y - 6}" width="{2 * L}" height="12" fill="#000" style="animation:{key}K {D}s step-end infinite"/></mask>'
             f'<g mask="url(#{key}m)">{lit(g)}</g>')
    st = k1 + thk + mkf + sts + f'.{key}th{{animation:{key}T {D}s linear infinite}}'
    SC.append(figure('Handsömnadsnål som syr förstygn längs en linje', 'Förstygn för hand', 'Nålen går ner bakom tråden, där förra stygnet slutade, under tyget och upp ett stygn framför. Tråden dras igenom, och stygnen ligger kant i kant som en maskinsöm.', inner, st, round(D - .5, 2)))

corner_scene(); backstitch_scene()


# ---------- rotary cutter along a ruler: the blade rolls along the ruler's edge, the cut follows, the strip comes away
def rotary_scene():
    key = 'ud'; D = 7.0; T = lambda x: x / D
    m = tile(src, 'Rullkniv')
    m = re.sub(r'<defs>.*?</defs>', lambda d: d.group(0).replace(re.search(r'<clipPath id="cCut">.*?</clipPath>', d.group(0), re.S).group(0), ''), m, count=1, flags=re.S)
    m = re.sub(r'<g clip-path="url\(#cCut\)">.*?</g></g>', '', m, flags=re.S)
    m = m.replace('animation: rcGo 6s cubic-bezier(.45,0,.55,1) infinite', '').replace('animation: rcSpin 6s cubic-bezier(.45,0,.55,1) infinite', f'animation: {key}W {D}s cubic-bezier(.45,0,.55,1) infinite')
    m = re.sub(r'<path class="hl" d="\{\{rcGl\}\}".*?</path>', '', m, flags=re.S)
    m = reid(noshadow(m), key)
    rc = place(m, (0, 0), (52, 93), .62)
    yc = 92   # the cut, along the ruler's front edge
    ruler = (f'<path d="M6 {yc - 7.5} H154 V{yc - 1.6} H6 Z" style="fill:#fff;stroke:#1C2026;stroke-width:1.1"/>'
             f'<path d="M6 {yc - 1.6} H154 V{yc} H6 Z" style="fill:#fff;stroke:#1C2026;stroke-width:1.1"/>'
             + ''.join(f'<path d="M{x} {yc - 7.5} v{2.2 if (x - 10) % 10 else 3.6}" style="fill:none;stroke:#1C2026;stroke-opacity:.55;stroke-width:.7"/>' for x in range(10, 152, 2))
             + f'<path d="M7 {yc - 6.4} H153" style="fill:none;stroke:#fff;stroke-width:.8"/>')
    back = cloth(poly([(8, 46), (152, 46), (160, yc), (0, yc)]), .4)
    strip = cloth(poly([(0, yc), (160, yc), (160, 110), (0, 110)]), .4)
    x0, x1 = 146, 14
    g, k1 = mover(key + 'M', [(0, x0 + 40, yc, 0), (.4, x0 + 40, yc, 0), (1.1, x0, yc, 0), (4.4, x1, yc, 0), (5.0, x1 - 40, yc, 0), (D, x1 - 40, yc, 0)], D, rc, 'cubic-bezier(.45,0,.55,1)')
    spin = kf(key + 'W', [(0, 'transform:rotate(0deg)'), (T(1.1), 'transform:rotate(0deg)'), (T(4.4), f'transform:rotate({f(-(x0 - x1) / (19.5 * .62) * 180 / math.pi)}deg)'), (1, f'transform:rotate({f(-(x0 - x1) / (19.5 * .62) * 180 / math.pi)}deg)')])
    cutk = kf(key + 'C', [(0, tr(x0, 0)), (T(1.1), tr(x0, 0)), (T(4.4), tr(x1, 0)), (1, tr(x1, 0))])
    slide = kf(key + 'S', [(0, tr(0, 0)), (T(4.9), tr(0, 0)), (T(5.8), tr(0, 3.2)), (T(D - .5), tr(0, 3.2)), (T(D - .05), tr(0, 0)), (1, tr(0, 0))])
    cut = (f'<defs><clipPath id="{key}k"><rect class="a" x="0" y="0" width="200" height="120" style="animation:{key}C {D}s cubic-bezier(.45,0,.55,1) infinite"/></clipPath></defs>'
           f'<g clip-path="url(#{key}k)"><path d="M0 {yc + .2} H160" style="{CUT}"/></g>')
    inner = back + f'<g class="a" style="animation:{key}S {D}s cubic-bezier(.45,0,.55,1) infinite">{strip}{cut}</g>' + lit(ruler) + lit(g)
    SC.append(figure('Rullkniv som skär längs en linjal', 'Rullkniv längs linjal', 'Linjalen hålls still på tyget. Rullkniven rullar längs linjalens kant med bladet tätt intill, och snittet följer bakom bladet. Remsan framför snittet är fri och glider undan.', inner, k1 + spin + cutk + slide, 5.9))

# ---------- clips: slid onto the edge of two layers, one after another
def clip_scene():
    key = 'ue'; D = 7.6; T = lambda x: x / D
    cl = place(tool(src, 'Tygclips', key), (0, 0), (90, 60), .5, 90)   # the jaw's opening at (0, 0), facing down
    edge = 40
    lay = cloth(poly([(12, edge + .9), (148, edge + .9), (148, 108), (12, 108)])) + cloth(poly([(12.7, edge), (147.3, edge), (147.3, 106.6), (12.7, 106.6)]), .5)
    seam = f'<path d="M18 {edge + 12} H142" style="{CHALK}"/>'
    xs = [36, 80, 124]; g = ''; st = ''
    for i, x in enumerate(xs):
        t0 = .5 + i * 1.7; k = f'{key}c{i}'
        gi, ki = mover(k, [(0, x, edge - 70, 0), (t0, x, edge - 70, 0), (t0 + .7, x, edge - 9, 0), (t0 + 1.05, x, edge + 2, 0), (D - 1.2 + i * .1, x, edge + 2, 0), (D - .5 + i * .1, x, edge - 70, 0), (D, x, edge - 70, 0)], D, reid(cl, str(i)), 'cubic-bezier(.45,0,.55,1)')
        g += lit(gi); st += ki
    SC.append(figure('Tygclips som sätts på kanten av två lager tyg', 'Tygclips', 'Två lager ligger kant mot kant. Clipsen skjuts på kanten en i taget, med den platta sidan under och käften över tyget. De håller lagren utan att göra hål, och tas av när maskinen kommer fram.', lay + seam + g, st, round(D - 1.4, 2)))

rotary_scene(); clip_scene()

out = '\n'.join(SC)
a = src.index('<!-- scenes -->') if '<!-- scenes -->' in src else None
sec = ('<!-- scenes --><section style="display: flex; flex-direction: column; gap: 24px"><h2 style="margin: 0; font-family: \'Fraunces\', serif; font-weight: 400; font-size: clamp(1.625rem, 2.6vw, 2.25rem); line-height: 1.1">Föremålen <em style="font-style: italic; font-variation-settings: \'WONK\' 1, \'SOFT\' 100">i bruk</em></h2>'
       f'<div class="k" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px"><svg width="0" height="0" style="position: absolute" aria-hidden="true"><defs>{DEFS}</defs></svg>\n{out}</div></section><!-- /scenes -->')
if a is not None:
    b = src.index('<!-- /scenes -->') + len('<!-- /scenes -->'); src = src[:a] + sec + src[b:]
else:
    # after the objects' grid, inside the page column
    lines = src.split('\n'); i = 803
    assert lines[i] == '</div>' and lines[i + 1] == '</div>', lines[i:i + 2]
    lines.insert(i + 1, sec); src = '\n'.join(lines)
open(SKISS, 'w').write(src)
print(len(SC), 'scenes', len(out))

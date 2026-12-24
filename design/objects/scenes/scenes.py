# The tools at work, each on white cloth seen from above, written into Skiss's "I bruk" section.
# Rules are in ../GUIDE.md. Run: python3 scenes.py
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from lib import *
import os
src = open(os.environ.get('SCENES_SRC', SKISS)).read()
ONLY = [k for k in os.environ.get('SCENES_ONLY', '').split(',') if k]
if ONLY and not os.environ.get('SCENES_OUT'): raise SystemExit('SCENES_ONLY needs SCENES_OUT: writing a few scenes to the canvas would delete all the others')
SC = []

def want(k): return not ONLY or k in ONLY

def scissors_scene(key, tool, name, desc, label, teeth=False, DR=2.4, BEH=18):
    # seen from the front, as in a photo: the scissors stand upright, the lower blade slides along the table and lifts the
    # cloth over its edge, the upper blade comes down on top. The cut opens behind the point where the edges cross.
    D = 8.0; T = lambda s: s / D
    cam = Cam(70, 74); y0 = 0; X0, X1, Y0, Y1 = -54, 62, -44, 46
    kA, kB = ('pkSA', 'pkSB') if teeth else ('sA', 'sB')
    V = values(kA, kB); PA, PB = pts_of(V[kA]), pts_of(V[kB])
    m = noshadow(reid(tile(src, tool), '_' + key))
    m = re.sub(r'<path d="\{\{gl0\}\}".*?</path>', '', m, flags=re.S)
    m = m.replace('animation: cutB 4.2s infinite', f'animation: {key}B {D}s linear infinite').replace('animation: cutA 4.2s infinite', f'animation: {key}A {D}s linear infinite')
    O = (76, 64); sc = .6; ROT = 74; RB = .6; OPEN = -18; SHUT = -1
    # measured from the drawing, relative to the pivot: the lower blade's top edge, the tip, where the edges cross at an angle
    pb = xform(PB, O, RB, (0, 0), ROT, sc)
    def col(pts, x, f_): c = [q[1] for q in pts if abs(q[0] - x) < .6]; return f_(c) if c else None
    tipx = max(q[0] for q in pb) - .8
    rings = max(q[1] for ang in (OPEN, SHUT) for q in xform(PA, O, ang, (0, 0), ROT, sc) + pb if q[0] < -4)
    E = max(rings, max(q[1] for q in pb if q[0] > 4)) + .4          # the table, below the pivot
    def cross(ang):
        pa = xform(PA, O, ang, (0, 0), ROT, sc)
        for i in range(30, 400):
            x = i / 10; tb, ba = col(pb, x, min), col(pa, x, max)
            if tb is None or ba is None or ba < tb - (1.1 if teeth else .15): return x
    edgeB = lambda x: min(E, col(pb, min(max(x, 3), tipx), min))
    ys = cam.p(0, y0)[1]; xl = cam.p(X0, y0)[0]; xr = cam.p(X1, y0)[0]; py = ys - E
    # the cloth over the lower blade: its cut front edge falling back to the table behind the crossing, the ridge over the
    # blade's edge, down past the tip; then the same line brought forward to where the cloth meets the table again
    def tent(ang):
        xc = cross(ang); top = []
        for i in range(9): u = i / 8; top.append((xc - BEH * (1 - u), E - (E - edgeB(xc)) * u * u * (3 - 2 * u)))
        for i in range(1, 9): x = xc + (tipx - xc) * i / 8; top.append((x, edgeB(x)))
        hT = E - edgeB(tipx)
        for i in range(1, 5): u = i / 4; top.append((tipx + (2.6 * hT + 3) * u, edgeB(tipx) + hT * u * u * (3 - 2 * u)))
        dr = lambda q: DR * (E - q[1]) ** .8 + .01            # the drape: a longer, softer fall where the cloth is lifted higher
        foot = [(q[0] - KX * dr(q), E + KY * dr(q)) for q in top]
        return top, foot
    def tent_d(ang):
        top, foot = tent(ang); return poly(top + foot[::-1])
    def ridge_d(ang):
        top, _ = tent(ang); return poly(top[8:-3], False)
    def edge_d(ang):
        top, _ = tent(ang); return poly(top[:9], False)
    def folds_d(ang):
        # soft drape folds running from the crossing down the lifted cloth to the table
        top, foot = tent(ang); n_ = len(top); o = ''
        for i in (5, 9, 12):
            if i < n_ - 3: a_, b_ = top[i], foot[i]; o += f'M{f(a_[0])} {f(a_[1] + .4)} Q{f((a_[0] + b_[0]) / 2 + .6)} {f((a_[1] + b_[1]) / 2)} {f(b_[0])} {f(b_[1] - .2)} '
        return o.strip() or 'M0 0'
    step = cross(SHUT) - cross(OPEN) - 2
    px0 = xl - cross(OPEN) - 2; n = 1
    while px0 + step * (n - 1) + cross(SHUT) < xr + 1: n += 1
    D = round(.3 + n * .78 + 3.0, 1)
    m = re.sub(r'animation: (\w+) 8\.0s', lambda g: f'animation: {g.group(1)} {D}s', m)
    mv = [(0, tr(px0 - 40, py)), (T(.3), tr(px0 - 40, py))]; bA = [(0, f'transform:rotate({OPEN}deg)')]
    td = [(0, f'd:path("{tent_d(OPEN)}")')]; rd = [(0, f'd:path("{ridge_d(OPEN)}")')]; ce = [(0, f'd:path("{edge_d(OPEN)}")')]; fd = [(0, f'd:path("{folds_d(OPEN)}")')]; cut = [(0, tr(xl, 0))]
    t = .3; cutx = xl
    for k in range(n):
        p_ = px0 + k * step
        # open while sliding forward, until the end of the cut sits deep between the blades
        for tt, ang in ((t, SHUT if k else OPEN), (t + .3, OPEN), (t + .42, OPEN)):
            bA.append((T(tt), f'transform:rotate({ang}deg)')); td.append((T(tt), f'd:path("{tent_d(ang)}")')); rd.append((T(tt), f'd:path("{ridge_d(ang)}")')); ce.append((T(tt), f'd:path("{edge_d(ang)}")')); fd.append((T(tt), f'd:path("{folds_d(ang)}")'))
        mv += [(T(t + .42), tr(p_, py))]; cut += [(T(t + .42), tr(cutx, 0))]
        t += .42
        # close: the cut runs forward with the crossing point, never to the very tips
        for j in range(1, 4):
            ang = OPEN + (SHUT - OPEN) * j / 3; tt = t + .36 * j / 3
            bA.append((T(tt), f'transform:rotate({f(ang)}deg)')); td.append((T(tt), f'd:path("{tent_d(ang)}")')); rd.append((T(tt), f'd:path("{ridge_d(ang)}")')); ce.append((T(tt), f'd:path("{edge_d(ang)}")')); fd.append((T(tt), f'd:path("{folds_d(ang)}")'))
            cut.append((T(tt), tr(min(xr + 1, p_ + cross(ang)), 0)))
        mv += [(T(t + .36), tr(p_, py))]; cutx = min(xr + 1, p_ + cross(SHUT))
        t += .36
    tc = t
    # done: the scissors open a little and lift away; the cut-off piece slides off
    bA += [(T(tc + .3), 'transform:rotate(-8deg)'), (T(D - .4), 'transform:rotate(-8deg)'), (1, f'transform:rotate({OPEN}deg)')]
    td += [(T(tc + .3), f'd:path("{tent_d(-8)}")'), (T(D - .4), f'd:path("{tent_d(-8)}")'), (1, f'd:path("{tent_d(OPEN)}")')]
    rd += [(T(tc + .3), f'd:path("{ridge_d(-8)}")'), (T(D - .4), f'd:path("{ridge_d(-8)}")'), (1, f'd:path("{ridge_d(OPEN)}")')]
    ce += [(T(tc + .3), f'd:path("{edge_d(-8)}")'), (T(D - .4), f'd:path("{edge_d(-8)}")'), (1, f'd:path("{edge_d(OPEN)}")')]
    fd += [(T(tc + .3), f'd:path("{folds_d(-8)}")'), (T(D - .4), f'd:path("{folds_d(-8)}")'), (1, f'd:path("{folds_d(OPEN)}")')]
    lift = [(0, 'opacity:1'), (T(tc + .05), 'opacity:1'), (T(tc + .25), 'opacity:0'), (T(D - .05), 'opacity:0'), (1, 'opacity:1')]
    mv += [(T(tc + .5), tr(px0 + (n - 1) * step + 14, py - 16)), (T(tc + 1.1), tr(xr + 80, py - 30)), (T(D - .9001), tr(xr + 80, py - 30)), (T(D - .9), tr(px0 - 40, py)), (1, tr(px0 - 40, py))]
    cut += [(T(D - .06), tr(xr + 2, 0)), (T(D - .05), tr(xl, 0)), (1, tr(xl, 0))]
    off = 7
    oc = [(0, tr(0, 0)), (T(tc + .6), tr(0, 0)), (T(tc + 1.6), tr(KX * off, -KY * off)), (T(D - 1.0), tr(KX * off, -KY * off)), (T(D - .2), tr(0, 0)), (1, tr(0, 0))]
    swap = [(0, 'visibility:visible'), (T(tc), 'visibility:visible'), (T(tc + .01), 'visibility:hidden'), (T(D - .05), 'visibility:hidden'), (T(D - .04), 'visibility:visible')]
    swap2 = [(0, 'visibility:hidden'), (T(tc), 'visibility:hidden'), (T(tc + .01), 'visibility:visible'), (T(D - .05), 'visibility:visible'), (T(D - .04), 'visibility:hidden')]
    def edge(a, b):
        # the cut edge in table coords: straight, or the pinking shears' teeth
        if not teeth: return [(a, y0), (b, y0)]
        o = []; k = int((b - a) / 2.4)
        for i in range(k + 1): o.append((a + (b - a) * i / k, y0 + (.9 if i % 2 else -.9)))
        return o
    ed = edge(X0, X1)
    whole = poly([(X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1)])
    front_p = poly([(X0, Y0), (X1, Y0)] + ed[::-1]); back_p = poly(ed + [(X1, Y1), (X0, Y1)])
    chalk = f'<path d="{poly([(X0 + 1, y0), (X1 - 1, y0)], False)}" transform="{cam.table()}" style="{CHALK}"/>'
    cutl = (f'<path d="{poly(ed, False)}" transform="{cam.table()}" style="fill:none;stroke:#1C2026;stroke-opacity:.6;stroke-width:.9;stroke-linejoin:round"/>'
            f'<path d="{poly(ed, False)}" transform="{cam.table(-.45)}" style="fill:none;stroke:#fff;stroke-width:.7;stroke-linejoin:round"/>')
    clip = f'<clipPath id="{key}k"><rect class="a" x="-300" y="0" width="300" height="120" style="animation:{key}C {D}s linear infinite"/></clipPath>'
    cl = [cam.p(X0, Y0), cam.p(X1, Y0), cam.p(X1, Y1), cam.p(X0, Y1)]
    onc = f'<clipPath id="{key}c"><path d="{poly(cl)}"/></clipPath>'
    sciss = place(m, (0, 0), O, sc, ROT)
    tentg = (f'<g clip-path="url(#{key}c)"><g style="animation:{key}L {D}s linear infinite"><g class="a" style="animation:{key}M {D}s linear infinite">'
             f'<path class="{key}t" d="{tent_d(OPEN)}" style="fill:#fff"/><path class="{key}t" d="{tent_d(OPEN)}" style="fill:#fff;filter:url(#tcN)"/>'
             f'<path class="{key}t" d="{tent_d(OPEN)}" style="fill:url(#ttent)"/>'
             f'<path class="{key}f" d="{folds_d(OPEN)}" style="fill:none;stroke:#1C2026;stroke-opacity:.16;stroke-width:1.2;stroke-linecap:round;filter:url(#tcast)"/>'
             f'<path class="{key}f" d="{folds_d(OPEN)}" style="fill:none;stroke:#fff;stroke-width:.5;stroke-linecap:round;transform:translate(-.5px,-.3px)"/>'
             f'<path class="{key}r" d="{ridge_d(OPEN)}" style="{CHALK}"/>'
             f'<path class="{key}e" d="{edge_d(OPEN)}" style="fill:none;stroke:#1C2026;stroke-opacity:.45;stroke-width:.7;stroke-linecap:round"/></g></g></g>')
    toolg = (cast(f'<g class="a" style="animation:{key}M {D}s linear infinite">{sciss}</g>', ys)
             + f'<g class="a" style="animation:{key}M {D}s linear infinite">{sciss}</g>')
    inner = (f'<defs>{clip}{onc}</defs>'
             f'<g style="animation:{key}W {D}s step-end infinite">{tcloth(cam, whole)}{chalk}<g clip-path="url(#{key}k)">{cutl}</g></g>'
             f'<g style="animation:{key}V {D}s step-end infinite">{tcloth(cam, front_p)}<g class="a" style="animation:{key}O {D}s cubic-bezier(.45,0,.55,1) infinite">{tcloth(cam, back_p, lift=1.2)}</g></g>'
             + toolg + tentg)
    style = (kf(key + 'M', mv) + kf(key + 'A', bA) + kf(key + 'B', [(0, f'transform:rotate({RB}deg)'), (1, f'transform:rotate({RB}deg)')]) + kf(key + 'C', cut)
             + kf(key + 'O', oc) + kf(key + 'W', swap) + kf(key + 'V', swap2) + kf(key + 'T', td) + kf(key + 'R', rd) + kf(key + 'E', ce) + kf(key + 'Fd', fd) + kf(key + 'L', lift)
             + f'.{key}t{{animation:{key}T {D}s linear infinite}}.{key}r{{animation:{key}R {D}s linear infinite}}.{key}e{{animation:{key}E {D}s linear infinite}}.{key}f{{animation:{key}Fd {D}s linear infinite}}')
    SC.append(figure(label, name, desc, inner, style, round(tc + 1.8, 2)))

if want('u1'): scissors_scene('u1', 'Sax', 'Klippa med sax', 'Det undre bladet glider längs bordet under tyget och det övre kommer ner ovanpå. Saxen öppnas, skjuts fram tills tyget sitter långt in mellan bladen, och sluts nästan ända ut. Snittet öppnar sig bakom saxen. När linjen är klippt lyfts saxen bort och den avklippta biten glider undan.', 'Sax som klipper upprätt längs en kritlinje')
if want('u2'): scissors_scene('u2', 'Zigzagsax', 'Klippa med zigzagsax', 'Zigzagsaxen klipper på samma sätt, klipp för klipp med det undre bladet under tyget. Kanten den lämnar är tandad på båda bitarna, och den fransar sig inte.', 'Zigzagsax som klipper en tandad kant', teeth=True)


# ---------- pinning: two layers edge to edge; each pin goes in across the edge, its tip down through both layers, along under
# them and up again, then pushed on until its head lies just outside the edge. Seen from the front, the pins side-on.
def pin_draw(Lp=40):
    # a dressmaker's pin from the side, tip at (0, 0) pointing right: a fine steel shaft and a round glass head
    return (f'<path d="M{-Lp} 0 L-3 0 L0 .05" style="fill:none;stroke:#1C2026;stroke-width:1.05;stroke-linecap:round"/>'
            f'<path d="M{-Lp + 3} -.15 L-6 -.12" style="fill:none;stroke:#fff;stroke-width:.35;stroke-opacity:.8"/>'
            f'<circle cx="{-Lp - 2}" cy="0" r="2.7" style="fill:#fff;stroke:#1C2026;stroke-width:1.15"/>'
            f'<path d="M{-Lp + .2} -.6 A2.3 2.3 0 0 1 {-Lp - 3.6} 1.9 A2.9 2.9 0 0 0 {-Lp + .2} -.6 Z" style="fill:#1C2026;opacity:.55"/>'
            f'<path d="M{-Lp - 3.3} -.9 A1.6 1.6 0 0 1 {-Lp - 2.1} -1.8" style="fill:none;stroke:#1C2026;stroke-opacity:.45;stroke-width:.45;stroke-linecap:round"/>'
            f'<path d="M{-Lp - .5} 1.2 A2 2 0 0 1 {-Lp - 2.2} 2.1" style="fill:none;stroke:#1C2026;stroke-opacity:.5;stroke-width:.5;stroke-linecap:round"/>')
def pin_scene():
    key = 'u3'; D = 9.0; T = lambda x: x / D
    cam = Cam(66, 86); Xe, X1, Y0, Y1 = -34, 70, -36, 78; Lp = 40
    lay = (tcloth(cam, poly([(Xe, Y0), (X1, Y0), (X1, Y1), (Xe, Y1)]), t=.6)
           + tcloth(cam, poly([(Xe + .5, Y0 + .6), (X1 - .6, Y0 + .6), (X1 - .6, Y1 - .6), (Xe + .5, Y1 - .6)]), t=.6, h=.6, lift=.5))
    seam = f'<path d="{poly([(Xe + 15, Y0 + 3), (Xe + 15, Y1 - 3)], False)}" transform="{cam.table(1.2)}" style="{CHALK}"/>'
    A, B = 7, 19; F = Lp - 4                      # holes and where the tip ends, measured from the edge along x
    g, st = '', ''
    for i, yk in enumerate((62, 26, -10)):
        t0 = .5 + i * 1.75; k = f'{key}p{i}'
        ex, ey = cam.p(Xe, yk, 1.2)                # the edge on the top layer at this pin's depth
        P = lambda dx, dh, ang: f'transform:translate({f(ex + dx)}px,{f(ey - dh)}px) rotate({f(ang)}deg)'
        fw = [(t0 - .45, A - 16, 10, 26), (t0, A - 9, 5.5, 26), (t0 + .35, A, 0, 26), (t0 + .6, A + 3, -1.4, 20), (t0 + .95, B, .2, 0), (t0 + 1.5, F, .2, 0)]
        r0 = D - 2.3 + i * .55
        back = [(r0, F, .2, 0), (r0 + .3, B, .2, 0), (r0 + .45, A + 3, -1.4, 20), (r0 + .6, A, 0, 26), (r0 + .85, A - 16, 10, 26)]
        far = (A - 70, 40, 26)
        fr = [(0,) + far, (t0 - .9,) + far] + fw + back + [(r0 + 1.3,) + far, (D,) + far]
        st += kf(k, [(tt / D, P(dx, dh, an)) for tt, dx, dh, an in fr])
        # under the cloth: below its surface past the edge, and between the two holes once the pin lies in them
        st += kf(k + 'u', [(0, 'opacity:0'), (T(t0 + .7), 'opacity:0'), (T(t0 + .95), 'opacity:1'), (T(r0 + .3), 'opacity:1'), (T(r0 + .4), 'opacity:0'), (1, 'opacity:0')])
        st += kf(k + 'd', [(0, 'opacity:0'), (T(t0 + .35), 'opacity:0'), (T(t0 + .45), 'opacity:1'), (T(r0 + .7), 'opacity:1'), (T(r0 + .85), 'opacity:0'), (1, 'opacity:0')])
        ax, bx = ex + A, ex + B
        mk = (f'<mask id="{k}m" maskUnits="userSpaceOnUse" x="-50" y="-50" width="260" height="220"><rect x="-50" y="-50" width="260" height="220" fill="#fff"/>'
              f'<rect x="{f(ex)}" y="{f(ey + .1)}" width="160" height="60" fill="#000"/>'
              f'<rect x="{f(ax)}" y="{f(ey - 3)}" width="{B - A}" height="4" fill="#000" style="animation:{k}u {D}s linear infinite"/></mask>')
        pin = f'<g class="a" style="animation:{k} {D}s cubic-bezier(.45,0,.55,1) infinite">{pin_draw(Lp)}</g>'
        # where it went in and came out the top layer dimples; between the holes the cloth lies over the pin as a fine ridge
        marks = (f'<g style="animation:{k}d {D}s linear infinite"><ellipse cx="{f(ax)}" cy="{f(ey + .3)}" rx="1.5" ry=".6" style="fill:#1C2026;opacity:.16;filter:url(#tcC)"/></g>'
                 f'<g style="animation:{k}u {D}s linear infinite"><ellipse cx="{f(bx)}" cy="{f(ey + .3)}" rx="1.5" ry=".6" style="fill:#1C2026;opacity:.16;filter:url(#tcC)"/>'
                 f'<path d="M{f(ax + 1)} {f(ey + .5)} H{f(bx - 1)}" style="fill:none;stroke:#1C2026;stroke-opacity:.12;stroke-width:1.4;stroke-linecap:round;filter:url(#tcC)"/>'
                 f'<path d="M{f(ax + 1)} {f(ey - .4)} H{f(bx - 1)}" style="fill:none;stroke:#fff;stroke-width:.7;stroke-linecap:round"/></g>')
        g += f'<defs>{mk}</defs>' + marks + f'<g mask="url(#{k}m)">{cast(pin, ey + 1.2)}{pin}</g>'
    SC.append(figure('Knappnålar som sticks genom två lager tyg', 'Nåla', 'Två lager ligger kant mot kant. Nålen sticks ner genom båda lagren en bit in från kanten, glider under dem och kommer upp igen, rakt över sömmen. Sedan skjuts den in tills huvudet ligger strax utanför kanten. Så kan maskinen sy fram till varje nål och dra ut den.', lay + seam + g, st, round(D - 2.6, 2)))

if want('u3'): pin_scene()

# ---------- sewing: two layers under the foot, their edge on the plate's 1.5 cm line; the needle goes down and up, and while it
# is up the feed dogs carry the cloth one stitch back. The seam comes out behind the foot, a stitch at a time.
class FootCam:
    # the presser foot tile's own view: X across, D towards you, H up
    def table(s, h=0): return f'matrix(1 0 .42 .5 80 {f(74 - h)})'
def machine_scene():
    key = 'u5'; cyc = 1.5; N = 8; D = cyc * (N + 1); T = lambda x: x / D; s_ = 3.2
    m = tile(src, 'Pressarfot och nål')
    m = m.replace('animation: needleUD 1.6s cubic-bezier(.45,0,.55,1) infinite', f'animation: {key}N {D}s linear infinite')
    m = reid(m, key)
    fc = FootCam(); H = -1.5
    layers = (tcloth(fc, poly([(-160, -260), (15.5, -260), (15.5, 260), (-160, 260)]), t=.5, h=H - .5, lift=.5)
              + tcloth(fc, poly([(-160, -260), (15, -260), (15, 260), (-160, 260)]), t=.5, h=H, lift=.4))
    stitches = ''.join(f'<path d="M0 {f(-k * s_ + 1.5)} V{f(-k * s_ - s_ + 2.5)}" style="{THREAD};stroke-width:1.1"/>' for k in range(-N - 2, 80))
    needle = [(0, 'transform:translateY(0px)')]; at = [(0, 0)]
    for k in range(N):
        a = k * cyc
        needle += [(T(a + cyc * .5), 'transform:translateY(12px)'), (T(a + cyc), 'transform:translateY(0px)')]
        # the needle is out of the cloth from about 3/4 of the way up: only then does the cloth move
        at += [(T(a + cyc * .74), -k * s_), (T(a + cyc), -(k + 1) * s_)]
    at += [(T(D - cyc * .6), -N * s_), (T(D - .01), -N * s_), (1, 0)]
    needle += [(1, 'transform:translateY(0px)')]
    # the same feed in the plate's plane (stitches) and on screen (the cloth, whose pieces carry their own matrix)
    st = (kf(key + 'F', [(t, tr(.42 * d, .5 * d)) for t, d in at]) + kf(key + 'G', [(t, tr(0, d)) for t, d in at]) + kf(key + 'N', needle))
    # stitches exist only where the needle has been: from the needle hole (D = 2) back
    work = (f'<defs><clipPath id="{key}bk"><rect x="-200" y="-400" width="400" height="402"/></clipPath></defs>'
            f'<g class="a" style="animation:{key}F {D}s cubic-bezier(.4,0,.6,1) infinite">{layers}</g>'
            f'<g transform="{fc.table(H)}"><g clip-path="url(#{key}bk)"><g class="a" style="animation:{key}G {D}s cubic-bezier(.4,0,.6,1) infinite">{stitches}</g></g></g>')
    # the cloth goes on the plate and over the feed dogs, under the foot
    pat = re.compile(r'(style="opacity: \.55" />\s*<path[^>]*/>\s*<path[^>]*/>\s*<path[^>]*/>)')
    assert len(pat.findall(m)) == 1
    m = pat.sub(lambda g: g.group(1) + work, m)
    SC.append(figure('Två lager tyg som matas under pressarfoten medan nålen syr', 'Sy på maskin', 'Tyget ligger under pressarfoten med kanten mot linjen för 1,5 cm på stygnplåten. Nålen går ner genom båda lagren och upp igen, och medan den är uppe för matarna tyget ett stygn bakåt. Sömmen kommer ut bakom foten, ett stygn i taget, lika långt från kanten hela vägen.', m, st, round(D - .3, 2)))

if want('u5'): machine_scene()


def mover(key, frames, dur, inner, ease='linear'):
    # frames: (seconds, x, y, rot); the tool's working point sits at (0, 0) of `inner`
    return f'<g class="a" style="animation:{key} {dur}s {ease} infinite">{inner}</g>', kf(key, [(t / dur, tr(x, y, r)) for t, x, y, r in frames])

def stitch_line(x0, x1, y, L=3.2, g=1.3, style=None):
    o, x = '', x0
    while x + L <= x1 + .01: o += f'M{f(x)} {f(y)} H{f(x + L)} '; x += L + g
    return f'<path d="{o}" style="{style or THREAD}"/>'

# ---------- chalk along a ruler: the ruler lies flat on the cloth; the chalk stands on its thin edge against the ruler's
# front edge, leaning back as it is drawn along, and the line comes out behind it
def chalk_draw():
    # tailor's chalk seen face-on, standing on one edge, contact point at (0, 0): a flat triangle with bevelled edges,
    # its thickness running back to the right
    tri = [(-21, 0), (3, 0), (-9, -20)]
    ang = math.radians(16)
    R = lambda q: (q[0] * math.cos(ang) - q[1] * math.sin(ang), q[0] * math.sin(ang) + q[1] * math.cos(ang))
    fr = [R(q) for q in tri]; dx, dy = 2.6, -2.0
    bk = [(x + dx, y + dy) for x, y in fr]
    def rnd(P, r=2.2):
        # a triangle with its corners rounded
        o = []
        for i in range(3):
            a, b, c = P[i - 1], P[i], P[(i + 1) % 3]
            u = unit(b, a)[0]; v = unit(b, c)[0]
            o.append(('L', (b[0] + u[0] * r, b[1] + u[1] * r))); o.append(('Q', b, (b[0] + v[0] * r, b[1] + v[1] * r)))
        d = f'M{f(o[0][1][0])} {f(o[0][1][1])}'
        for op in o[1:] + o[:1]:
            d += f' L{f(op[1][0])} {f(op[1][1])}' if op[0] == 'L' else f' Q{f(op[1][0])} {f(op[1][1])} {f(op[2][0])} {f(op[2][1])}'
        return d + ' Z'
    hull = rnd(fr) + ' ' + rnd(bk)
    inset = [lerp(q, ((fr[0][0] + fr[1][0] + fr[2][0]) / 3, (fr[0][1] + fr[1][1] + fr[2][1]) / 3), .17) for q in fr]
    # the side faces between front and back
    side = ''.join(f'M{f(fr[i][0])} {f(fr[i][1])} L{f(fr[(i + 1) % 3][0])} {f(fr[(i + 1) % 3][1])} L{f(bk[(i + 1) % 3][0])} {f(bk[(i + 1) % 3][1])} L{f(bk[i][0])} {f(bk[i][1])} Z ' for i in (0, 1, 2))
    import random; rr = random.Random(3); grain = ''
    for _ in range(60):
        u, v = rr.random(), rr.random()
        if u + v > 1: u, v = 1 - u, 1 - v
        x = inset[0][0] + (inset[1][0] - inset[0][0]) * u + (inset[2][0] - inset[0][0]) * v; y = inset[0][1] + (inset[1][1] - inset[0][1]) * u + (inset[2][1] - inset[0][1]) * v
        grain += f'M{f(x)} {f(y)} h.01 '
    shade = ''.join(f'<path d="M{f(lerp(fr[1], fr[2], t)[0] - 1.2)} {f(lerp(fr[1], fr[2], t)[1] - .2)} l{f(-1.8 + t)} {f(.4)}" style="fill:none;stroke:#1C2026;stroke-opacity:.45;stroke-width:.6;stroke-linecap:round"/>' for t in (.15, .3, .45, .6, .75))
    return (f'<path d="{side}" style="fill:#fff;stroke:#1C2026;stroke-width:.7;stroke-linejoin:round"/>'
            f'<path d="{hull}" style="fill:none;stroke:#1C2026;stroke-width:1.2;stroke-linejoin:round"/>'
            f'<path d="{rnd(fr)}" style="fill:#fff;stroke:#1C2026;stroke-width:1.1;stroke-linejoin:round"/>'
            f'<path d="{poly(inset)}" style="fill:none;stroke:#1C2026;stroke-opacity:.35;stroke-width:.6;stroke-linejoin:round"/>'
            f'<path d="{grain}" style="fill:none;stroke:#1C2026;stroke-opacity:.3;stroke-width:.8;stroke-linecap:round"/>' + shade)
def chalk_scene(YL=28.5):
    key = 'u6'; D = 7.0; T = lambda x: x / D
    cam = Cam(74, 82); X0, X1, Y0, Y1 = -56, 62, -40, 50
    yr = 8                                             # the ruler's front edge, along x
    rl = tool(src, 'Linjal', key + 'r')
    ruler = f'<g transform="{cam.flat(.2)}">{place(rl, (-50, yr), (13.2, 70), .82, 10.3)}</g>'
    yl = yr - YL            # the line on the cloth, just in front of the ruler's front edge
    x0, x1 = -42, 46; ys = cam.p(0, yl)[1]
    sx = lambda x: cam.p(x, yl)[0]
    ch = chalk_draw()
    g = f'<g class="a" style="animation:{key}M {D}s cubic-bezier(.45,0,.55,1) infinite"><g transform="scale(.62)">{ch}</g></g>'
    fr = [(0, sx(x0) - 30, ys - 16), (.5, sx(x0) - 30, ys - 16), (1.2, sx(x0), ys), (4.6, sx(x1), ys), (5.1, sx(x1) + 8, ys - 12), (6.3, sx(x0) - 30, ys - 16), (D, sx(x0) - 30, ys - 16)]
    k1 = kf(key + 'M', [(t / D, tr(x, y)) for t, x, y in fr])
    rv = kf(key + 'R', [(0, tr(sx(x0), 0)), (T(1.2), tr(sx(x0), 0)), (T(4.6), tr(sx(x1), 0)), (1, tr(sx(x1), 0))])
    fade = kf(key + 'F', [(0, 'opacity:0'), (T(1.15), 'opacity:0'), (T(1.2), 'opacity:1'), (T(D - .4), 'opacity:1'), (1, 'opacity:0')])
    line = (f'<defs><clipPath id="{key}k"><rect class="a" x="-200" y="0" width="200" height="120" style="animation:{key}R {D}s cubic-bezier(.45,0,.55,1) infinite"/></clipPath></defs>'
            f'<g clip-path="url(#{key}k)" style="animation:{key}F {D}s linear infinite"><g transform="{cam.table()}">'
            # a rubbed line: a broad soft stroke where the edge dragged, a denser core, both grainy and a little uneven
            + ''.join(f'<path d="{poly([(x0 + .4 * j, yl + dy), (x0 / 2, yl + dy + .25), (x1 - .4 * j, yl + dy - .15)], False)}" style="fill:none;stroke:#1C2026;stroke-opacity:{op};stroke-width:{w};stroke-linecap:round;filter:url(#tchalk)"/>' for j, (dy, w, op) in enumerate(((0, 3.4, .22), (.2, 1.8, .42), (-.45, 1.1, .3))))
            + '</g></g>')
    inner = (tcloth(cam, poly([(X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1)])) + lit(ruler) + line + cast(g, ys) + g)
    inner = f'<g transform="translate(80 64) scale(1.3) translate({f(-cam.p(2, yl)[0])} {f(-cam.p(2, yl)[1] + 8)})">{inner}</g>'
    SC.append(figure('Skräddarkrita som drar en linje längs en linjal', 'Krita längs linjal', 'Linjalen ligger still på tyget. Kritan står på tyget med sin tunna kant tätt mot linjalens kant och dras längs den hela vägen. Bakom den ligger ett kornigt kritstreck på tyget, tätast där kanten tryckte.', inner, k1 + rv + fade, 4.8))

# ---------- seam gauge: the slider set at the seam allowance, a mark at its end, then on along the edge
def gauge_scene():
    key = 'u7'; D = 8.4; T = lambda x: x / D
    edge = 98; sa = 13.5
    gg = place(tool(src, 'Sömmätare', key + 'g'), (0, 0), (26.6, 74.9), .5, -72)
    o = Old(56, .85)
    pen = place(tool(src, 'Markeringspenna', key + 'p'), (0, 0), (131.1, 35.4), .42 * o.a, 118)
    xs = [34, 60, 86, 112]; m_ = edge - sa + .3
    gf, pf, dots, st = [(0, -20, edge, 0)], [(0, 150, m_, 40)], '', ''
    t = .5
    for i, x in enumerate(xs):
        gf += [(t, x - 22 if i == 0 else xs[i - 1], edge, 0), (t + .6, x, edge, 0)]
        pf += [(t + .6, x + 4, m_, 12), (t + 1.0, x + .4, m_, 0), (t + 1.25, x + .4, m_, 0), (t + 1.55, x + 6, m_, 12)]
        st += kf(f'{key}d{i}', [(0, 'opacity:0'), (T(t + 1.05), 'opacity:0'), (T(t + 1.2), 'opacity:1'), (T(D - .4), 'opacity:1'), (1, 'opacity:0')])
        dots += f'<g style="animation:{key}d{i} {D}s linear infinite"><path d="M{f(x - 2.2)} {f(edge - sa)} H{f(x + 2.2)}" style="fill:none;stroke:#1C2026;stroke-opacity:.5;stroke-width:1.6;stroke-linecap:round"/></g>'
        t += 1.7
    gf += [(t + .4, xs[-1] + 6, edge, 0), (t + 1.2, 180, edge, 0), (D, 180, edge, 0)]
    pf += [(t + 1.0, 170, m_, 40), (D, 170, m_, 40)]
    pf = [pf[0]] + pf[1:]
    g1, k1 = mover(key + 'G', gf, D, gg, 'cubic-bezier(.45,0,.55,1)')
    g2, k2 = mover(key + 'P', o.frames(pf), D, pen, 'cubic-bezier(.45,0,.55,1)')
    inner = o.g(cloth(poly([(8, 14), (152, 14), (152, edge), (8, edge)])) + dots + lit(g1)) + cast(g2, o.p(0, m_)[1]) + g2
    SC.append(figure('Sömmätare längs tygkanten och markeringspenna som sätter märken', 'Mäta sömsmån', 'Sömmätarens skjutmarkör står på 1,5 cm. Måttet läggs med änden mot kanten, och pennan sätter ett märke vid markören. Sedan flyttas måttet längs kanten. Märkena blir en linje lika långt in hela vägen.', inner, k1 + k2 + st, round(t, 2)))

# ---------- pressing: the iron glides over the cloth, and the creases are gone where it has been
def iron_scene():
    # rumpled cloth: soft folds with real relief all over the piece. The iron is set down past the right edge and glides left
    # point first; just in front of the point the folds bunch up and are pushed along a little, under the sole they go flat,
    # and behind it the cloth lies smooth. Folds outside the sole's width stay. At the end the iron lifts away
    key = 'u8'; D = 7.6; T = lambda x: x / D
    m = tile(src, 'Strykjärn')
    m = m.replace('animation: ironGo 6s cubic-bezier(.45,0,.55,1) infinite; ', '').replace('animation: ironSh 6s cubic-bezier(.45,0,.55,1) infinite', '')
    m = re.sub(r'<path class="hl" d="\{\{icS\}\}".*?</path>', '', m, flags=re.S)
    m = reid(noshadow(m), key)
    cam = Cam(76, 70); X0, X1, Y0, Y1 = -60, 56, -26, 24; yb, W = 0, 24
    iron = place(m, (0, 0), (20.2, 98), .45)                     # the sole's point on the table
    sm = lambda u: 0 if u <= 0 else 1 if u >= 1 else u * u * (3 - 2 * u)
    # the iron: (t, point x, height)
    K = [(0, 120, 26), (.7, 60, 0), (4.5, -64, 0), (5.3, -70, 40), (5.31, 140, 40), (D, 120, 26)]
    def at(t):
        for (ta, xa, ha), (tb, xb, hb) in zip(K, K[1:]):
            if ta <= t <= tb: u = sm((t - ta) / (tb - ta)) if tb - ta > .02 else 1; return xa + (xb - xa) * u, ha + (hb - ha) * u
        return K[-1][1], K[-1][2]
    import random; R = random.Random(11)
    folds = []
    for i in range(13):
        c = X0 + 6 + i * (X1 - X0 - 10) / 12 + R.uniform(-3, 3); ya = R.uniform(Y0 - 2, Y0 + 14); yz = R.uniform(Y1 - 14, Y1 + 2)
        folds.append((c, R.uniform(-.7, .5), R.uniform(0, 6), max(Y0 + .5, ya), min(Y1 - .5, yz), R.uniform(.6, 1.4)))
    NY = 10; ts = [i * .19 for i in range(int(D / .19) + 1)] + [D]
    pressed = [[[0] * NY for _ in folds] for _ in ts]
    run = [[0] * NY for _ in folds]
    style = ''; g = ''
    for fi, (c, sl, ph, ya, yz, A) in enumerate(folds):
        sh_, hi_, rg_ = [], [], []
        for ti, t in enumerate(ts):
            xt, ht = at(t); down = 1 - sm(ht / 3)
            if t > D - 1.3: run[fi] = [r * (1 - sm((t - (D - 1.3)) / 1.1)) for r in run[fi]]    # the cloth rumples back for the next round
            top, bl, br = [], [], []
            for j in range(NY):
                y = ya + (yz - ya) * j / (NY - 1); u = j / (NY - 1)
                x = c + sl * y + 3.4 * math.sin(y / 7 + ph)
                inY = sm((W / 2 - abs(y - yb + 5)) / 2)    # the sole runs back from its point, so its strip lies a little behind it
                if down: run[fi][j] = max(run[fi][j], inY * sm((x - xt) / 3 + .5))
                bunch = inY * down * sm(1 - (xt - x) / 8) * (1 if x < xt else 0)
                amp = A * math.sin(math.pi * u) ** .5 * (1 - run[fi][j]) * (1 + .6 * bunch)
                x -= 1.6 * bunch
                h = 2.0 * amp; w = 3.6 * amp + .01
                top.append(cam.p(x, y, h)); bl.append(cam.p(x - w, y)); br.append(cam.p(x + w * 1.3, y))
            sh_.append((T(t), f'd:path("{poly(top + br[::-1])}")')); hi_.append((T(t), f'd:path("{poly(top + bl[::-1])}")')); rg_.append((T(t), f'd:path("{poly(top, False)}")'))
        k = f'{key}f{fi}'
        style += kf(k + 's', sh_) + kf(k + 'h', hi_) + kf(k + 'r', rg_)
        style += f'.{k}s{{animation:{k}s {D}s linear infinite}}.{k}h{{animation:{k}h {D}s linear infinite}}.{k}r{{animation:{k}r {D}s linear infinite}}'
        d0 = lambda L: L[0][1][8:-2]
        g += (f'<path class="{k}s" d="{d0(sh_)}" style="fill:#1C2026;opacity:.07;filter:url(#tcS)"/>'
              f'<path class="{k}s" d="{d0(sh_)}" style="fill:#1C2026;opacity:.09;filter:url(#tcC)"/>'
              f'<path class="{k}h" d="{d0(hi_)}" style="fill:#1C2026;opacity:.025"/>'
              f'<path class="{k}r" d="{d0(rg_)}" style="fill:none;stroke:#fff;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round"/>')
    mv = [(T(t), tr(*cam.p(at(t)[0], yb, at(t)[1]))) for t in ts]
    style += kf(key + 'M', mv)
    ig = f'<g class="a" style="animation:{key}M {D}s linear infinite">{iron}</g>'
    # only the sole touches the cloth, so only the sole throws a shadow: close under it and to the right, staying on the table when it lifts
    style += kf(key + 'S', [(T(t), tr(*cam.p(at(t)[0], yb, 0)) + f';opacity:{f(1 - .7 * sm(at(t)[1] / 26))}') for t in ts])
    sole = place('<path d="{{idD}}" style="fill:#1C2026"/>', (0, 0), (20.2, 98), .45)
    shd = (f'<g class="a" style="animation:{key}S {D}s linear infinite"><g transform="translate(1.6 2.6)" style="opacity:.16;filter:url(#tcS)">{sole}</g>'
           f'<g transform="translate(.5 .8)" style="opacity:.3;filter:url(#tcC)">{sole}</g></g>')
    inner = tcloth(cam, poly([(X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1)])) + g + shd + ig
    SC.append(figure('Strykjärn som glider över skrynkligt tyg och pressar det slätt', 'Pressa', 'Tyget ligger skrynkligt. Strykjärnet ställs ner på sin sula och glider långsamt fram med spetsen först. Framför spetsen trycks vecken ihop och skjuts lite framåt, under sulan blir de platta, och bakom ligger tyget slätt. Vecken utanför sulans bredd finns kvar.', inner, style, 4.9))

if want('u6'): chalk_scene()
if want('u7'): gauge_scene()
if want('u8'): iron_scene()

# ---------- unpicking, seen side-on, one stitch at a time: the ripper's long point goes in under a stitch, the thread rides
# up on it, and as the point goes on the thread slides down into the fork, where the blade cuts it; the two ends spring up.
# Then the ripper steps back and takes the next stitch, with the same small movement every time
def rip_scene():
    key = 'u9'; N = 5; cyc = 1.35; D = .4 + cyc * N + 1.0; T = lambda x: x / D
    cam = Cam(58, 80); ys = 12; sc = .42
    # laid as in its tile, the long point's tip sits 10.5 right of the place point; turned round, it points left with the ball above
    rp = f'<g transform="rotate(180) scale({sc}) translate(-10.5 .5)">{place(tool(src, "Sprättkniv", key), (0, 0), (118.2, 36.4), 1, 29.9)}</g>'
    CR = 26.5 * sc                                        # tip to the blade in the fork
    lay = (tcloth(cam, poly([(-62, -28), (70, -28), (70, 50), (-62, 50)]), t=.6)
           + tcloth(cam, poly([(-61.4, -27.4), (69.4, -27.4), (69.4, 49.4), (-61.4, 49.4)]), t=.6, h=.6, lift=.5))
    ex0, ey = cam.p(0, ys, 1.2); sx = lambda x: ex0 + x
    Ls, gap = 5, 2.2; P = Ls + gap
    xs = [12 - i * P for i in range(N)]                   # the stitches to unpick, right to left (each from x to x + Ls)
    rest = ''.join(f'M{f(sx(x))} {f(ey)} h{Ls}' for x in [12 - i * P for i in range(N, N + 4)] + [12 + P, 12 + 2 * P])
    ease = lambda u: u * u * (3 - 2 * u)
    K = [(0, xs[0] + Ls + 26, 18, -16)]; t = .4; cuts = []
    for i, a in enumerate(xs):
        b = a + Ls; m = a + Ls / 2
        K += [(t, b + 4, 3, -14), (t + .25, b, 0, -14), (t + .45, b - 1.5, -.7, -6), (t + .8, a - 1.5, .5, -5), (t + 1.05, m - CR, 1.2, -6)]
        cuts.append((t + .45, t + 1.05, a, b)); t += cyc
    K += [(t + .3, xs[-1] + 10, 18, -16), (D, xs[0] + Ls + 26, 18, -16)]
    S = []
    for (t1, x1, h1, a1), (t2, x2, h2, a2) in zip(K, K[1:]):
        for j in range(4):
            u = ease(j / 4); S.append((t1 + (t2 - t1) * j / 4, x1 + (x2 - x1) * u, h1 + (h2 - h1) * u, a1 + (a2 - a1) * u))
    S.append(K[-1])
    mv = kf(key + 'M', [(tt / D, f'transform:translate({f(sx(x))}px,{f(ey - h)}px) rotate({f(an)}deg)') for tt, x, h, an in S])
    st = mv
    stitches = ''
    for i, (t1, t2, a, b) in enumerate(cuts):
        m = (a + b) / 2; A, B, M = sx(a), sx(b), sx(m)
        def halves(e1, e2, c1, c2):
            return f'd:path("M{f(A)} {f(ey)} Q{f(c1[0])} {f(c1[1])} {f(e1[0])} {f(e1[1])} M{f(B)} {f(ey)} Q{f(c2[0])} {f(c2[1])} {f(e2[0])} {f(e2[1])}")'
        flat = halves((M, ey), (M, ey), (A + 1.2, ey), (B - 1.2, ey))
        lift = lambda hh: halves((M, ey - hh), (M, ey - hh), (A + 1.4, ey - hh * .55), (B - 1.4, ey - hh * .55))
        cut = halves((A + 1.4, ey - 1.7), (B - 1.5, ey - 1.5), (A + 1.3, ey - .2), (B - 1.2, ey - .3))
        snap = halves((A + 1.9, ey - 2.3), (B - 2.0, ey - 2.1), (A + 1.2, ey - .3), (B - 1.1, ey - .4))
        k = f'{key}s{i}'
        st += kf(k, [(0, flat), (T(t1 + .1), flat), (T(t2 - .3), lift(.9)), (T(t2 - .02), lift(1.6)), (T(t2 + .04), snap), (T(t2 + .2), cut), (T(D - .4), cut), (T(D - .1), flat), (1, flat)])
        stitches += f'<path class="{k}" d="M0 0" style="{THREAD};stroke-width:1.1"/>'
        st += f'.{k}{{animation:{k} {D}s linear infinite}}'
    mk = (f'<mask id="{key}m" maskUnits="userSpaceOnUse" x="-50" y="-50" width="260" height="220"><rect x="-50" y="-50" width="260" height="220" fill="#fff"/>'
          f'<rect x="-50" y="{f(ey + .1)}" width="260" height="80" fill="#000"/></mask>')
    tool_ = f'<g class="a" style="animation:{key}M {D}s linear infinite">{rp}</g>'
    inner = (lay + f'<path d="{rest}" style="{THREAD};stroke-width:1.1"/>' + f'<defs>{mk}</defs><g mask="url(#{key}m)">{cast(tool_, ey)}</g>'
             + stitches + f'<g mask="url(#{key}m)">{tool_}</g>')
    zx, zy, Z = sx(-2), ey - 6, 1.7   # close in on the seam
    inner = f'<g transform="translate(80 62) scale({Z}) translate({f(-zx)} {f(-zy)})">{inner}</g>'
    SC.append(figure('Sprättkniv som skär upp en söm stygn för stygn', 'Sprätta upp en söm', 'Den långa spetsen sticks in under ett stygn, och kulan stannar ovanpå tyget. Tråden glider upp på spetsen och ner i klykan, där eggen skär av den, och de två ändarna fjädrar upp. Sedan tar sprättkniven nästa stygn, ett i taget.', inner, st, round(D - .6, 2)))

# ---------- threading elastic through a casing: the bodkin goes in at one end, shows as a bump under the cloth, and comes out at the other
def bodkin_scene():
    key = 'ua'; D = 8.0; T = lambda x: x / D
    # the clamp from the tile, its ring at rest: the jaws hold the elastic and the closed end leads
    m = tile(src, 'Trädnål'); m = m[:m.index('</defs>') + 7] + m[m.index('<g data-part="clamp">'):]
    m = re.sub(r'<path class="hl"[^>]*pathLength.*?</path>', '', m).replace('class="a" ', '').replace('style="animation: bkRing 7s cubic-bezier(.45,0,.55,1) infinite"', '')
    bk = place(reid(noshadow(m), key), (0, 0), (43.5, 26.6), .45, -16.7)   # the jaws at (0, 0), pointing right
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
    inner = Old(72).g(inner)
    SC.append(figure('Trädnål som drar resår genom en kanal i tyget', 'Trä resår', 'Kanalen är tygets överkant, vikt ner och sydd fast, öppen i båda sidorna. Trädnålen går in i öppningen med resåren fastklämd i käkarna, låst av ringen. Inne i kanalen syns den som en bula som skjuts fram under tyget, och vid andra änden kommer den ut med resåren efter sig.', inner, k1 + reset, 6.4))

if want('u9'): rip_scene()
if want('ua'): bodkin_scene()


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
    inner = bump + ins + out + c + f'<g mask="url(#{key}i)" filter="url(#{key}bf)">{g}</g>' + mouth + f'<g mask="url(#{key}o)">{lit(g)}</g>'
    st = k1 + dk + sm + f'.{key}p{{animation:{key}P {D}s cubic-bezier(.45,0,.55,1) infinite}}.{key}s{{animation:{key}S {D}s cubic-bezier(.45,0,.55,1) infinite}}'
    inner = Old(46, 1.6, 74).g(inner)
    SC.append(figure('Vändpinne som trycker ut ett hörn inifrån', 'Vända hörn', 'Biten är sydd runt tre sidor och vänd rätt ut genom öppningen, och hörnet är trubbigt. Vändpinnen förs in genom öppningen och syns som en bula under tyget. Spetsen trycker försiktigt ut hörnet tills det blir spetsigt.', inner, st, 4.0))

# ---------- backstitch by hand, seen side-on: the needle turns tip down over the end of the last stitch, goes in, slides
# just under the cloth (which lies over it as a fine ridge) and comes up one stitch ahead of the thread; it is pulled
# through and up, the thread lays the new stitch back to where it went in, and the needle turns over for the next one
def hand_needle(Ln=30):
    body = f'M0 0 L-8 -.7 L{-Ln + 3} -.95 Q{-Ln} -1 {-Ln} 0 Q{-Ln} 1 {-Ln + 3} .95 L-8 .7 Z'
    return (f'<path d="{body}" style="fill:#fff;stroke:#1C2026;stroke-width:1;stroke-linejoin:round"/>'
            f'<path d="M{-Ln + 1.6} 0 H{-Ln + 5.6}" style="fill:none;stroke:#1C2026;stroke-width:.9;stroke-linecap:round"/>'
            f'<path d="M-8 -.12 H{-Ln + 7}" style="fill:none;stroke:#1C2026;stroke-opacity:.22;stroke-width:.5"/>')
def backstitch_scene():
    key = 'uc'; N = 4; cyc = 2.3; D = cyc * N + 1.2; T = lambda x: x / D
    cam = Cam(70, 80); Ln = 40; L = 12; ys = 12
    lay = tcloth(cam, poly([(-62, -30), (66, -30), (66, 52), (-62, 52)]))
    ex0, ey = cam.p(0, ys)                            # x = 0 on the stitch line, on screen
    sx = lambda x: ex0 + x
    A0 = -22
    ease = lambda u: u * u * (3 - 2 * u)
    # key states of the needle: (t, tip x along the line, height of the tip, angle; + tip down)
    K = [(0, A0 - L - 10, 26, 24)]
    under, sts, holes = [], [], []
    t = .3
    for i in range(N):
        A = A0 + i * L; B = A - L; C = A + L
        e_at_B = None
        K += [(t, B - 6, 6, 24), (t + .35, B, 0, 24), (t + .62, B + 3.2, -1.5, 14), (t + 1.0, C, .25, 0), (t + 1.1, C + 3, .25, 0)]
        tb = t + 1.1 + (B + Ln - (C + 3)) / (Ln - 3) * .45   # the eye reaches B on its way under
        K += [(tb, B + Ln, .25, 0), (t + 1.55, C + Ln, .25, 0), (t + 1.85, C + Ln + 5, 9, -22)]
        under.append((t + .95, t + 1.55, B, C)); sts.append((tb, B, A)); holes.append((t + .35, t + 1.55, B, C))
        t += cyc
    K += [(t, A0 - L - 10, 26, 24), (D, A0 - L - 10, 26, 24)]
    # between key states the needle turns over and moves on smoothly; sample it so the thread can follow its eye
    S = []
    for (t1, x1, h1, a1), (t2, x2, h2, a2) in zip(K, K[1:]):
        n = 1 if (a1 == a2 and h1 == h2) else 6
        for j in range(n):
            u = ease(j / n); S.append((t1 + (t2 - t1) * j / n, x1 + (x2 - x1) * u, h1 + (h2 - h1) * u, a1 + (a2 - a1) * u))
    S.append(K[-1])
    tip = lambda x, h: (sx(x), ey - h)
    def eye(x, h, a):
        X, Y = tip(x, h); r = math.radians(a); return (X - Ln * math.cos(r), Y - Ln * math.sin(r))
    nk = kf(key + 'M', [(tt / D, f'transform:translate({f(tip(x, h)[0])}px,{f(tip(x, h)[1])}px) rotate({f(a)}deg)') for tt, x, h, a in S])
    # the thread: from where it last came up to the eye; once the eye is under, only the new stitch shows, until it comes up ahead
    def exit_at(tt):
        e = A0
        for (t1, t2, B, C) in under:
            if tt >= t2 - 1e-6: e = C
        return e
    def thr(tt, x, h, a):
        for (t1, t2, B, C) in under:
            tb = [q[0] for q in sts if q[1] == B][0]
            if tb + 1e-6 < tt < t2 - 1e-6:
                P = (sx(C), ey); return f'M{f(P[0])} {f(P[1])} Q{f(P[0])} {f(P[1])} {f(P[0])} {f(P[1])}'
        P = (sx(exit_at(tt)), ey); E = eye(x, h, a); d = math.hypot(E[0] - P[0], E[1] - P[1])
        sag = max(0, 7 - d * .18)
        return f'M{f(P[0])} {f(P[1])} Q{f((P[0] + E[0]) / 2)} {f(min(ey - .3, (P[1] + E[1]) / 2 + sag))} {f(E[0])} {f(E[1])}'
    tk = kf(key + 'T', [(tt / D, f'd:path("{thr(tt, x, h, a)}")') for tt, x, h, a in S])
    st = nk + tk + f'.{key}th{{animation:{key}T {D}s linear infinite}}'
    # under the surface: below the stitch line on screen, and between the two holes while the needle lies under the cloth
    mk = (f'<mask id="{key}m" maskUnits="userSpaceOnUse" x="-50" y="-50" width="260" height="220"><rect x="-50" y="-50" width="260" height="220" fill="#fff"/>'
          f'<rect x="-50" y="{f(ey + .15)}" width="260" height="80" fill="#000"/>')
    marks, stitches = '', ''
    for i, ((t1, t2, B, C), (tb, Bs, As), (h1, h2, _, _)) in enumerate(zip(under, sts, holes)):
        o = f'{key}u{i}'; on = lambda a_, b_: kf(o if a_ == t1 else o + 'h', [(0, 'opacity:0'), (T(a_), 'opacity:0'), (T(a_ + .02), 'opacity:1'), (T(b_), 'opacity:1'), (T(b_ + .02), 'opacity:0'), (1, 'opacity:0')])
        st += on(t1, t2) + on(h1, h2)
        mk += f'<rect x="{f(sx(B) + .8)}" y="{f(ey - 3)}" width="{f(C - B - 1.6)}" height="4" fill="#000" style="animation:{o} {D}s linear infinite"/>'
        marks += (f'<g style="animation:{o}h {D}s linear infinite">' + ''.join(f'<ellipse cx="{f(sx(x))}" cy="{f(ey + .3)}" rx="1.3" ry=".5" style="fill:#1C2026;opacity:.18;filter:url(#tcC)"/>' for x in (B, C)) + '</g>'
                  f'<g style="animation:{o} {D}s linear infinite"><path d="M{f(sx(B) + 1)} {f(ey + .5)} H{f(sx(C) - 1)}" style="fill:none;stroke:#1C2026;stroke-opacity:.12;stroke-width:1.4;stroke-linecap:round;filter:url(#tcC)"/>'
                  f'<path d="M{f(sx(B) + 1)} {f(ey - .45)} H{f(sx(C) - 1)}" style="fill:none;stroke:#fff;stroke-width:.7;stroke-linecap:round"/></g>')
        st += kf(f'{key}s{i}', [(0, 'opacity:0'), (T(tb), 'opacity:0'), (T(tb + .01), 'opacity:1'), (T(D - .5), 'opacity:1'), (T(D - .3), 'opacity:0'), (1, 'opacity:0')])
        stitches += f'<g style="animation:{key}s{i} {D}s linear infinite"><path d="M{f(sx(Bs) + .3)} {f(ey)} H{f(sx(As) - .3)}" style="{THREAD}"/></g>'
    mk += '</mask>'
    # the thread already comes up at the start of the line
    guide = f'<path d="{poly([(A0 - L - 4, ys), (A0 + N * L + 6, ys)], False)}" transform="{cam.table()}" style="{CHALK};stroke-opacity:.12"/>'
    nd = f'<g class="a" style="animation:{key}M {D}s linear infinite">{hand_needle(Ln)}</g>'
    inner = (lay + guide + marks + stitches + f'<defs>{mk}</defs><g mask="url(#{key}m)"><path class="{key}th" d="M0 0" style="{THREAD}"/>{cast(nd, ey)}{nd}</g>')
    SC.append(figure('Handsömnadsnål som syr förstygn längs en linje', 'Förstygn för hand', 'Tråden kommer upp på linjen. Nålen vänds med spetsen ner och sticks ner där förra stygnet slutade, glider in under tyget och kommer upp ett stygn framför tråden. Den dras igenom och upp, tråden lägger stygnet bakåt, och nålen vänds för nästa. Stygnen ligger kant i kant som en maskinsöm.', inner, st, round(D - .6, 2)))

if want('ub'): corner_scene()
if want('uc'): backstitch_scene()


# ---------- rotary cutter along a ruler: the blade rolls along the ruler's edge, the cut follows, the strip comes away
def rotary_scene():
    key = 'ud'; D = 7.0; T = lambda x: x / D
    m = tile(src, 'Rullkniv')
    m = re.sub(r'<defs>.*?</defs>', lambda d: d.group(0).replace(re.search(r'<clipPath id="cCut">.*?</clipPath>', d.group(0), re.S).group(0), ''), m, count=1, flags=re.S)
    m = re.sub(r'<g clip-path="url\(#cCut\)">.*?</g></g>', '', m, flags=re.S)
    m = m.replace('animation: rcGo 6s cubic-bezier(.45,0,.55,1) infinite', '').replace('animation: rcSpin 6s cubic-bezier(.45,0,.55,1) infinite', f'animation: {key}W {D}s cubic-bezier(.45,0,.55,1) infinite')
    m = re.sub(r'<path class="hl" d="\{\{rcGl\}\}".*?</path>', '', m, flags=re.S)
    m = reid(noshadow(m), key)
    yc = 92; o = Old(yc - 18)
    rc = place(m, (0, 0), (52, 93), .62 * o.a)   # the cut, along the ruler's front edge
    ruler = (f'<path d="M6 {yc - 7.5} H154 V{yc - 1.6} H6 Z" style="fill:#fff;stroke:#1C2026;stroke-width:1.1"/>'
             f'<path d="M6 {yc - 1.6} H154 V{yc} H6 Z" style="fill:#fff;stroke:#1C2026;stroke-width:1.1"/>'
             + ''.join(f'<path d="M{x} {yc - 7.5} v{2.2 if (x - 10) % 10 else 3.6}" style="fill:none;stroke:#1C2026;stroke-opacity:.55;stroke-width:.7"/>' for x in range(10, 152, 2))
             + f'<path d="M7 {yc - 6.4} H153" style="fill:none;stroke:#fff;stroke-width:.8"/>')
    back = cloth(poly([(8, 46), (152, 46), (160, yc), (0, yc)]), .4)
    strip = cloth(poly([(0, yc), (160, yc), (160, 110), (0, 110)]), .4)
    x0, x1 = 146, 14
    g, k1 = mover(key + 'M', o.frames([(0, x0 + 30, yc, 30), (.4, x0 + 30, yc, 30), (1.1, x0, yc, 0), (4.4, x1, yc, 0), (5.0, x1 - 30, yc, 30), (D, x1 - 30, yc, 30)]), D, rc, 'cubic-bezier(.45,0,.55,1)')
    spin = kf(key + 'W', [(0, 'transform:rotate(0deg)'), (T(1.1), 'transform:rotate(0deg)'), (T(4.4), f'transform:rotate({f(-(x0 - x1) / (19.5 * .62) * 180 / math.pi)}deg)'), (1, f'transform:rotate({f(-(x0 - x1) / (19.5 * .62) * 180 / math.pi)}deg)')])
    cutk = kf(key + 'C', [(0, tr(x0, 0)), (T(1.1), tr(x0, 0)), (T(4.4), tr(x1, 0)), (1, tr(x1, 0))])
    slide = kf(key + 'S', [(0, tr(0, 0)), (T(4.9), tr(0, 0)), (T(5.8), tr(0, 3.2)), (T(D - .5), tr(0, 3.2)), (T(D - .05), tr(0, 0)), (1, tr(0, 0))])
    cut = (f'<defs><clipPath id="{key}k"><rect class="a" x="0" y="0" width="200" height="120" style="animation:{key}C {D}s cubic-bezier(.45,0,.55,1) infinite"/></clipPath></defs>'
           f'<g clip-path="url(#{key}k)"><path d="M0 {yc + .2} H160" style="{CUT}"/></g>')
    inner = o.g(back + f'<g class="a" style="animation:{key}S {D}s cubic-bezier(.45,0,.55,1) infinite">{strip}{cut}</g>' + lit(ruler)) + cast(g, o.p(0, yc)[1]) + g
    SC.append(figure('Rullkniv som skär längs en linjal', 'Rullkniv längs linjal', 'Linjalen hålls still på tyget. Rullkniven står upprätt med bladet tätt mot linjalens kant och rullar längs den, och snittet följer bakom bladet. Remsan framför snittet är fri och glider undan.', inner, k1 + spin + cutk + slide, 5.9))

# ---------- clips: pushed onto the edge of two layers one after another, the flat base sliding under the cloth (which rides up
# over it) and the jaw lying on top; the fabric's edge stops in the throat by the hinge
def clip_scene(BT=64.2):   # BT: the top of the base plate in the tile; the cloth covers the base up to it
    key = 'ue'; D = 8.0; T = lambda x: x / D
    cam = Cam(66, 86); Xe, X1, Y0, Y1 = -34, 70, -36, 78
    sc = .42; throat, bottom, slit, tipx = (63.05, 73.55), 73.55, 69.05, 116.9
    hs = (bottom - BT) * sc; reach = (tipx - throat[0]) * sc
    m = tool(src, 'Tygclips', key)
    lay = (tcloth(cam, poly([(Xe, Y0), (X1, Y0), (X1, Y1), (Xe, Y1)]), t=.6)
           + tcloth(cam, poly([(Xe + .5, Y0 + .6), (X1 - .6, Y0 + .6), (X1 - .6, Y1 - .6), (Xe + .5, Y1 - .6)]), t=.6, h=.6, lift=.5))
    seam = f'<path d="{poly([(Xe + 15, Y0 + 3), (Xe + 15, Y1 - 3)], False)}" transform="{cam.table(1.2)}" style="{CHALK}"/>'
    def tent(s_):
        # the cloth lifted over the clip's base, from the edge to the base's end, then down to the table
        x1 = max(0.01, reach + s_); H = hs if s_ > -90 else 0.01
        top = [(0, -H), (x1 * .5, -H), (x1, -H)] + [(x1 + 4.5 * u, -H * (1 - u * u * (3 - 2 * u))) for u in (.33, .66, 1)]
        dr = lambda q: 1.2 * (-q[1]) + .01
        foot = [(q[0] - KX * dr(q), KY * dr(q)) for q in top]
        return poly(top + foot[::-1]), poly(top[:4], False)
    g, st = '', ''
    for i, yk in enumerate((62, 26, -10)):
        t0 = .5 + i * 1.7; k = f'{key}c{i}'
        x0, y0_ = cam.p(Xe, yk, 1.2)
        at = lambda dx, dh: tr(x0 + dx, y0_ - dh)
        # in the air it is squeezed open, set down at the edge and slid on open, then let go: the jaw closes onto the cloth.
        # Taking it off: squeezed open again, slid off, let go in the air
        OPN, HLD = -16, -3; r0 = D - 1.9 + i * .2
        fr = [(0, -80, 16, 0), (t0, -80, 16, 0), (t0 + .3, -50, 12, OPN), (t0 + .7, -18, 0, OPN), (t0 + 1.2, 0, 0, OPN), (t0 + 1.45, 0, 0, HLD),
              (r0, 0, 0, HLD), (r0 + .25, 0, 0, OPN), (r0 + .7, -18, 0, OPN), (r0 + 1.0, -50, 12, OPN), (r0 + 1.3, -80, 16, 0), (D, -80, 16, 0)]
        st += kf(k, [(tt / D, at(dx, dh)) for tt, dx, dh, _ in fr])
        st += kf(k + 'r', [(tt / D, f'transform:rotate({a_}deg)') for tt, dx, dh, a_ in fr])
        st += kf(k + 't', [(tt / D, f'd:path("{tent(dx if dh == 0 else -99)[0]}")') for tt, dx, dh, _ in fr])
        st += kf(k + 'l', [(tt / D, f'd:path("{tent(dx if dh == 0 else -99)[1]}")') for tt, dx, dh, _ in fr])
        st += f'.{k}t{{animation:{k}t {D}s cubic-bezier(.45,0,.55,1) infinite}}.{k}l{{animation:{k}l {D}s cubic-bezier(.45,0,.55,1) infinite}}'
        clip_ = place(reid(m, str(i)).replace('class="clR"', f'class="a" style="animation:{k}r {D}s cubic-bezier(.45,0,.55,1) infinite"'), (0, 0), (throat[0], bottom), sc)
        mvg = lambda inner: f'<g class="a" style="animation:{k} {D}s cubic-bezier(.45,0,.55,1) infinite">{inner}</g>'
        t_d, l_d = tent(-99)
        # the jaw again, alone, over the cloth: everything else hidden, the jaw's group shown
        jaw = place(f'<g style="visibility:hidden">' + reid(m, f'{i}j').replace('class="clR"', f'class="a" style="visibility:visible;animation:{k}r {D}s cubic-bezier(.45,0,.55,1) infinite"') + '</g>', (0, 0), (throat[0], bottom), sc)
        g += (cast(mvg(clip_), y0_) + mvg(clip_) +
              f'<g transform="translate({f(x0)} {f(y0_)})"><path class="{k}t" d="{t_d}" style="fill:#fff"/><path class="{k}t" d="{t_d}" style="fill:#fff;filter:url(#tcN)"/><path class="{k}t" d="{t_d}" style="fill:url(#ttent)"/>'
              f'<path class="{k}l" d="{l_d}" style="fill:none;stroke:#1C2026;stroke-opacity:.18;stroke-width:.6"/></g>' + mvg(jaw))
    SC.append(figure('Tygclips som skjuts på kanten av två lager tyg', 'Tygclips', 'Två lager ligger kant mot kant. Man trycker på clipsens bakdel så att käften öppnar sig, och skjuter den på kanten: den platta foten glider in under tyget och käften hamnar ovanpå. Tygkanten tar stopp vid gångjärnet. När man släpper stänger fjädern käften om lagren. Clipsen håller utan hål och öppnas igen för att tas av.', lay + seam + g, st, round(D - 2.2, 2)))

if want('ud'): rotary_scene()
if want('ue'): clip_scene()

out = '\n'.join(SC)
if os.environ.get('SCENES_OUT'):
    style = re.search(r'<style>(.*?)</style>', src, re.S).group(1)
    open(os.environ['SCENES_OUT'], 'w').write(f'<html><head><style>{style}</style></head><body style="margin:0;padding:16px;background:#F7F8F8;width:1360px"><div class="k" style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px"><svg width="0" height="0" style="position:absolute"><defs>{DEFS}</defs></svg>{out}</div></body></html>')
    print(len(SC), 'preview'); raise SystemExit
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

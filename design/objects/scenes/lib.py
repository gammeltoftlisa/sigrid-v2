# Shared parts for the "in use" scenes: white cloth seen from above, tools taken from their own tiles in Skiss
# (the same drawings, so a tool looks the same everywhere), and CSS keyframes written out from sampled motion.
import re, math
SKISS = '/Users/lisagammeltoft/sigrid-v2/design/objects/canvas/Skiss.dc.html'
def f(v): return f'{v:.2f}'.rstrip('0').rstrip('.')
def tile(src, name):
    i = src.index(f'font-size: 19px">{name}<'); a = src.rindex('<svg', 0, i); a = src.index('>', a) + 1; b = src.index('</svg>', a)
    return src[a:b]
def reid(m, sfx):
    ids = re.findall(r'id="([^"]+)"', m)
    for k in ids: m = m.replace(f'id="{k}"', f'id="{k}{sfx}"').replace(f'url(#{k})', f'url(#{k}{sfx})')
    return m
def place(m, at, origin, scale=1, rot=0):
    return f'<g transform="translate({f(at[0])} {f(at[1])}) rotate({f(rot)}) scale({f(scale)}) translate({f(-origin[0])} {f(-origin[1])})">{m}</g>'
def kf(name, stops):
    # stops: (fraction 0..1, css transform or declarations)
    body = ''.join(f"{f'{t*100:.3f}'.rstrip('0').rstrip('.')}%{{{v}}}" for t, v in stops)
    return f'@keyframes {name}{{{body}}}'
def tr(x, y, r=0): return f'transform:translate({f(x)}px,{f(y)}px)' + (f' rotate({f(r)}deg)' if r else '')
# cloth: a flat white piece with the matt mottle of cotton and a soft shadow where it lies on the table
def cloth(d, lift=1.0, extra=''):
    return (f'<path d="{d}" transform="translate({f(1.1*lift)} {f(1.8*lift)})" style="fill:#1C2026;opacity:.09;filter:url(#tcS)"/>'
            f'<path d="{d}" style="fill:#1C2026;opacity:.16;filter:url(#tcC)" transform="translate(.2 .4)"/>'
            f'<path d="{d}" style="fill:#fff{extra}"/><path d="{d}" style="fill:#fff;filter:url(#tcN)"/>')
DEFS_SH = ('<filter id="tsh" x="-.3" y="-.3" width="1.6" height="1.6" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="a"/><feOffset in="a" dx="2.2" dy="3.6" result="a2"/><feComponentTransfer in="a2" result="a3"><feFuncA type="linear" slope=".16"/></feComponentTransfer>'
           '<feGaussianBlur in="SourceAlpha" stdDeviation=".35" result="c"/><feOffset in="c" dx=".45" dy=".75" result="c2"/><feComponentTransfer in="c2" result="c3"><feFuncA type="linear" slope=".3"/></feComponentTransfer>'
           '<feMerge><feMergeNode in="a3"/><feMergeNode in="c3"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
           '<filter id="tsh2" x="-.3" y="-.3" width="1.6" height="1.6" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="a"/><feOffset in="a" dx="4.5" dy="7" result="a2"/><feComponentTransfer in="a2" result="a3"><feFuncA type="linear" slope=".12"/></feComponentTransfer><feMerge><feMergeNode in="a3"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')
DEFS = ('<filter id="tchalk" x="-200" y="-200" width="400" height="400" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="1.6 2.4" numOctaves="2" seed="3" result="n"/>'
        '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 1.75" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="g"/>'
        '<feTurbulence type="fractalNoise" baseFrequency=".9 .5" numOctaves="1" seed="9" result="w"/><feDisplacementMap in="g" in2="w" scale=".8" xChannelSelector="R" yChannelSelector="G"/></filter>'
        '<filter id="tcast" x="-.3" y="-.3" width="1.6" height="1.6" color-interpolation-filters="sRGB"><feFlood flood-color="#1C2026" flood-opacity=".15"/><feComposite in2="SourceAlpha" operator="in"/><feGaussianBlur stdDeviation="1.1"/></filter>'
        '<linearGradient id="ttent" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1C2026" stop-opacity="0"/><stop offset="1" stop-color="#1C2026" stop-opacity=".07"/></linearGradient>'
        '<filter id="tcN" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".7 .6" numOctaves="2" seed="7" result="n"/>'
        '<feDiffuseLighting in="n" surfaceScale=".28" diffuseConstant="1" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="58"/></feDiffuseLighting>'
        '<feComponentTransfer in="l" result="m"><feFuncR type="linear" slope=".1" intercept=".9"/><feFuncG type="linear" slope=".1" intercept=".9"/><feFuncB type="linear" slope=".1" intercept=".905"/></feComponentTransfer>'
        '<feComposite in="m" in2="SourceAlpha" operator="in"/></filter>'
        + DEFS_SH + '<filter id="tcS" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="2.2"/></filter>'
        '<filter id="tcC" x="-.1" y="-.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation=".5"/></filter>')
def poly(P, close=True): return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in P) + (' Z' if close else '')
def lerp(a, b, t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
def figure(label, name, desc, svg_inner, style, rest):
    # rest: the moment (s) the result is shown, used when motion is reduced
    return f'''<figure class="sc" style="margin: 0; background: #fff; border-radius: 20px; padding: 8px 8px 16px; box-shadow: 0 0 32px rgba(28,32,38,.06); display: flex; flex-direction: column; gap: 12px; --rest: -{rest}s">
<div style="border-radius: 12px; overflow: hidden; background: #fff"><svg viewBox="0 0 160 120" role="img" aria-label="{label}" style="display: block; width: 100%; height: auto">
<style>{style}</style>
{svg_inner}
</svg></div>
<figcaption style="padding: 0 8px; display: flex; flex-direction: column; gap: 4px"><span style="font-family: 'Fraunces', serif; font-size: 19px">{name}</span><span style="font-size: 13px; color: #62686F">{desc}</span></figcaption>
</figure>
'''

# line looks (strokes are screen px: the canvas uses non-scaling-stroke)
CHALK = 'fill:none;stroke:#1C2026;stroke-opacity:.26;stroke-width:2.6;stroke-dasharray:7 3;stroke-linecap:round'
CUT = 'fill:none;stroke:#1C2026;stroke-opacity:.55;stroke-width:.9'
THREAD = 'fill:none;stroke:#1C2026;stroke-width:1.3;stroke-linecap:round'

def noshadow(m):
    # the tile's own shadows turn with the tool; in a scene the light stays put, so the scene draws the shadow (`TSH`)
    return re.sub(r'<(path|ellipse) class="sh[AC]"[^>]*/>', '', m)
def lit(inner, k=1.0):
    return f'<g filter="url(#tsh{"" if k == 1 else "2"})">{inner}</g>'
def tool(src, name, sfx, keep_css=False):
    # a tile's drawing with its own motion taken out, ids made unique for this scene
    m = tile(src, name)
    m = re.sub(r'<animate(Transform)?\b[^>]*/>', '', m)
    if not keep_css: m = re.sub(r'animation:[^;"]*;?\s*', '', m)
    m = noshadow(m)
    return reid(m, '_' + sfx)
def path_kf(name, pts, dur, ease_hold=None):
    # pts: list of (seconds, x, y, rot) -> translate/rotate keyframes
    return kf(name, [(t / dur, tr(x, y, r)) for t, x, y, r in pts])
def unit(a, b):
    d = math.hypot(b[0] - a[0], b[1] - a[1]); return ((b[0] - a[0]) / d, (b[1] - a[1]) / d), d
def at_axis(tip, tail, P, deg):
    # where to put a tool so that its point `tip` (in tile coords) lands on scene point P, heading `deg`
    return P

# ---------- the table, seen as in a product photo: from the front, a little above, light from the top left
# x runs across, y away from you, h up. A vertical plane along x faces you undistorted, so tools that stand on the
# table (scissors, iron, rotary cutter, clips, pins seen side-on) keep their own drawing; flat things lie in TABLE.
KX, KY = .38, .55
class Cam:
    def __init__(s, ox=80, oy=70): s.ox, s.oy = ox, oy
    def p(s, x, y, h=0): return (s.ox + x + KX * y, s.oy - KY * y - h)
    def table(s, h=0): return f'matrix(1 0 {KX} {-KY} {f(s.ox)} {f(s.oy - h)})'
    def flat(s, h=0):
        # a drawing made from above (its y down = towards you) laid on the table
        return f'matrix(1 0 {-KX} {KY} {f(s.ox)} {f(s.oy - h)})'
    def front(s, y, h=0):
        x, yy = s.p(0, y, h); return f'translate({f(x)} {f(yy)})'
class Old:
    # a scene drawn from above (x across, y down = towards you, in a 160 x 120 box) laid on the table in the camera's view,
    # scaled by a about (80, yc); p() gives where a point of it, h above the table, lands on screen
    def __init__(s, yc, a=.95, ox=80, oy=62): s.yc, s.a, s.ox, s.oy = yc, a, ox, oy
    def m(s):
        a = s.a; return f'matrix({f(a)} 0 {f(-KX * a)} {f(KY * a)} {f(s.ox - 80 * a + KX * a * s.yc)} {f(s.oy - KY * a * s.yc)})'
    def g(s, inner): return f'<g transform="{s.m()}">{inner}</g>'
    def p(s, x, y, h=0): return (s.ox + s.a * (x - 80) - KX * s.a * (y - s.yc), s.oy + KY * s.a * (y - s.yc) - h)
    def frames(s, fr, y_of=None):
        # mover frames (t, x, y, r) in the old drawing, h in place of r for height, to screen frames
        return [(t, *s.p(x, y, h), 0) for t, x, y, h in fr]
def tcloth(cam, d, t=.7, h=0, lift=1.0, layer_edge=True):
    # a piece of cloth lying on the table, its outline `d` in table coords: soft shadow, its cut edge's thickness `t`, the matt top
    tb = cam.table(h); te = cam.table(h - t)
    return (f'<g transform="translate({f(1.6 * lift)} {f(1.4 * lift)})"><path d="{d}" transform="{te}" style="fill:#1C2026;opacity:.1;filter:url(#tcS)"/></g>'
            f'<path d="{d}" transform="{te}" style="fill:#1C2026;opacity:.2;filter:url(#tcC)"/>'
            + (f'<path d="{d}" transform="{te}" style="fill:#EDEEEE"/>' if layer_edge else '') +
            f'<path d="{d}" transform="{tb}" style="fill:#fff"/><path d="{d}" transform="{tb}" style="fill:#fff;filter:url(#tcN)"/>')
def values(*keys):
    # the canvas's rendered path data for these keys
    import subprocess, json
    return json.loads(subprocess.check_output(['node', __file__.rsplit('/', 1)[0] + '/values.mjs', ','.join(keys)]))
def pts_of(d): return [(float(a), float(b)) for a, b in re.findall(r'(-?[\d.]+)[ ,](-?[\d.]+)', d)]
def xform(pts, O, rh, at, rot, sc):
    # a point of a tile half turned by rh about O, then placed like place(): at + R(rot) * sc * (q - O)
    a, b = math.radians(rh), math.radians(rot); o = []
    for x, y in pts:
        x -= O[0]; y -= O[1]; x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
        x *= sc; y *= sc; o.append((at[0] + x * math.cos(b) - y * math.sin(b), at[1] + x * math.sin(b) + y * math.cos(b)))
    return o

def cast(inner, ys, a=.17, b=.33):
    # the shadow an upright tool throws on the table: each point at height h above the table line ys lands (a h, b h) away
    return f'<g transform="matrix(1 0 {-a} {-b} {f(a * ys)} {f((1 + b) * ys)})" filter="url(#tcast)">{inner}</g>'

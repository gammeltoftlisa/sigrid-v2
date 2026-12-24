# Läder: a cut piece of white pebble-grain leather lying flat, as in TanneryNYC's and Sewing Supply Depot's photos.
# It undulates softly, the round pebble grain shows all over with a soft satin sheen, and the cut edge shows its thickness.
from base import *
from voronoi import cells as vc
random.seed(12)
T=1.0
def outline(k=96):
    # a cut panel: nearly straight edges, softly rounded corners, a slight irregularity from the knife
    L=[]; ex=7
    for i in range(k):
        a=2*math.pi*i/k; c,s=math.cos(a),math.sin(a)
        r=lambda v:(abs(v)**(2/ex))*(1 if v>=0 else -1)
        wob=1+.006*math.sin(5*a+1)+.004*math.sin(11*a+2)
        L.append((40*r(c)*wob-2,23*r(s)*wob))
    return L
OUT=outline()
def H(x,y): return T+.9*math.sin((x+.45*y)/9+.6)*.5+.5+.45*math.sin((y-.3*x)/6.5)
topP=[P(x,y,H(x,y)) for x,y in OUT]; botP=[P(x,y,H(x,y)-T) for x,y in OUT]
topD=pts(topP); foot=pts([P(x,y,0) for x,y in OUT])
# the cut edge: quads from top to bottom along the front and right, seen from above
edge=''
for i in range(len(OUT)):
    a,b=OUT[i],OUT[(i+1)%len(OUT)]
    edge+=pts([P(*a,H(*a)),P(*b,H(*b)),P(*b,H(*b)-T),P(*a,H(*a)-T)])+' '
TS=26
cells=vc(TS,380,.95,9,.74)
# the undulation as height: broad soft bands in plane space
bands=''
for k in range(-6,7):
    c=k*9*math.pi/1.0
waves=''.join(f'<path d="M{f(-60)} {f(y0)} L60 {f(y0-.45*120)}" />' for y0 in [])
defs=SH.format(p='le')+f'''<filter id="leDb" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation=".16"/></filter>
<pattern id="leP" width="{TS}" height="{TS}" patternUnits="userSpaceOnUse"><path d="{"".join(cells)}" fill="#000" stroke="#000" stroke-width=".25" stroke-linejoin="round"/></pattern>
<filter id="leW" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".028 .045" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 -.15"/></filter>
<filter id="leV" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".5 .35" numOctaves="2" seed="17"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .14 0 0 0 -.02"/></filter>
'''+light('leL',ss=1.9,blur=.12,amb=.34,kd=1.0,el=52,spec=(34,.3,12))+f'''
<linearGradient id="leG" x1="0" y1="0" x2="1" y2=".35"><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".55"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#e9ecee" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<clipPath id="leC"><path d="{topD}"/></clipPath>
<linearGradient id="leE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e6e9"/><stop offset="1" stop-color="#cdd2d6"/></linearGradient>
<filter id="leR" x="-.05" y="-.1" width="1.1" height="1.2"><feTurbulence type="fractalNoise" baseFrequency="2.6 .7" numOctaves="2" seed="8" result="n"/><feDiffuseLighting in="n" surfaceScale=".7" diffuseConstant="1.1" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1=".12" k3=".9"/></filter>'''
body=shadow('le',foot)+f'''<path d="{edge}" fill="url(#leE)" stroke="url(#leE)" stroke-width=".04" filter="url(#leR)"/>
<g clip-path="url(#leC)"><g filter="url(#leL)"><g transform="{M(T)}">
<rect x="-60" y="-40" width="120" height="80" fill="#000" fill-opacity=".22"/>
<rect x="-60" y="-40" width="120" height="80" filter="url(#leW)"/>
<rect x="-60" y="-40" width="120" height="80" fill="url(#leP)" opacity=".24" filter="url(#leDb)"/>
<rect x="-60" y="-40" width="120" height="80" fill="url(#leP)" opacity=".1" filter="url(#leDb)" transform="rotate(31) translate(7 3)"/>
<rect x="-60" y="-40" width="120" height="80" filter="url(#leV)"/></g></g></g>
<path d="{topD}" fill="url(#leG)"/><path d="{topD}" fill="none" stroke="#fff" stroke-width=".35" opacity=".75"/>'''
open('leather.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

# Läder: a soft piece of white leather. It drapes in broad gentle folds, a fine pebble grain with a satin sheen,
# its cut edge shows the thickness, and the front right corner is turned back to show the matt, fuzzy suede of the flesh side.
from base import *
from voronoi import cells as vc
random.seed(12)
T=1.2
def outline(k=72):
    L=[]
    for i in range(k):
        a=2*math.pi*i/k; c,s=math.cos(a),math.sin(a)
        # a rounded rectangle, superellipse, with a slow irregular wave like a cut from a hide
        ex=3.6; r=lambda v:(abs(v)**(2/ex))*(1 if v>=0 else -1)
        x=39*r(c); y=22*r(s)
        wob=1+.025*math.sin(3*a+1)+.018*math.sin(7*a+2)+.01*math.sin(13*a)
        L.append((x*wob-3,y*wob))
    return L
OUT=outline()
def fold1(x,y): return math.exp(-((.35*x-.94*y+6)/7)**2)
def H(x,y): return T+2.0*fold1(x,y)+.5*math.sin((x+.3*y)/7)
# the turned-back corner
A=(4,-26); B=(40,2)
dx,dy=B[0]-A[0],B[1]-A[1]; ln=math.hypot(dx,dy); ux,uy=dx/ln,dy/ln
def side(p): return (p[0]-A[0])*uy-(p[1]-A[1])*ux   # > 0 : beyond the fold (the corner)
def refl(p):
    t=(p[0]-A[0])*ux+(p[1]-A[1])*uy; fx,fy=A[0]+ux*t,A[1]+uy*t
    return (2*fx-p[0],2*fy-p[1])
def clip(L,keep):
    out=[]
    for i in range(len(L)):
        a=L[i]; b=L[(i+1)%len(L)]; sa=side(a); sb=side(b)
        ina=(sa<=0)==keep; inb=(sb<=0)==keep
        if ina: out.append(a)
        if ina!=inb:
            t=sa/(sa-sb); out.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
    return out
MAIN=clip(OUT,True); CORN=clip(OUT,False)
FLAP=[refl(p) for p in CORN]
def hf(p): # the flap lies on the leather, rising into the rounded fold at the fold line
    d=-side(p); return H(p[0],p[1])+T*(1+.9*math.exp(-d/1.6))
topP=[P(x,y,H(x,y)) for x,y in MAIN]; botP=[P(x,y,H(x,y)-T) for x,y in MAIN]
flapT=[P(x,y,hf((x,y))) for x,y in FLAP]; flapB=[P(x,y,hf((x,y))-T*.9) for x,y in FLAP]
topD=pts(topP); flapD=pts(flapT)
foot=pts([P(x,y,0) for x,y in MAIN])
# the fold's roll: a rounded band along the fold line
roll=[]
for i in range(21):
    t=i/20; q=(A[0]+dx*t,A[1]+dy*t)
    if side(q)>.01: continue
    roll.append(q)
# the roll of the fold: a lit round bead along the fold line, two layers thick, clipped to its band
seg=[(A[0]+dx*i/14,A[1]+dy*i/14) for i in range(15)]
rT=[P(q[0],q[1],H(*q)+2*T) for q in seg]; rB=[P(q[0],q[1],H(*q)-T) for q in seg]; rM=[P(q[0],q[1],H(*q)+T*.5) for q in seg]
rollG=f'<clipPath id="leRc"><path d="{pts(rT+rB[::-1])}"/></clipPath>'+light('leRl',ss=1.5,blur=.8,amb=.42,kd=1.05,el=52)
rollP=f'<g clip-path="url(#leRc)"><g filter="url(#leRl)"><path d="{pts(rT+rB[::-1])}" fill="#000" fill-opacity=".12"/><path d="{pts(rM,False)}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="2.8" stroke-linecap="round"/></g></g>'
# fibres along the flap's free edge (the suede side is fuzzy)
fz=''
for k in range(len(FLAP)):
    p=FLAP[k]
    if -side(p)<1.5: continue
    for _ in range(3):
        q=P(p[0]+random.uniform(-.6,.6),p[1]+random.uniform(-.6,.6),hf(p)); a=random.uniform(0,6.28); l=random.uniform(.2,.6)
        fz+=f'M{f(q[0])} {f(q[1])} l{f(math.cos(a)*l)} {f(math.sin(a)*l*.6)}'
# grain
TS=14
cells=vc(TS,110,.95,9,.7)
defs=SH.format(p='le')+rollG+f'''<filter id="leDb" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation=".16"/></filter>
<pattern id="leP" width="{TS}" height="{TS}" patternUnits="userSpaceOnUse"><path d="{"".join(cells)}" fill="#000" stroke="#000" stroke-width=".2" stroke-linejoin="round"/></pattern>
<filter id="leB" x="-.3" y="-.3" width="1.6" height="1.6"><feGaussianBlur stdDeviation="4.5 3.2"/></filter>
<filter id="leW" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".05 .06" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .35 0 0 0 0"/></filter>
'''+light('leL',ss=1.6,blur=.1,amb=.33,kd=1.02,el=54,spec=(30,.22,16))+light('leS',ss=.9,blur=.12,amb=.44,kd=1.0,el=60)+noise('leF',3.2,3.2,2,21,0,.4)+f'''
<clipPath id="leC"><path d="{topD}"/></clipPath><clipPath id="leK"><path d="{flapD}"/></clipPath>
<linearGradient id="leE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e8ea"/><stop offset="1" stop-color="#d2d6da"/></linearGradient>
<filter id="leR" x="-.05" y="-.1" width="1.1" height="1.2"><feTurbulence type="fractalNoise" baseFrequency="2.4 .6" numOctaves="2" seed="8" result="n"/><feDiffuseLighting in="n" surfaceScale=".6" diffuseConstant="1.1" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1=".1" k3=".92"/></filter>
<filter id="leZ" x="-.1" y="-.1" width="1.2" height="1.2"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale=".9" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="leD" x="-.3" y="-.3" width="1.6" height="1.6"><feGaussianBlur stdDeviation="1.1"/></filter>'''
ridge=pts([(-80,(.35*-80+6)/.94),(80,(.35*80+6)/.94)],False)
body=shadow('le',foot)+f'''<path d="{pts(botP)}" fill="url(#leE)" filter="url(#leR)"/>
<g clip-path="url(#leC)"><g filter="url(#leL)"><g transform="{M(T)}">
<rect x="-60" y="-40" width="120" height="80" fill="#000" fill-opacity=".28"/>
<path d="{ridge}" stroke="#000" stroke-opacity=".6" stroke-width="15" fill="none" filter="url(#leB)"/>
<rect x="-60" y="-40" width="120" height="80" filter="url(#leW)"/>
<rect x="-60" y="-40" width="120" height="80" fill="url(#leP)" opacity=".3" filter="url(#leDb)"/></g></g></g>
<path d="{topD}" fill="none" stroke="#fff" stroke-width=".3" opacity=".8"/>
<path d="{flapD}" fill="#1c2026" opacity=".3" filter="url(#leD)" transform="translate(1.1 1.5)"/>
<path d="{pts(flapB)}" fill="url(#leE)" filter="url(#leZ)"/>
<g filter="url(#leZ)"><g clip-path="url(#leK)"><g filter="url(#leS)"><g transform="{M(T*2)}">
<rect x="-60" y="-40" width="120" height="80" fill="#000" fill-opacity=".3"/>
<rect x="-60" y="-40" width="120" height="80" filter="url(#leF)"/></g></g><path d="{flapD}" fill="#9aa0a5" opacity=".09"/></g></g>{rollP}<path d="{fz}" fill="none" stroke="#d5d9dc" stroke-width=".1" stroke-linecap="round"/>'''
open('leather.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

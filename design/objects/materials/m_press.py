# Pressveck: the front edge folded up and over and pressed flat. A crisp rounded fold two layers thick at the front,
# the folded strip lying on top with its raw edge frayed, a thin shadow under that raw edge.
import cloth as K
from cloth import *
p='mp'; random.seed(41)
YF=-18; F=10; K.Y0=YF
defs,under,lit,over=K.cloth(p,seed=9,front=False)
lift=1.5
def QF(x,y): return P(x,y,H(x,y)+lift)
X0,X1=K.X0,K.X1
fl=[(X0+(X1-X0)*i/40,YF) for i in range(41)]+[(X1,YF+F*i/6) for i in range(1,7)]+[(X1-(X1-X0)*i/40,YF+F) for i in range(1,41)]+[(X0,YF+F-F*i/6) for i in range(1,6)]
flS=[QF(x+.2*math.sin(y*1.9),y+.18*math.sin(x*1.1)) for x,y in fl]
flD=smooth(flS)
# raw edge shadow on the cloth under the strip
rawL=[Q(X0+(X1-X0)*i/40,YF+F) for i in range(41)]
# the fold at the front, two layers thick, rounded
fT=[QF(X0+(X1-X0)*i/40,YF) for i in range(41)]; fB=[P(X0+(X1-X0)*i/40,YF,0) for i in range(41)]
foldD=smooth(fT,False)+' '+' '.join(f'L{f(a)} {f(b)}' for a,b in reversed(fB))+' Z'
gy0=min(b for a,b in fT); gy1=max(b for a,b in fB)
thr=''
for i in range(160):
    t=random.random(); x=X0+(X1-X0)*t; y=YF+F
    L=random.choice([.25,.35,.5,.6,.8,1.1,1.5])
    a=QF(x,y); b=P(x+random.uniform(-.35,.35),y+L,H(x,y)+lift-.05); c=P(x+random.uniform(-.25,.25),y+L*.5,H(x,y)+lift)
    thr+=f'M{f(a[0])} {f(a[1])} Q{f(c[0])} {f(c[1])} {f(b[0])} {f(b[1])}'
for i in range(26):
    y=YF+F*random.random(); L=random.choice([.3,.5,.7,1]); a=QF(X1,y); b=P(X1+L,y+random.uniform(-.3,.3),H(X1,y)+lift-.05)
    thr+=f'M{f(a[0])} {f(a[1])} L{f(b[0])} {f(b[1])}'
r=lift/2; th=.4; cap=[]
for k in range(13):
    t=math.pi*k/12; cap.append(P(X1+.1,YF-(r+th)*math.sin(t),r-(r+th)*math.cos(t)))
for k in range(12,-1,-1):
    t=math.pi*k/12; cap.append(P(X1+.1,YF-max(.05,r-th)*math.sin(t),r-max(.05,r-th)*math.cos(t)))
capD=smooth(cap)
crease=smooth([QF(X0+(X1-X0)*i/40,YF+.5) for i in range(41)],False)
defs+=light(p+'L2',ss=2.4,blur=.25,amb=.3,kd=1.15,el=56)+f'''<clipPath id="{p}K"><path d="{flD}"/></clipPath>
<filter id="{p}E" x="-.1" y="-.5" width="1.2" height="2"><feGaussianBlur stdDeviation=".45"/></filter><filter id="{p}Sh" x="-.1" y="-1" width="1.2" height="3"><feGaussianBlur stdDeviation=".45"/></filter>
<linearGradient id="{p}Fg" gradientUnits="userSpaceOnUse" x1="0" y1="{f(gy0)}" x2="0" y2="{f(gy1)}"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#f4f5f6"/><stop offset=".8" stop-color="#dfe2e5"/><stop offset="1" stop-color="#d2d6da"/></linearGradient>'''
strip=f'''<path d="{pts(rawL,False)}" fill="none" stroke="#1c2026" stroke-opacity=".42" stroke-width="1.1" filter="url(#{p}Sh)" transform="translate(.15 .3)"/>
<g clip-path="url(#{p}K)"><g filter="url(#{p}L2)"><g transform="{M(lift)}">
<rect x="-70" y="-40" width="130" height="80" fill="#000" fill-opacity=".2"/>
<path d="M-70 {YF-2} L60 {YF-2} L60 {YF+F-.2} L-70 {YF+F-.2} Z" fill="#000" fill-opacity=".3" filter="url(#{p}E)"/>
<rect x="-70" y="-40" width="130" height="80" filter="url(#{p}N1)"/><rect x="-70" y="-40" width="130" height="80" filter="url(#{p}N2)"/>
</g></g></g>
<path d="{foldD}" fill="url(#{p}Fg)"/><path d="{smooth(fT,False)}" fill="none" stroke="#fff" stroke-width=".35"/>
<path d="{capD}" fill="#d5d9dd" stroke="#c8cdd1" stroke-width=".12"/>
<path d="{crease}" fill="none" stroke="#1c2026" stroke-opacity=".07" stroke-width=".5" filter="url(#{p}Sh)"/>
<path d="{thr}" fill="none" stroke="#dde0e3" stroke-width=".13" stroke-linecap="round"/>'''
svg('m_press',defs,under+lit()+over+strip)

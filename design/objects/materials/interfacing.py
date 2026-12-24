# Mellanlägg: white fusible interfacing, the non-woven kind: a thin matt sheet of felted fibres, cut clean (it never
# frays), lying flat with one corner folded back over it, so the glue side shows: fine shiny dots of glue in rows.
from base import *
random.seed(12)
X0,X1,Y0,Y1=-44,40,-24,26
A=(X1-42,Y0); B=(X1,Y0+30)            # the fold line across the front right corner
def side(x,y): return (B[0]-A[0])*(y-A[1])-(B[1]-A[1])*(x-A[0])
def refl(x,y):
    dx,dy=B[0]-A[0],B[1]-A[1]; L=dx*dx+dy*dy; t=((x-A[0])*dx+(y-A[1])*dy)/L
    fx,fy=A[0]+dx*t,A[1]+dy*t; return (2*fx-x,2*fy-y)
def H(x,y): return .5*math.exp(-((x+8)/22)**2)*.6+.25*math.sin(x*.09+y*.05)+.25
T=.18
# the sheet without its corner, and the corner folded back on top of it
sheet=[(X0,Y0),A,B,(X1,Y1),(X0,Y1)]
def dense(L,n=12):
    o=[]
    for i in range(len(L)):
        a=L[i]; b=L[(i+1)%len(L)]
        for k in range(n): o.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))
    return o
sh=dense(sheet)
silD=pts([P(x,y,H(x,y)) for x,y in sh])
C=refl(X1,Y0)
flap=dense([A,B,C],14)
flapD=pts([P(x,y,H(x,y)+T+.08*(abs(side(x,y))/200)) for x,y in flap])
foot=pts([P(x,y,0) for x,y in sh])
# the thin clean edge along the front and right
fr=[P(X0+(A[0]-X0)*i/20,Y0,H(X0+(A[0]-X0)*i/20,Y0)) for i in range(21)]
rt=[P(X1,B[1]+(Y1-B[1])*i/12,H(X1,B[1]+(Y1-B[1])*i/12)) for i in range(13)]
lip=pts(fr+[(a,b+.35) for a,b in reversed(fr)])+' '+pts(rt+[(a,b+.35) for a,b in reversed(rt)])
flapEdge=pts([P(*A,H(*A)+T),P(*C,H(*C)+T),P(*B,H(*B)+T)],False)
foldLine=pts([P(*A,H(*A)+T),P(*B,H(*B)+T)],False)
# felted fibres: short soft curls every which way, in plane space
fib=''
for _ in range(1500):
    x=random.uniform(X0,X1); y=random.uniform(Y0,Y1); a=random.uniform(0,math.tau); L=random.uniform(1.2,3.4); b=a+random.uniform(-.9,.9)
    fib+=f'M{f(x)} {f(y)}Q{f(x+math.cos(a)*L*.5)} {f(y+math.sin(a)*L*.5)} {f(x+math.cos(b)*L)} {f(y+math.sin(b)*L)}'
# glue dots on the folded corner, in rows, each a tiny shiny bead
dots=''; gl=''
for j in range(-30,30):
    for i in range(-30,30):
        x=X1-30+i*1.25+(j%2)*.62; y=Y0-4+j*1.1
        u=refl(x,y)
        if side(*u)<0 and side(x,y)<-0:   # under the flap once folded: the point lies on the flap's side of the line
            pass
for j in range(0,40):
    for i in range(0,40):
        # dots laid out on the corner before it was folded, then folded with it
        x=X1-i*1.25-(j%2)*.62; y=Y0+j*1.1
        if side(x,y)>=-1: continue
        if x<X0 or y>Y1: continue
        u=refl(x,y); q=P(*u,H(*u)+T+.05)
        if side(*u)<0: continue
        dots+=f'M{f(q[0]-.22)} {f(q[1])}a.22 .15 0 1 0 .44 0a.22 .15 0 1 0 -.44 0'
        gl+=f'M{f(q[0]-.1)} {f(q[1]-.06)}l.08 -.03'
defs=SH.format(p='in')+light('inL',ss=1.6,blur=.2,amb=.36,kd=1.06,el=54)+noise('inN1',1.6,1.6,2,5,0,.025)+noise('inN2',.12,.12,2,9,0,.035)+f'''<clipPath id="inC"><path d="{silD}"/></clipPath><clipPath id="inF"><path d="{flapD}"/></clipPath>
<filter id="inB" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation=".35"/></filter>
<filter id="inS" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="1.1"/></filter>'''
body=shadow('in',foot)+f'''<path d="{lip}" fill="#dfe2e5"/>
<g clip-path="url(#inC)"><g filter="url(#inL)"><g transform="{M(.3)}"><rect x="-70" y="-40" width="130" height="80" fill="#000" fill-opacity=".22"/>
<path d="{fib}" fill="none" stroke="#000" stroke-opacity=".07" stroke-width=".3" filter="url(#inB)"/></g><rect width="160" height="120" filter="url(#inN1)"/><rect width="160" height="120" filter="url(#inN2)"/></g>
<path d="{flapD}" fill="#1c2026" opacity=".3" filter="url(#inS)" transform="translate(1 1.4)"/></g>
<path d="{flapD}" fill="#f4f5f6"/><g clip-path="url(#inF)"><g filter="url(#inL)"><rect width="160" height="120" fill="#000" fill-opacity=".2"/><path d="{dots}" fill="#000" fill-opacity=".22"/><rect width="160" height="120" filter="url(#inN1)"/></g><path d="{gl}" fill="none" stroke="#fff" stroke-width=".12" stroke-linecap="round"/></g>
<path d="{flapEdge}" fill="none" stroke="#c9cdd2" stroke-width=".28" stroke-linejoin="round"/><path d="{foldLine}" fill="none" stroke="#fff" stroke-width=".5" stroke-opacity=".9"/><path d="{foldLine}" fill="none" stroke="#1c2026" stroke-width=".18" stroke-opacity=".18" transform="translate(.1 .35)"/>'''
open('interfacing.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')
print(len(dots)//40)

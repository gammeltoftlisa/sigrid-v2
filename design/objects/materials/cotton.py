from base import *
random.seed(3)
X0,X1,Y0,Y1=-46,40,-24,26
def H(x,y):
    return 1.7*math.exp(-((0.6*x-0.8*y+6)/5.5)**2)+0.8*math.exp(-((0.75*x+0.66*y-24)/4)**2)+0.35*math.sin(x/5.0)*math.exp(-((y-Y0)/4)**2)
def edge():
    L=[]
    for i in range(0,41): x=X0+(X1-X0)*i/40; L.append((x,Y0))
    for i in range(1,21): y=Y0+(Y1-Y0)*i/20; L.append((X1,y))
    for i in range(1,41): x=X1-(X1-X0)*i/40; L.append((x,Y1))
    for i in range(1,20): y=Y1-(Y1-Y0)*i/20; L.append((X0,y))
    return L
sil=[P(x+.25*math.sin(y*1.7),y+.2*math.sin(x*1.3),H(x,y)) for x,y in edge()]
silD=smooth(sil)
foot=pts([P(x,y,0) for x,y in edge()])
# thin cut edge seen at the front and the right
th=.45
front=[P(X0+(X1-X0)*i/40,Y0,H(X0+(X1-X0)*i/40,Y0)) for i in range(41)]+[P(X1,Y0+(Y1-Y0)*i/20,H(X1,Y0+(Y1-Y0)*i/20)) for i in range(1,21)]
lip=smooth(front+[(a,b+th) for a,b in reversed(front)])
# frayed threads along the cut edges
thr=[]
def fray(x,y,dx,dy,n):
    for _ in range(n):
        t=random.random()
        px=x+dx*t if dx else x; py=y+dy*t if dy else y
        L=random.choice([.25,.35,.5,.6,.8,1.2,1.8]) * (1.5 if random.random()<.08 else 1)
        a=P(px,py,H(px,py)); 
        ox,oy=(0,-1) if dx else (1,0)
        b=P(px+ox*L+random.uniform(-.4,.4),py+oy*L+random.uniform(-.3,.3),H(px,py)-.1)
        c=P(px+ox*L*.5+random.uniform(-.3,.3),py+oy*L*.5,H(px,py))
        thr.append(f'M{f(a[0])} {f(a[1]+th*.6)} Q{f(c[0])} {f(c[1]+th*.8)} {f(b[0])} {f(b[1]+th)}')
fray(X0,Y0,X1-X0,0,150); fray(X1,Y0,0,Y1-Y0,60)
# height painted in plane space
ridge1=pts([(-60,(0.6*-60+6)/0.8),(60,(0.6*60+6)/0.8)],False)
ridge2=pts([(-20,(24+15)/0.66),(60,(24-45)/0.66)],False)
defs=SH.format(p='ct')+light('ctL',ss=4,blur=.25,amb=.3,kd=1.17,el=55)+noise('ctN1',.05,.12,2,4,0,.12)+noise('ctN2',2.6,2.2,1,8,0,.05)+'<filter id="ctB" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="4.2 3"/></filter>'+f'<clipPath id="ctC"><path d="{silD}"/></clipPath>'
body=shadow('ct',foot)+f'''<path d="{lip}" fill="#d9dde0"/>
<g clip-path="url(#ctC)"><g filter="url(#ctL)"><g transform="{M()}">
<rect x="-70" y="-40" width="130" height="80" fill="#000" fill-opacity=".35"/>
<g filter="url(#ctB)"><path d="{ridge1}" stroke="#000" stroke-opacity=".55" stroke-width="11" fill="none"/><path d="{ridge2}" stroke="#000" stroke-opacity=".45" stroke-width="9" fill="none"/></g>
<rect x="-70" y="-40" width="130" height="80" filter="url(#ctN1)"/><rect x="-70" y="-40" width="130" height="80" filter="url(#ctN2)"/>
</g></g></g>
<path d="{"".join(thr)}" fill="none" stroke="#dde0e3" stroke-width=".13" stroke-linecap="round"/>'''
open('cotton.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

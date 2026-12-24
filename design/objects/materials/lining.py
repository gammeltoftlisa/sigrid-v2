from base import *
random.seed(6)
X0,X1,Y0,Y1=-46,40,-24,26
def H(x,y):
    c1=-17+0.33*y; c2=4+0.24*y; c3=29+0.27*y
    return 1.3*math.exp(-((x-c1)/4.5)**2)+1.0*math.exp(-((x-c2)/5)**2)+0.8*math.exp(-((x-c3)/4)**2)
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
th=.25
front=[P(X0+(X1-X0)*i/40,Y0,H(X0+(X1-X0)*i/40,Y0)) for i in range(41)]+[P(X1,Y0+(Y1-Y0)*i/20,H(X1,Y0+(Y1-Y0)*i/20)) for i in range(1,21)]
lip=smooth(front+[(a,b+th) for a,b in reversed(front)])
# frayed threads along the cut edges
thr=[]
def fray(x,y,dx,dy,n):
    for _ in range(n):
        t=random.random()
        px=x+dx*t if dx else x; py=y+dy*t if dy else y
        L=random.choice([.4,.6,.9,1.3,1.8,2.6]) * (1.8 if random.random()<.1 else 1)
        a=P(px,py,H(px,py)); 
        ox,oy=(0,-1) if dx else (1,0)
        b=P(px+ox*L+random.uniform(-.4,.4),py+oy*L+random.uniform(-.3,.3),H(px,py)-.1)
        c=P(px+ox*L*.5+random.uniform(-.3,.3),py+oy*L*.5,H(px,py))
        thr.append(f'M{f(a[0])} {f(a[1]+th*.6)} Q{f(c[0])} {f(c[1]+th*.8)} {f(b[0])} {f(b[1]+th)}')
fray(X0,Y0,X1-X0,0,190); fray(X1,Y0,0,Y1-Y0,80)
# height painted in plane space
ridge1=smooth([(-30,-40),(-22,-20),(-17,0),(-8,20),(-4,40)],False)
ridge2=smooth([(-4,-40),(2,-18),(4,2),(12,22),(14,40)],False)
ridge3=smooth([(18,-40),(22,-20),(30,0),(32,20),(40,40)],False)
defs=SH.format(p='li')+light('liL',ss=2.6,blur=.25,amb=.34,kd=1.08,el=52,spec=(34,.5,16))+noise('liN1',.04,.05,1,4,0,.06)+noise('liN2',3,3,1,8,0,.01)+'<filter id="liB" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="4.2 3"/></filter>'+f'<clipPath id="liC"><path d="{silD}"/></clipPath>'
body=shadow('li',foot)+f'''<path d="{lip}" fill="#d9dde0"/>
<g clip-path="url(#liC)"><g filter="url(#liL)"><g transform="{M()}">
<rect x="-70" y="-40" width="130" height="80" fill="#000" fill-opacity=".35"/>
<g filter="url(#liB)"><path d="{ridge1}" stroke="#000" stroke-opacity=".55" stroke-width="11" fill="none"/><path d="{ridge2}" stroke="#000" stroke-opacity=".42" stroke-width="9" fill="none"/><path d="{ridge3}" stroke="#000" stroke-opacity=".34" stroke-width="7" fill="none"/></g>

</g></g></g>
<path d="{"".join(thr)}" fill="none" stroke="#dde0e3" stroke-width=".13" stroke-linecap="round"/>'''
open('lining.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

# one flat white cotton piece for the marks (group 8): lit, matt, frayed at the cut edges, lying still
from base import *
X0,X1,Y0,Y1=-46,40,-24,26
def H(x,y): return .22*math.sin((x+.5*y)/9)+.12*math.sin(y/6+1)
def edge(n=40,m=20):
    L=[(X0+(X1-X0)*i/n,Y0) for i in range(n+1)]+[(X1,Y0+(Y1-Y0)*i/m) for i in range(1,m+1)]
    L+=[(X1-(X1-X0)*i/n,Y1) for i in range(1,n+1)]+[(X0,Y1-(Y1-Y0)*i/m) for i in range(1,m)]
    return L
def Q(x,y,dh=0): return P(x,y,H(x,y)+dh)
def cloth(p, seed=3, ridges='', front=True):
    random.seed(seed)
    sil=[P(x+.22*math.sin(y*1.7),y+.18*math.sin(x*1.3),H(x,y)) for x,y in edge()]
    silD=smooth(sil); foot=pts([P(x,y,0) for x,y in edge()])
    th=.45
    fr=[Q(X0+(X1-X0)*i/40,Y0) for i in range(41)]+[Q(X1,Y0+(Y1-Y0)*i/20) for i in range(1,21)]
    lip=smooth(fr+[(a,b+th) for a,b in reversed(fr)])
    back=[Q(X1,Y1)]+[Q(X1-(X1-X0)*i/40,Y1) for i in range(1,41)]+[Q(X0,Y1-(Y1-Y0)*i/20) for i in range(1,21)]
    thr=[]
    def fray(x,y,dx,dy,n,out):
        for _ in range(n):
            t=random.random(); px=x+dx*t; py=y+dy*t
            L=random.choice([.25,.35,.5,.6,.8,1.1,1.6])
            ox,oy=out
            a=Q(px,py); b=P(px+ox*L+random.uniform(-.35,.35),py+oy*L+random.uniform(-.3,.3),H(px,py)-.1)
            c=P(px+ox*L*.5+random.uniform(-.3,.3),py+oy*L*.5,H(px,py))
            lift=th if oy<0 or ox>0 else 0
            thr.append(f'M{f(a[0])} {f(a[1]+lift*.6)} Q{f(c[0])} {f(c[1]+lift*.8)} {f(b[0])} {f(b[1]+lift)}')
    if front: fray(X0,Y0,X1-X0,0,150,(0,-1))
    fray(X1,Y0,0,Y1-Y0,60,(1,0)); fray(X0,Y1,X1-X0,0,70,(0,1)); fray(X0,Y0,0,Y1-Y0,40,(-1,0))
    defs=SH.format(p=p)+light(p+'L',ss=2.4,blur=.25,amb=.3,kd=1.15,el=56)+noise(p+'N1',.04,.09,2,seed+1,0,.08)+noise(p+'N2',2.6,2.2,1,seed+5,0,.04)+f'<clipPath id="{p}C"><path d="{silD}"/></clipPath><filter id="{p}B" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="3"/></filter>'
    under=shadow(p,foot)+f'<path d="{lip}" fill="#d9dde0"/>'
    lit=lambda extra='': f'''<g clip-path="url(#{p}C)"><g filter="url(#{p}L)"><g transform="{M()}">
<rect x="-70" y="-40" width="130" height="80" fill="#000" fill-opacity=".35"/>{ridges}
<rect x="-70" y="-40" width="130" height="80" filter="url(#{p}N1)"/><rect x="-70" y="-40" width="130" height="80" filter="url(#{p}N2)"/>{extra}
</g></g></g>'''
    over=f'<path d="{pts(back,False)}" fill="none" stroke="#e4e7e9" stroke-width=".3"/><path d="{"".join(thr)}" fill="none" stroke="#dde0e3" stroke-width=".13" stroke-linecap="round"/>'
    return defs, under, lit, over
def svg(name, defs, body):
    open(name+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

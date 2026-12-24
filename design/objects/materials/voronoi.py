import random, math
def cells(TS, n, mind, seed, shrink=.8):
    random.seed(seed); P=[]
    while len(P)<n:
        p=(random.uniform(0,TS),random.uniform(0,TS))
        ok=True
        for q in P:
            dx=abs(p[0]-q[0]); dy=abs(p[1]-q[1]); dx=min(dx,TS-dx); dy=min(dy,TS-dy)
            if dx*dx+dy*dy<mind*mind: ok=False; break
        if ok: P.append(p)
    allp=[(x+ox,y+oy) for x,y in P for ox in (-TS,0,TS) for oy in (-TS,0,TS)]
    out=[]
    for p in allp:
        if not (-3<p[0]<TS+3 and -3<p[1]<TS+3): continue
        poly=[(p[0]-6,p[1]-6),(p[0]+6,p[1]-6),(p[0]+6,p[1]+6),(p[0]-6,p[1]+6)]
        for q in allp:
            if q==p or abs(q[0]-p[0])>7 or abs(q[1]-p[1])>7: continue
            mx,my=(p[0]+q[0])/2,(p[1]+q[1])/2; nx,ny=q[0]-p[0],q[1]-p[1]
            new=[]
            for i in range(len(poly)):
                a=poly[i]; b=poly[(i+1)%len(poly)]
                da=(a[0]-mx)*nx+(a[1]-my)*ny; db=(b[0]-mx)*nx+(b[1]-my)*ny
                if da<=0: new.append(a)
                if da*db<0:
                    t=da/(da-db); new.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
            poly=new
        cx=sum(v[0] for v in poly)/len(poly); cy=sum(v[1] for v in poly)/len(poly)
        sh=[(cx+(x-cx)*shrink,cy+(y-cy)*shrink) for x,y in poly]
        out.append('M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in sh)+'Z')
    return out

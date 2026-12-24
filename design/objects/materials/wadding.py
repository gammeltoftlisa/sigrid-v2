from base import *
random.seed(9)
X0,X1,Y0,Y1,T=-44,38,-20,22,3.6
def top(x,y):
    # thick in the middle, rounded down at the edges
    e=min(x-X0,X1-x,y-Y0,Y1-y)
    return T*(1-math.exp(-e/2.6))+.22*math.sin(x/3.7+y/5)*math.cos(y/4.1)
def ring(n=48):
    L=[]
    for i in range(n): L.append((X0+(X1-X0)*i/n,Y0))
    for i in range(n//2): L.append((X1,Y0+(Y1-Y0)*i/(n//2)))
    for i in range(n): L.append((X1-(X1-X0)*i/n,Y1))
    for i in range(n//2): L.append((X0,Y1-(Y1-Y0)*i/(n//2)))
    return L
# outer silhouette: the top surface seen from above plus the rounded front and right sides
def inset(x,y,d):
    cx,cy=(X0+X1)/2,(Y0+Y1)/2
    return (x+(-d if x<cx-1 else d if x>cx+1 else 0)*(abs(x-cx)>(X1-X0)/2-1), y+(-d if y<cy-1 else d if y>cy+1 else 0)*(abs(y-cy)>(Y1-Y0)/2-1))
R=ring()
# top contour at 70% of height a little inside the edge
topC=[]
for x,y in R:
    xi=min(max(x,X0+1.6),X1-1.6); yi=min(max(y,Y0+1.6),Y1-1.6)
    topC.append(P(xi,yi,top(xi,yi)))
foot=[P(x,y,0) for x,y in R]
# silhouette = convex-ish union: take the screen hull of top contour and footprint
def hull(points):
    p=sorted(set(points))
    def cr(o,a,b): return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    lo=[];up=[]
    for q in p:
        while len(lo)>1 and cr(lo[-2],lo[-1],q)<=0: lo.pop()
        lo.append(q)
    for q in reversed(p):
        while len(up)>1 and cr(up[-2],up[-1],q)<=0: up.pop()
        up.append(q)
    return lo[:-1]+up[:-1]
silD=smooth(hull(topC+[P(x,y,.8) for x,y in R]))
topD=smooth(topC)
footD=pts(foot)
# fibres sticking out round the edge
fib=[]
for x,y in R*3:
    if random.random()<.4: continue
    z=random.uniform(.4,T-.4)
    a=P(x+random.uniform(-.5,.5),y+random.uniform(-.5,.5),z)
    ang=random.uniform(0,6.283); L=random.uniform(.6,2.2)
    b=(a[0]+math.cos(ang)*L,a[1]+math.sin(ang)*L*.6); c=(a[0]+math.cos(ang+.35)*L*.5,a[1]+math.sin(ang+.35)*L*.35)
    fib.append(f'M{f(a[0])} {f(a[1])} Q{f(c[0])} {f(c[1])} {f(b[0])} {f(b[1])}')
defs=SH.format(p='wa')+f"""<linearGradient id="waSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fafafa"/><stop offset=".5" stop-color="#eceef0"/><stop offset="1" stop-color="#dfe2e5"/></linearGradient>
<filter id="waT" x="-.1" y="-.2" width="1.2" height="1.4" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".2 .28" numOctaves="3" seed="2" result="n0"/><feGaussianBlur in="n0" stdDeviation=".5" result="n"/>
<feDiffuseLighting in="n" surfaceScale="1.5" diffuseConstant="1.2" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="58"/></feDiffuseLighting>
<feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1=".13" k3=".88" result="c"/>
<feTurbulence type="fractalNoise" baseFrequency="2.6 1.3" numOctaves="2" seed="5" result="g"/><feDiffuseLighting in="g" surfaceScale=".9" diffuseConstant="1.22" lighting-color="#fff" result="gl"><feDistantLight azimuth="225" elevation="58"/></feDiffuseLighting>
<feComposite in="gl" in2="c" operator="arithmetic" k1=".1" k3=".91"/></filter>
<filter id="waE" x="-.15" y="-.3" width="1.3" height="1.6"><feTurbulence type="fractalNoise" baseFrequency="1.1 .9" numOctaves="3" seed="7" result="f"/><feDisplacementMap in="SourceGraphic" in2="f" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".45"/></filter>
<filter id="waH" x="-.2" y="-.4" width="1.4" height="1.8"><feTurbulence type="fractalNoise" baseFrequency=".7 .6" numOctaves="3" seed="11" result="f"/><feDisplacementMap in="SourceGraphic" in2="f" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1"/></filter>
<filter id="waTf" x="-.1" y="-.2" width="1.2" height="1.4"><feGaussianBlur stdDeviation=".9"/></filter><mask id="waM" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="120"><path d="{silD}" fill="#fff" filter="url(#waE)"/><path d="{topD}" fill="#fff" transform="translate(0 .6)"/></mask>"""
body=shadow('wa',footD)+f"""<path d="{silD}" fill="#eef0f1" opacity=".55" filter="url(#waH)"/>
<g mask="url(#waM)"><g filter="url(#waT)"><path d="{silD}" fill="url(#waSide)" transform="translate(0 .8)"/><path d="{silD}" fill="url(#waSide)"/><path d="{topD}" fill="#fdfdfd" filter="url(#waTf)"/></g></g>
<path d="{"".join(fib)}" fill="none" stroke="#d5d9dc" stroke-width=".1" stroke-linecap="round" opacity=".5"/>"""
open('wadding.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

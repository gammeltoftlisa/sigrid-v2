# Snodd: a length of white twisted cotton cord, about 5 mm thick, lying loose on the table in one soft bend. Round,
# so it is lit along its top and falls into shade at both sides; three plies twist round each other, a groove between
# each, the twist leaning the same way all along; both ends cut, each fraying into a short tuft of loose fibre.
from strip import *
random.seed(9)
w=3.3; T=2.8
C=curve([(-52,8),(-38,-4),(-20,-10),(0,-8),(14,2),(22,16),(36,24),(52,22)],300)
N=normals(C); n=len(C)
ds=sum(math.hypot(C[i+1][0]-C[i][0],C[i+1][1]-C[i][1]) for i in range(n-1))/(n-1)
H=[T]*n
def E(i,d,h=None): return P(C[i][0]+N[i][0]*d,C[i][1]+N[i][1]*d,T if h is None else h)
def roundh(d): return T*.55+T*.45*math.sqrt(max(0,1-(d/w)**2))
S1=[E(i,w,T*.55) for i in range(n)]; S2=[E(i,-w,T*.55) for i in range(n)]
sil=pts(S1+S2[::-1])
# the twist: each ply a slanting groove from one side over the top to the other, 2.2 mm apart, leaning one way
tw=''; hl=''; acc=0; yn=[]
for i in range(n-1):
    acc+=ds
    if acc<2.9: continue
    acc=0
    L=[]
    for k in range(9):
        d=-w+2*w*k/8; j=min(n-1,max(0,i+int((k-4)*.9/ds)))
        L.append(E(j,d*.96,roundh(d)))
    tw+=smooth(L,False)+' '
    for fo in (.33,.66):
        L3=[]
        for k in range(9):
            d=-w+2*w*k/8; j=min(n-1,max(0,i+int(fo*2.9/ds)+int((k-4)*.9/ds)))
            L3.append(E(j,d*.9,roundh(d)+.02))
        yn.append(smooth(L3[1:-1],False))
    L2=[]
    for k in range(5):
        d=-w*.1+w*.7*k/4; j=min(n-1,max(0,i+int((k*2-1)*.9/ds)))
        L2.append(E(j,d,roundh(d)+.05))
    hl+=smooth(L2,False)+' '
# the light along the top and the shade at both sides
top=smooth([E(i,w*.25,T) for i in range(0,n,3)],False)
fr=''
for e,s_ in ((0,-1),(n-1,1)):
    nn=N[e]; tx,ty=nn[1]*s_,-nn[0]*s_
    for q in range(44):
        d=random.uniform(-w*.9,w*.9); L=random.uniform(.8,3.6); a=(C[e][0]+nn[0]*d,C[e][1]+nn[1]*d)
        b=(a[0]+tx*L+random.uniform(-.6,.6),a[1]+ty*L+random.uniform(-.6,.6))
        pa=P(*a,roundh(d)*.9); pb=P(*b,roundh(d)*.5); m=((pa[0]+pb[0])/2+random.uniform(-.3,.3),(pa[1]+pb[1])/2+random.uniform(-.3,.3))
        fr+=f'M{f(pa[0])} {f(pa[1])}Q{f(m[0])} {f(m[1])} {f(pb[0])} {f(pb[1])}'
ends=''
for e in (0,n-1): ends+=pts([E(e,d,roundh(d)) for d in [w*(-1+2*k/10) for k in range(11)]]+[E(e,d,0.2) for d in [w*(1-2*k/10) for k in range(11)]])+' '
foot=' '.join(pts([P(C[i][0]+N[i][0]*w,C[i][1]+N[i][1]*w,0),P(C[i+3][0]+N[i+3][0]*w,C[i+3][1]+N[i+3][1]*w,0),P(C[i+3][0]-N[i+3][0]*w,C[i+3][1]-N[i+3][1]*w,0),P(C[i][0]-N[i][0]*w,C[i][1]-N[i][1]*w,0)]) for i in range(0,n-3,3))
defs=SH.format(p='co')+light('coL',ss=1.5,blur=.15,amb=.36,kd=1.12,el=52,spec=(40,.2,10))+noise('coN',2.4,2.4,1,5,0,.03)+f'''<clipPath id="coK"><path d="{sil}"/></clipPath>
<filter id="coE" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".7"/></filter>
<filter id="coB" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".22"/></filter>'''
body=shadow('co',foot)+f'''<g clip-path="url(#coK)"><g filter="url(#coL)">
<path d="{sil}" fill="#000" fill-opacity=".42" stroke="#000" stroke-opacity=".5" stroke-width="2.6" filter="url(#coE)"/>
<path d="{tw}" fill="none" stroke="#000" stroke-opacity=".6" stroke-width=".95" filter="url(#coB)"/>
<rect width="160" height="120" filter="url(#coN)"/></g>
<path d="{tw}" fill="none" stroke="#5f656b" stroke-opacity=".7" stroke-width=".22"/>
<path d="{' '.join(yn)}" fill="none" stroke="#5f656b" stroke-opacity=".3" stroke-width=".1"/>
<path d="{hl}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".6" stroke-linecap="round"/></g>
<path d="{ends}" fill="#eceef0" stroke="#9aa0a6" stroke-width=".16"/>
<path d="{fr}" fill="none" stroke="#8f959b" stroke-opacity=".8" stroke-width=".14" stroke-linecap="round"/>'''
open('cord.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')
print(n,round(ds,2))

# Resår: a loose length of white braided elastic, about 20 cm, dropped on the table in one soft open loop that crosses
# itself once; both ends lie free and are cut straight. One whole band: the part that crosses lies on the part under
# it with a soft shadow. Raised round ribs along its length, each braided of fine slanting yarns (a herringbone, rib
# by rib), small teeth along the edges, a faint sheen, and short rubber strands at the cut ends.
from strip import *
random.seed(4)
w=5; T=.9; R=9
C=curve([(-50,-2),(-36,-11),(-16,-14),(10,-6),(26,8),(28,26),(14,38),(-6,38),(-20,26),(-22,8),(-12,-8),(6,-18),(30,-22),(50,-17)],420)
N=normals(C); n=len(C)
def X(a,b,c,d):
    den=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0])
    if abs(den)<1e-9: return False
    t=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/den; u=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/den
    return 0<=t<=1 and 0<=u<=1
ci=cj=None
for i in range(n-1):
    for j in range(i+40,n-1):
        if X(C[i],C[i+1],C[j],C[j+1]): ci,cj=i,j; break
    if ci is not None: break
ds=sum(math.hypot(C[i+1][0]-C[i][0],C[i+1][1]-C[i][1]) for i in range(n-1))/(n-1)
sg=9/ds
# the band that crosses rises over the one under it and settles back onto the table either side
H=[T+1.05*T*math.exp(-((i-cj)/sg)**2) for i in range(n)]
pitch=2*w/R
def E(i,d): return (C[i][0]+N[i][0]*d,C[i][1]+N[i][1]*d)
def line(a,b,d,step=2):
    L=[P(*E(i,d),H[i]) for i in range(a,b,step)]+[P(*E(b-1,d),H[b-1])]
    return smooth(L,False)
def yarns(a,b):
    # each rib braided: short slanting yarns, the slant turning from rib to rib
    out=''; s=0.0; i=a
    acc=0
    for i in range(a,b-1):
        acc+=ds
        if acc<.75: continue
        acc=0
        t=(C[i+1][0]-C[i][0],C[i+1][1]-C[i][1]); l=math.hypot(*t) or 1; t=(t[0]/l,t[1]/l)
        for q in range(R):
            d=-w+pitch*(q+.5); sl=.32 if q%2 else -.32
            A=(C[i][0]+N[i][0]*(d-pitch*.34)-t[0]*sl,C[i][1]+N[i][1]*(d-pitch*.34)-t[1]*sl)
            B=(C[i][0]+N[i][0]*(d+pitch*.34)+t[0]*sl,C[i][1]+N[i][1]*(d+pitch*.34)+t[1]*sl)
            pa=P(*A,H[i]); pb=P(*B,H[i]); out+=f'M{f(pa[0])} {f(pa[1])}L{f(pb[0])} {f(pb[1])}'
    return out
def part(a,b,j):
    a2=max(0,a-10); b2=min(n,b+10)
    silX=pts([P(*E(i,w),H[i]) for i in range(a2,b2)]+[P(*E(i,-w),H[i]) for i in range(a2,b2)][::-1])
    S1=[P(*E(i,w),H[i]) for i in range(a,b)]; S2=[P(*E(i,-w),H[i]) for i in range(a,b)]
    sil=pts(S1+S2[::-1]); side=''
    for s_,S in ((1,S1),(-1,S2)):
        S0=[P(*E(i,w*s_),H[i]-T) for i in range(a,b)]
        for q in range(len(S)-1): side+=pts([S[q],S[q+1],S0[q+1],S0[q]])+' '
    for q,i in ((0,a),(len(S1)-1,b-1)):
        if i in (0,n-1): side+=pts([S1[q],S2[q],P(*E(i,-w),H[i]-T),P(*E(i,w),H[i]-T)])+' '
    ribs=' '.join(line(a2,b2,-w+pitch*(q+.5)) for q in range(R))
    grooves=' '.join(line(a2,b2,-w+pitch*q) for q in range(1,R))
    edges=' '.join(line(a2,b2,s_*(w-.22)) for s_ in (1,-1))
    return sil,f'''<clipPath id="raK{j}"><path d="{sil}"/></clipPath>''',f'''<path d="{side}" fill="url(#raS)" stroke="url(#raS)" stroke-width=".05"/>
<g clip-path="url(#raK{j})"><g filter="url(#raL)">
<path d="{silX}" fill="#000" fill-opacity=".26" stroke="#000" stroke-opacity=".26" stroke-width="1.4" filter="url(#raE)"/>
<g fill="none" stroke="#000"><path d="{ribs}" stroke-opacity=".2" stroke-width="{pitch*.7:.2f}" filter="url(#raB)"/>
<path d="{grooves}" stroke-opacity=".0" stroke-width=".1"/>
<path d="{yarns(a2,b2)}" stroke-opacity=".1" stroke-width=".16" stroke-linecap="round"/>
<path d="{edges}" stroke-opacity=".18" stroke-width=".4" stroke-dasharray=".3 .32"/></g>
<rect width="160" height="120" filter="url(#raN)"/></g></g>'''
cut=cj-int(2.6*sg)
silA,clA,A=part(0,cut+1,0); silB,clB,B=part(cut,n,1)
# the crossing band's soft shadow on the band under it
k0=max(0,cj-int(1.6*sg)); k1=min(n,cj+int(1.6*sg))
hump=pts([P(*E(i,w),T) for i in range(k0,k1)]+[P(*E(i,-w),T) for i in range(k0,k1)][::-1])
fib=''
for e,s_ in ((0,-1),(n-1,1)):
    c=C[e]; nn=N[e]; tx,ty=nn[1]*s_,-nn[0]*s_
    for q in range(R):
        d=-w+pitch*(q+.5)+random.uniform(-.2,.2)
        if random.random()<.35: continue
        L=random.uniform(.3,1.1)
        a=(c[0]+nn[0]*d,c[1]+nn[1]*d); b=(a[0]+tx*L+random.uniform(-.2,.2),a[1]+ty*L+random.uniform(-.2,.2))
        pa=P(*a,H[e]-.35); pb=P(*b,H[e]-.5); fib+=f'M{f(pa[0])} {f(pa[1])}L{f(pb[0])} {f(pb[1])}'
foot=' '.join(pts([P(*E(i,w),0),P(*E(i+4,w),0),P(*E(i+4,-w),0),P(*E(i,-w),0)]) for i in range(0,n-4,4))
defs=SH.format(p='ra')+light('raL',ss=1.5,blur=.13,amb=.37,kd=1.12,el=52,spec=(40,.26,10))+noise('raN',2.8,2.8,1,5,0,.03)+clA+clB+f'''<clipPath id="raKA"><path d="{silA}"/></clipPath>
<filter id="raB" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".28"/></filter>
<filter id="raE" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".55"/></filter>
<filter id="raH" x="-.3" y="-.5" width="1.6" height="2"><feGaussianBlur stdDeviation=".8"/></filter>
<linearGradient id="raS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ebed"/><stop offset="1" stop-color="#d6dade"/></linearGradient>'''
body=shadow('ra',foot)+A+f'<g clip-path="url(#raKA)"><path d="{hump}" fill="#1c2026" opacity=".2" filter="url(#raH)" transform="translate(.5 .9)"/></g>'+B+f'<path d="{fib}" fill="none" stroke="#c9cdd2" stroke-width=".13" stroke-linecap="round"/>'
open('elastic.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')
print(ci,cj,n,round(ds,2),len(open('elastic.svg').read()))

# Kantband: white double-fold bias binding, a flat matt cotton band with softly rounded pressed edges, lying in a loose curve.
# At the end it has opened out flat: the two pressed creases show, the raw edges lie open, and it is cut straight across.
from strip import *
random.seed(6)
C=curve([(-48,6),(-30,-6),(-10,-4),(8,6),(24,5),(40,0)],96)
N=normals(C); n=len(C); w=3.8; T=.7
E=16   # the last samples open out
def hw(i):
    if i<n-E: return w
    t=(i-(n-E))/(E-1); s=t*t*(3-2*t)
    return w*(1+s*.95)
L1=off(C,N,hw); L2=off(C,N,lambda i:-hw(i))
def th(i): return T if i<n-E else T*(1-.6*min(1,(i-(n-E))/6))
def scr(L,h=None): return [P(x,y,(th(i) if h is None else h)) for i,(x,y) in enumerate(L)]
top=L1+L2[::-1]; S1=scr(L1); S2=scr(L2)
silD=pts(S1+S2[::-1]); foot=pts(scr(L1,0)+scr(L2,0)[::-1])
side=''
for E2,S in ((L1,S1),(L2,S2)):
    S0=scr(E2,0)
    for i in range(n-1): side+=pts([S[i],S[i+1],S0[i+1],S0[i]])+' '
side+=pts([S1[-1],S2[-1],P(*L2[-1],0),P(*L1[-1],0)])
# the folded tape: its pressed edges roll off; the opened end lies flat with two creases where the edges were folded under
keep=n-E+3
band=pts(off(C,N,w)[:keep]+off(C,N,-w)[:keep][::-1])
cr1=smooth(off(C,N,w*.98)[n-E-1:],False)
cr2=smooth(off(C,N,-w*.98)[n-E-1:],False)
# the line where the folded-under edges meet underneath shows faintly through, slightly off centre (double fold)
mid=smooth(off(C,N,.5)[:n-E+1][::4],False)
# raw edges of the opened end: a few short threads
fr=''
for L,sg in ((L1,1),(L2,-1)):
    for i in range(n-E+5,n):
        if random.random()<.55: continue
        a=L[i]; nn=N[i]; l=random.uniform(.3,.9)
        A=P(a[0],a[1],th(i)); B=P(a[0]+nn[0]*sg*l+random.uniform(-.2,.2),a[1]+nn[1]*sg*l,th(i)-.1)
        fr+=f'M{f(A[0])} {f(A[1])} L{f(B[0])} {f(B[1])}'
cE=C[-1]; nE=N[-1]; tx,ty=nE[1],-nE[0]
for j in range(16):
    d=random.uniform(-hw(n-1)+.3,hw(n-1)-.3); l=random.uniform(.25,.8)
    a=(cE[0]+nE[0]*d,cE[1]+nE[1]*d); A=P(*a,th(n-1)); B=P(a[0]+tx*l+random.uniform(-.2,.2),a[1]+ty*l+random.uniform(-.2,.2),th(n-1)-.1)
    fr+=f'M{f(A[0])} {f(A[1])} L{f(B[0])} {f(B[1])}'
defs=SH.format(p='kb')+light('kbL',ss=1.3,blur=.2,amb=.36,kd=1.1,el=56)+noise('kbN',2.2,2.2,1,9,0,.03)+f'''<clipPath id="kbC"><path d="{silD}"/></clipPath>
<filter id="kbE" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".9"/></filter>
<filter id="kbF" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".18"/></filter>
<linearGradient id="kbS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8eaec"/><stop offset="1" stop-color="#d9dde0"/></linearGradient>'''
body=shadow('kb',foot)+f'''<path d="{side}" fill="url(#kbS)" stroke="url(#kbS)" stroke-width=".05"/>
<g clip-path="url(#kbC)"><g filter="url(#kbL)"><g transform="{M(T)}">
<path d="{pts(top)}" fill="#000" fill-opacity=".2"/>
<path d="{band}" fill="#000" fill-opacity=".2" stroke="#000" stroke-opacity=".2" stroke-width="1.2" filter="url(#kbE)"/>
<g fill="none" stroke="#000" filter="url(#kbF)"><path d="{cr1} {cr2}" stroke-opacity=".22" stroke-width=".35"/><path d="{mid}" stroke-opacity=".05" stroke-width=".4"/></g>
<rect x="-70" y="-40" width="130" height="80" filter="url(#kbN)"/>
</g></g></g>
<path d="{fr}" fill="none" stroke="#d6dade" stroke-width=".12" stroke-linecap="round"/>'''
open('bias.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

# Resår: white braided elastic, flat, lying in a soft curve. Raised round ribs along its length with fine crosswise yarn bars,
# narrow shaded grooves between, small teeth along the outer edges, a clean straight cut at each end with a few loose fibres.
from strip import *
random.seed(4)
C=curve([(-48,-8),(-30,8),(-8,4),(10,-8),(28,-6),(42,8)],90)
N=normals(C); n=len(C); w=4.4; T=.85; R=9
L1=off(C,N,w); L2=off(C,N,-w)
def scr(L,h=T): return [P(x,y,h) for x,y in L]
top=L1+L2[::-1]
silD=pts(scr(top)); foot=pts(scr(top,0))
# the band's thickness: a quad down from every edge segment, drawn under the top so only the sides facing us show
side=''
for E in (L1,L2,[L1[0],L2[0]],[L1[-1],L2[-1]]):
    S=scr(E); S0=scr(E,0)
    for i in range(len(E)-1):
        side+=pts([S[i],S[i+1],S0[i+1],S0[i]])+' '
pitch=2*w/R
ribD=[smooth(off(C,N,-w+pitch*(k+.5))[::3]+[off(C,N,-w+pitch*(k+.5))[-1]],False) for k in range(R)]
edgeD=[smooth(L[::3]+[L[-1]],False) for L in (off(C,N,w-.18),off(C,N,-w+.18))]
fib=''
for e,sg in ((0,-1),(n-1,1)):
    c=C[e]; nn=N[e]; tx,ty=nn[1]*sg,-nn[0]*sg
    for j in range(9):
        d=random.uniform(-w+.3,w-.3); L=random.uniform(.25,.9)
        a=(c[0]+nn[0]*d,c[1]+nn[1]*d); b=(a[0]+tx*L+random.uniform(-.25,.25),a[1]+ty*L+random.uniform(-.25,.25))
        A=P(*a,T*.7); B=P(*b,T*.45); fib+=f'M{f(A[0])} {f(A[1])} L{f(B[0])} {f(B[1])}'
defs=SH.format(p='ra')+light('raL',ss=1.5,blur=.14,amb=.37,kd=1.12,el=52,spec=(40,.22,9))+f'''<clipPath id="raC"><path d="{silD}"/></clipPath>
<filter id="raB" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".3"/></filter>
<filter id="raE" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".5"/></filter>
<linearGradient id="raS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ebed"/><stop offset="1" stop-color="#d6dade"/></linearGradient>'''
body=shadow('ra',foot)+f'''<path d="{side}" fill="url(#raS)" stroke="url(#raS)" stroke-width=".05"/>
<g clip-path="url(#raC)"><g filter="url(#raL)"><g transform="{M(T)}">
<path d="{pts(top)}" fill="#000" fill-opacity=".22" stroke="#000" stroke-opacity=".22" stroke-width="1.2" filter="url(#raE)"/>
<g fill="none" stroke="#000" filter="url(#raB)"><path d="{" ".join(ribD)}" stroke-opacity=".5" stroke-width="{pitch*.8:.2f}"/></g>
<g fill="none" stroke="#000"><path d="{" ".join(ribD)}" stroke-opacity=".16" stroke-width="{pitch*.55:.2f}" stroke-dasharray=".26 .3"/>
<path d="{" ".join(edgeD)}" stroke-opacity=".16" stroke-width=".36" stroke-dasharray=".34 .3"/></g>
</g></g></g>
<path d="{fib}" fill="none" stroke="#cfd3d7" stroke-width=".12" stroke-linecap="round"/>'''
open('elastic.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

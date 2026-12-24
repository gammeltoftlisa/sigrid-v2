# Resår: white braided elastic, laid out the way it comes off the card: a loose hank of three flat loops, each lying
# on the one before and a little off it, so the edges of the loops underneath peek out, and the end running out
# across the table, cut straight. Raised round ribs along its length with fine crosswise yarn bars, narrow shaded
# grooves between, small teeth along the outer edges, a few loose fibres at each cut end.
from strip import *
random.seed(4)
TAU=2*math.pi
w=4.5; T=.85; R=9; NL=2.75; TH0=math.radians(30)
cx,cy=-10,8
# the loops: an oval, each round a little off the last; the band rises one thickness per round
C=[]; H=[]
k=int(NL*400)
for i in range(k+1):
    tr=TAU*NL*i/k; th=TH0+tr
    ox=4.2*math.cos(tr*.38+.4); oy=3.2*math.sin(tr*.38+.4); a=26+1.2*math.sin(tr*.5); b=21+.9*math.cos(tr*.42)
    ro=.16+.05*math.sin(th*.3)
    x=a*math.cos(th); y=b*math.sin(th)
    C.append((cx+ox+x*math.cos(ro)-y*math.sin(ro),cy+oy+x*math.sin(ro)+y*math.cos(ro))); H.append(T*(1+tr/TAU))
# thin the loop to about one point a millimetre
D=[C[0]]; HD=[H[0]]
for p,h in zip(C,H):
    if math.hypot(p[0]-D[-1][0],p[1]-D[-1][1])>=1: D.append(p); HD.append(h)
C,H=D,HD; nl=len(C)
# the end leaves the last round and runs out to the front, coming down onto the table
e=C[-1]; d=(C[-1][0]-C[-2][0],C[-1][1]-C[-2][1]); l=math.hypot(*d); d=(d[0]/l,d[1]/l)
def rot(v,a): return (v[0]*math.cos(a)-v[1]*math.sin(a),v[0]*math.sin(a)+v[1]*math.cos(a))
tp=[e]; hd=d
for j,(L_,a_) in enumerate(((7,-.16),(9,-.32),(11,-.4),(13,-.3))):
    hd=rot(hd,a_); tp.append((tp[-1][0]+L_*hd[0],tp[-1][1]+L_*hd[1]))
tail=curve(tp,60)[1:]
h0=H[-1]
for j,p in enumerate(tail):
    u=min(1,j/30); C.append(p); H.append(h0+(T-h0)*u*u*(3-2*u))
N=normals(C); n=len(C)
pitch=2*w/R
def line(a,b,dd,step=2):
    L=[P(C[i][0]+N[i][0]*dd,C[i][1]+N[i][1]*dd,H[i]) for i in range(a,b,step)]+[P(C[b-1][0]+N[b-1][0]*dd,C[b-1][1]+N[b-1][1]*dd,H[b-1])]
    return smooth(L,False)
def chunk(a,b,j):
    a2=max(0,a-8); b2=min(n,b+8); E_=range(a2,b2)
    X1=[P(*off([C[i]],[N[i]],w)[0],H[i]) for i in E_]; X2=[P(*off([C[i]],[N[i]],-w)[0],H[i]) for i in E_]; silX=pts(X1+X2[::-1])
    R_=range(a,b); S1=[P(*off([C[i]],[N[i]],w)[0],H[i]) for i in R_]; S2=[P(*off([C[i]],[N[i]],-w)[0],H[i]) for i in R_]
    sil=pts(S1+S2[::-1]); side=''
    for sg,S in ((1,S1),(-1,S2)):
        S0=[P(C[i][0]+N[i][0]*w*sg,C[i][1]+N[i][1]*w*sg,H[i]-T) for i in R_]
        for q in range(len(S)-1): side+=pts([S[q],S[q+1],S0[q+1],S0[q]])+' '
    for q,i in ((0,a),(len(S1)-1,b-1)):
        if i in (0,n-1): side+=pts([S1[q],S2[q],P(C[i][0]-N[i][0]*w,C[i][1]-N[i][1]*w,H[i]-T),P(C[i][0]+N[i][0]*w,C[i][1]+N[i][1]*w,H[i]-T)])+' '
    ribs=' '.join(line(a2,b2,-w+pitch*(q+.5)) for q in range(R))
    edges=' '.join(line(a2,b2,s*(w-.2)) for s in (1,-1))
    cs=f'<path d="{sil}" fill="#1c2026" opacity=".16" filter="url(#raC1)" transform="translate(.35 .7)"/>' if a>0 else ''
    return f'<clipPath id="raC{j}c"><path d="{sil}"/></clipPath>', cs+f'''<path d="{side}" fill="url(#raS)" stroke="url(#raS)" stroke-width=".05"/>
<g clip-path="url(#raC{j}c)"><g filter="url(#raL)">
<path d="{silX}" fill="#000" fill-opacity=".22" stroke="#000" stroke-opacity=".22" stroke-width="1.2" filter="url(#raE)"/>
<g fill="none" stroke="#000"><path d="{ribs}" stroke-opacity=".2" stroke-width="{pitch*.8:.2f}" filter="url(#raB)"/>
<path d="{ribs}" stroke-opacity=".06" stroke-width="{pitch*.55:.2f}" stroke-dasharray=".26 .3"/>
<path d="{edges}" stroke-opacity=".16" stroke-width=".36" stroke-dasharray=".34 .3"/></g>
<rect width="160" height="120" filter="url(#raN)"/></g></g>'''
cuts=list(range(0,nl,int(nl/NL/2.4)))+[nl-1,n]
cuts=sorted(set(c for c in cuts if c<=n)); clips=''; body=''
for j in range(len(cuts)-1):
    a=max(0,cuts[j]-1); b=cuts[j+1]
    cp,g=chunk(a,b,j); clips+=cp; body+=g
fib=''
for e,sg in ((0,-1),(n-1,1)):
    c=C[e]; nn=N[e]; tx,ty=nn[1]*sg,-nn[0]*sg
    for j in range(9):
        dd=random.uniform(-w+.3,w-.3); L=random.uniform(.25,.9)
        a=(c[0]+nn[0]*dd,c[1]+nn[1]*dd); b=(a[0]+tx*L+random.uniform(-.25,.25),a[1]+ty*L+random.uniform(-.25,.25))
        A=P(*a,H[e]-.2); B=P(*b,H[e]-.4); fib+=f'M{f(A[0])} {f(A[1])} L{f(B[0])} {f(B[1])}'
foot=' '.join(pts([P(*off([C[i]],[N[i]],w)[0],0),P(*off([C[i+4]],[N[i+4]],w)[0],0),P(*off([C[i+4]],[N[i+4]],-w)[0],0),P(*off([C[i]],[N[i]],-w)[0],0)]) for i in range(0,n-4,4))
defs=SH.format(p='ra')+light('raL',ss=1.5,blur=.14,amb=.37,kd=1.12,el=52,spec=(40,.22,9))+noise('raN',2.6,2.6,1,5,0,.03)+clips+f'''
<filter id="raB" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".3"/></filter>
<filter id="raE" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".5"/></filter>
<filter id="raC1" x="-.1" y="-.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation=".7"/></filter>
<linearGradient id="raS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ebed"/><stop offset="1" stop-color="#d6dade"/></linearGradient>'''
body=shadow('ra',foot)+body+f'<path d="{fib}" fill="none" stroke="#cfd3d7" stroke-width=".12" stroke-linecap="round"/>'
open('elastic.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')
print(nl,n,cuts)

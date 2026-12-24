# Kantband: white double-fold bias binding, as in the photos: a soft matt cotton band that lies in a loose loop and
# crosses over itself. Double fold: the top half is folded a little short, so a narrow step runs along one edge.
# The weave runs on the bias, at 45 degrees to the band. Cut straight at both ends, with a few short threads.
from strip import *
random.seed(6)
C=curve([(-54,2),(-32,-6),(-12,-6),(4,2),(9,15),(1,23),(-9,18),(-11,6),(-4,-5),(12,-11),(32,-10),(52,-4)],240)
N=normals(C); n=len(C); w=3.3; T=.75
def X(a,b,c,d):
    den=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0])
    if abs(den)<1e-9: return None
    t=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/den; u=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/den
    return (t,u) if 0<=t<=1 and 0<=u<=1 else None
ci=cj=None
for i in range(n-1):
    for j in range(i+20,n-1):
        if X(C[i],C[i+1],C[j],C[j+1]): ci,cj=i,j; break
    if ci is not None: break
lift=lambda i: 1.25*T*math.exp(-((i-cj)/13)**2) if i>cj-40 else 0
H=[T+lift(i) for i in range(n)]
E=46; W=1.95*w
def sm(i):
    t=min(1,max(0,(i-(n-E))/16)); return t*t*(3-2*t)
hw=lambda i: w+(W-w)*sm(i)
L1=off(C,N,hw); L2=off(C,N,lambda i:-hw(i)); Ls=off(C,N,lambda i:-w*.78-(W-w)*sm(i))
H=[H[i]*(1-.45*sm(i)) for i in range(n)]
# the opened end: the centre fold, and the two edges folded in, lying on top with their raw edges facing the middle
o0=n-E+10
F1=off(C,N,lambda i:hw(i)*.5); F2=off(C,N,lambda i:-hw(i)*.5)
flaps=''; raw=''
for F,Lx,sg in ((F1,L1,1),(F2,L2,-1)):
    poly=[P(*F[i],H[i]) for i in range(o0,n)]+[P(*Lx[i],H[i]) for i in range(o0,n)][::-1]
    flaps+=pts(poly)+' '
    raw+=smooth([P(*F[i],H[i]) for i in range(o0,n)][::2],False)+' '
opn=pts([P(*L1[i],H[i]) for i in range(n-E+4,n)]+[P(*L2[i],H[i]) for i in range(n-E+4,n)][::-1])
cen=smooth([P(*C[i],H[i]) for i in range(o0-4,n)][::2],False)
frr=''
for F,sg in ((F1,-1),(F2,1)):
    for i in range(o0+1,n):
        if random.random()<.45: continue
        a=F[i]; nn=N[i]; l=random.uniform(.25,.7)
        A0=P(*a,H[i]+.1); B0=P(a[0]+nn[0]*sg*l+random.uniform(-.15,.15),a[1]+nn[1]*sg*l,H[i]+.05)
        frr+=f'M{f(A0[0])} {f(A0[1])} L{f(B0[0])} {f(B0[1])}'
def part(a,b,p):
    R=range(a,b); S1=[P(*L1[i],H[i]) for i in R]; S2=[P(*L2[i],H[i]) for i in R]
    sil=pts(S1+S2[::-1]); side=''
    for E2,S in ((L1,S1),(L2,S2)):
        S0=[P(*E2[i],H[i]-T) for i in R]
        for k in range(len(S)-1): side+=pts([S[k],S[k+1],S0[k+1],S0[k]])+' '
    for k in (0,len(S1)-1):
        if (a==0 and k==0) or (b==n and k==len(S1)-1):
            i=list(R)[k]; side+=pts([S1[k],S2[k],P(*L2[i],H[i]-T),P(*L1[i],H[i]-T)])+' '
    upper=pts([S1[k] for k,i in enumerate(R) if i<n-E+8]+[P(*Ls[i],H[i]) for i in R if i<n-E+8][::-1])
    # bias weave: fine lines at 45 degrees across the band
    hat=''
    for i in R:
        
        c=C[i]; nn=N[i]; t=(nn[1],-nn[0])
        A=(c[0]+nn[0]*w+t[0]*w*.0,c[1]+nn[1]*w); B=(c[0]-nn[0]*w+t[0]*2*w,c[1]-nn[1]*w+t[1]*2*w)
        j=min(n-1,i+int(2*w/ .58)); hb=H[j]
        hat+=f'M{f(P(*A,H[i])[0])} {f(P(*A,H[i])[1])} L{f(P(*B,hb)[0])} {f(P(*B,hb)[1])}'
    step=smooth([P(*Ls[i],H[i]) for i in R if i<n-E+8][::3],False)
    ex=''
    if b==n: ex=f'<path d="{opn}" fill="#000" fill-opacity=".2" filter="url(#kbE)"/><path d="{flaps}" fill="#000" fill-opacity=".12"/><path d="{raw}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".22" filter="url(#kbF)"/><path d="{cen}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".7" filter="url(#kbE)"/>'
    lit=f'''<g clip-path="url(#{p}C)"><g filter="url(#kbL)">
<path d="{sil}" fill="#000" fill-opacity=".16"/>
<path d="{upper}" fill="#000" fill-opacity=".2" filter="url(#kbE)"/>{ex}
<path d="{step}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".3" filter="url(#kbF)"/>
<path d="{hat}" fill="none" stroke="#000" stroke-opacity=".035" stroke-width=".18"/>
<rect x="0" y="0" width="160" height="120" filter="url(#kbN)"/></g></g>'''
    return sil, f'<path d="{side}" fill="url(#kbS)" stroke="url(#kbS)" stroke-width=".05"/>'+lit
silA,A=part(0,n,'kbA'); n0=n; silB,B=part(cj-34,cj+35,'kbB')
mk=smooth(C[cj-34:cj+35][::3],False)
foot=pts([P(*L1[i],0) for i in range(n)]+[P(*L2[i],0) for i in range(n)][::-1])
hump=pts([P(*L1[i],0) for i in range(cj-22,cj+23)]+[P(*L2[i],0) for i in range(cj-22,cj+23)][::-1])
fr=''
for e in (0,n-1):
    c=C[e]; nn=N[e]; t=(nn[1],-nn[0]); sg=-1 if e==0 else 1
    for j in range(11):
        d=random.uniform(-w+.3,w-.3); l=random.uniform(.3,.9)
        a=(c[0]+nn[0]*d,c[1]+nn[1]*d); A2=P(*a,H[e]); B2=P(a[0]+sg*t[0]*l+random.uniform(-.2,.2),a[1]+sg*t[1]*l+random.uniform(-.2,.2),H[e]-.2)
        fr+=f'M{f(A2[0])} {f(A2[1])} L{f(B2[0])} {f(B2[1])}'
mk2=smooth([P(*c,H[k+cj-28]) for k,c in enumerate(C[cj-28:cj+29])][::3],False)
defs=SH.format(p='kb')+light('kbL',ss=1.5,blur=.22,amb=.36,kd=1.1,el=56)+noise('kbN',2.4,2.4,1,9,0,.03)+f'''<clipPath id="kbAC"><path d="{silA}"/></clipPath><clipPath id="kbBC"><path d="{silB}"/></clipPath>
<filter id="kbE" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".55"/></filter>
<filter id="kbF" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".15"/></filter>
<filter id="kbH" x="-.3" y="-.5" width="1.6" height="2"><feGaussianBlur stdDeviation=".9"/></filter>
<mask id="kbM" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="120"><path d="{mk2}" fill="none" stroke="#fff" stroke-width="16" filter="url(#kbMb)"/></mask><filter id="kbMb" x="-.3" y="-.3" width="1.6" height="1.6"><feGaussianBlur stdDeviation="2.2"/></filter>
<linearGradient id="kbS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e9eb"/><stop offset="1" stop-color="#d4d8dc"/></linearGradient>'''
body=shadow('kb',foot)+A+f'<g clip-path="url(#kbAC)"><path d="{hump}" fill="#1c2026" opacity=".22" filter="url(#kbH)" transform="translate(1 -.6)"/></g>'+f'<g mask="url(#kbM)">'+B+'</g>'+f'<path d="{frr}" fill="none" stroke="#d3d7db" stroke-width=".1" stroke-linecap="round"/><path d="{fr}" fill="none" stroke="#d6dade" stroke-width=".12" stroke-linecap="round"/>'
open('bias.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')
print(ci,cj,n)

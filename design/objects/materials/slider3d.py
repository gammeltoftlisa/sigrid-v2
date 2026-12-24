# A real 3D mesh for the zip's slider and pull tab: lofted, lit face by face (Lambert + Blinn sheen), drawn back to front.
import math
def nrm(a):
    l=math.sqrt(sum(c*c for c in a)) or 1; return tuple(c/l for c in a)
def sub(a,b): return (a[0]-b[0],a[1]-b[1],a[2]-b[2])
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def dot(a,b): return sum(x*y for x,y in zip(a,b))
L=nrm((-.55,.6,.6)); V=nrm((.38,-1,.55)); Hh=nrm(tuple(a+b for a,b in zip(L,V))); D=nrm((-.38,1,-.55))
def shade(n,alb=.98,amb=.68,kd=.34,ks=.45,ex=22):
    c=alb*(amb+kd*max(0,dot(n,L)))+ks*max(0,dot(n,Hh))**ex
    g=min(255,int(255*c)); return f'#{max(0,g-6):02x}{max(0,g-3):02x}{g:02x}'
def faces_svg(F,proj,fmt):
    out=[]
    F=[q for q in F]
    F.sort(key=lambda q:-sum(dot(p,D) for p in q)/len(q))
    for q in F:
        n=nrm(cross(sub(q[1],q[0]),sub(q[2],q[0])))
        if dot(n,V)<0: n=tuple(-c for c in n)
        col=shade(n)
        s=[proj(p) for p in q]
        d='M'+' L'.join(f'{fmt(a)} {fmt(b)}' for a,b in s)+'Z'
        out.append(f'<path d="{d}" fill="{col}" stroke="{col}" stroke-width=".06" stroke-linejoin="round"/>')
    return ''.join(out)
def loft(sections):
    F=[]
    for i in range(len(sections)-1):
        A,B=sections[i],sections[i+1]
        for j in range(len(A)-1): F.append([A[j],A[j+1],B[j+1],B[j]])
    return F
def superarc(w,hb,ht,m=16,ex=3.0,skirt=None):
    pts=[]
    if skirt is not None: pts.append((w,skirt))
    for k in range(m+1):
        t=math.pi*k/m; c,s=math.cos(t),math.sin(t)
        v=w*math.copysign(abs(c)**(2/ex),c); z=hb+(ht-hb)*abs(s)**(2/ex)
        pts.append((v,z))
    if skirt is not None: pts.append((-w,skirt))
    return pts
def body(XS,W):
    u0,u1=XS-3.4,XS+10.6; N=32; secs=[]
    for i in range(N+1):
        t=i/N; u=u0+(u1-u0)*t; e=(1-abs(2*t-1)**8)**(1/4)
        w=(5.0+(2.8-5.0)*t**.9)*max(.02,e); ht=.6+(2.25-.55*t-.6)*max(.02,e**.5)
        secs.append([W(u,v,z) for v,z in superarc(w,.55,ht+.9,m=22,ex=2.0,skirt=.3)])
    return loft(secs)
def lug(XS,W):
    u0,u1=XS+1.2,XS+7.6; N=14; secs=[]
    for i in range(N+1):
        t=i/N; u=u0+(u1-u0)*t; e=(1-abs(2*t-1)**4)**(1/2)
        ht0=3.0-.7*((u-(XS-3.4))/14)
        secs.append([W(u,v,z) for v,z in superarc(1.05*max(.05,e),ht0-.3,ht0+.9*max(.05,e**.6),m=14,ex=1.8)])
    return loft(secs)
def tab(XS,W):
    # a moulded pull: rounded rim all round, a shallow sunk panel, a raised bead round the slot
    S=60; Vn=24; th=.75
    def c(s): return (XS+5.0+s*13.0, 3.7-2.85*min(1,(s*1.3))**1.1)
    def hw(s):
        w=2.0+1.1*s**1.5
        if s>.86: w*=math.sqrt(max(0,1-((s-.86)/.15)**2))
        return max(w,.05)
    SC,SR,SV=.74,.13,.95   # slot centre, half length (in s), half width
    def sd(s,v):  # distance-ish to slot edge, <1 inside
        return math.sqrt(((s-SC)/SR)**2+(v/SV)**2)
    def z(s,f):
        v=f*hw(s); e=abs(f)
        endf=min(1,(1.01-s)/.06) if s>.95 else 1
        prof=max(0,1-e**3)**.5*min(1,endf)**.5          # rounded rim
        rec=.16*max(0,1-(e/.62)**6)*max(0,1-((s-.36)/.22)**6)   # sunk panel
        d=sd(s,v); bead=.12*math.exp(-((d-1.35)/.3)**2)  # bead round the slot
        return c(s)[1]+th*prof-rec+bead
    def inslot(s,v): return sd(s,v)<1
    F=[]; ss=[min(1.01,i/S*1.01) for i in range(S+1)]
    P3=lambda s,f:W(c(s)[0],f*hw(s),z(s,f))
    for i in range(S):
        for j in range(Vn):
            f0=-1+2*j/Vn; f1=-1+2*(j+1)/Vn; s0,s1=ss[i],ss[i+1]
            if inslot((s0+s1)/2,(f0+f1)/2*hw((s0+s1)/2)): continue
            F.append([P3(s0,f0),P3(s0,f1),P3(s1,f1),P3(s1,f0)])
    ring=[]
    for k in range(33):
        t=2*math.pi*k/32; ring.append((SC+SR*math.cos(t),SV*math.sin(t)))
    for k in range(32):
        (s0,v0),(s1,v1)=ring[k],ring[k+1]
        zz=lambda s,v:z(s,v/hw(s))
        F.append([W(c(s0)[0],v0,zz(s0,v0)),W(c(s1)[0],v1,zz(s1,v1)),W(c(s1)[0],v1,c(s1)[1]-.05),W(c(s0)[0],v0,c(s0)[1]-.05)])
    shadowP=[W(c(s)[0],hw(s),.35) for s in ss]+[W(c(s)[0],-hw(s),.35) for s in ss[::-1]]
    top=[W(c(a)[0],v*1.04,z(a,v*1.04/hw(a))) for a,v in ring]
    low=[W(c(a)[0]+.25,v*.9,c(a)[1]-.05) for a,v in ring]
    return F,shadowP,top,low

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
    # a thin plate hinged on the lug, tilting down, rounded at its far end, with a slot
    S=40; Vn=12; th=.42
    def c(s): return (XS+5.0+s*13.0, 3.7-2.85*min(1,(s*1.3))**1.1)
    def hw(s):
        w=2.0+1.1*s**1.5
        if s>.86: w*=math.sqrt(max(0,1-((s-.86)/.15)**2))
        return max(w,.05)
    def inslot(s,v): return .6<s<.9 and abs(v)<1.0*(1-((s-.75)/.16)**8)**.5
    F=[]; top=lambda s,f:(c(s)[0],f*hw(s),c(s)[1]+.22*(1-f*f)**.6); bot=lambda s,f:(c(s)[0],f*hw(s),c(s)[1]-th)
    ss=[min(1.01,i/S*1.01) for i in range(S+1)]
    for i in range(S):
        for j in range(Vn):
            f0=-1+2*j/Vn; f1=-1+2*(j+1)/Vn; s0,s1=ss[i],ss[i+1]
            if inslot((s0+s1)/2,(f0+f1)/2*hw((s0+s1)/2)): continue
            F.append([W(*top(s0,f0)),W(*top(s0,f1)),W(*top(s1,f1)),W(*top(s1,f0))])
    for f in (-1,1):
        for i in range(S):
            s0,s1=ss[i],ss[i+1]; F.append([W(*top(s0,f)),W(*top(s1,f)),W(*bot(s1,f)),W(*bot(s0,f))])
    # slot walls
    sl=[(s,0) for s in []]
    ring=[]
    for k in range(25):
        a=2*math.pi*k/24; s=.75+.15*math.cos(a); v=.98*math.sin(a)*1
        ring.append((s,v))
    for k in range(24):
        (s0,v0),(s1,v1)=ring[k],ring[k+1]
        F.append([W(c(s0)[0],v0,c(s0)[1]),W(c(s1)[0],v1,c(s1)[1]),W(c(s1)[0],v1,c(s1)[1]-th),W(c(s0)[0],v0,c(s0)[1]-th)])
    shadowP=[W(c(s)[0],hw(s),.35) for s in ss]+[W(c(s)[0],-hw(s),.35) for s in ss[::-1]]
    return F,shadowP

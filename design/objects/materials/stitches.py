# Every stitch a Sigrid guide asks for, each on the same white cotton, each where it is used: machine stitches
# (zigzag, three-step zigzag, overlock, stretch stitch, topstitch, basting, gathering, buttonhole) and hand
# stitches (backstitch, slip stitch, overcast). Thread is the same dark twisted thread as the straight stitch,
# lying slightly sunk into the weave at each needle hole, with its soft shadow on the cloth.
import cloth as K
from cloth import *

INK='#33383e'; PLY='#7d858d'
def lens(a,b,w,lift=0):
    mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2-lift
    return f'M{f(a[0])} {f(a[1])} Q{f(mx)} {f(my-w)} {f(b[0])} {f(b[1])} Q{f(mx)} {f(my+w)} {f(a[0])} {f(a[1])}Z'

class Thread:
    """Collects stitches (pairs of plane points) and draws them as lit thread."""
    def __init__(s,p,w=.4,dh=.04,ply=2,gap=.2): s.gap=gap; s.p=p; s.w=w; s.dh=dh; s.ply=ply; s.st=''; s.sh=''; s.tw=''; s.hi=''; s.holes=[]; s.tails=''; s.strands=''; s.strandTop=''
    def stitch(s,x0,y0,x1,y1,hole=True,dh=None,w=None):
        # a thread lies as an even round strand from hole to hole: one width all along, round where it goes in,
        # lit along its top, its ply twisting across it, and its soft shadow just below
        dh=s.dh if dh is None else dh; w=(s.w if w is None else w)*.45
        a=Q(x0,y0,dh); b=Q(x1,y1,dh)
        dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1; ux,uy=dx/L,dy/L
        k=min(w*.5+s.gap,L*.3); a2=(a[0]+ux*k,a[1]+uy*k); b2=(b[0]-ux*k,b[1]-uy*k)
        nx,ny=-uy,ux
        if ny>0: nx,ny=-nx,-ny          # the side facing up, towards the light
        ln=f'M{f(a2[0])} {f(a2[1])} L{f(b2[0])} {f(b2[1])}'
        s.st+=f'<path d="{ln}" stroke="{INK}" stroke-width="{f(2*w)}"/>'
        s.sh+=f'<path d="{ln}" stroke-width="{f(2.3*w)}" transform="translate(.12 .26)"/>'
        q=w*.42
        if L>w*1.6 and w>.2:
            s.hi+=f'<path d="M{f(a2[0]+nx*q+ux*w*.3)} {f(a2[1]+ny*q+uy*w*.3)} L{f(b2[0]+nx*q-ux*w*.3)} {f(b2[1]+ny*q-uy*w*.3)}" stroke-width="{f(w*.5)}"/>'
        if s.ply and L>w*3:
            n=max(1,int(L/(w*2.4)))
            for m in range(n):
                t=(m+.5)/n; c=(a2[0]+(b2[0]-a2[0])*t,a2[1]+(b2[1]-a2[1])*t); r=w*.8
                s.tw+=f'M{f(c[0]-nx*r-ux*r*.7)} {f(c[1]-ny*r-uy*r*.7)} L{f(c[0]+nx*r+ux*r*.7)} {f(c[1]+ny*r+uy*r*.7)}'
        if hole: s.holes+= [Q(x0,y0),Q(x1,y1)]
    def tail(s,x0,y0,pts_,w=.3):
        L=[Q(x0,y0)]+[Q(x,y,.06) for x,y in pts_]
        s.tails+=f'<path d="{smooth(L,False)}" fill="none" stroke="#1c2026" stroke-opacity=".12" stroke-width="{w*2}" filter="url(#{s.p}H)" transform="translate(.22 .38)"/><path d="{smooth(L,False)}" fill="none" stroke="{INK}" stroke-width="{w}" stroke-linecap="round"/>'
    def strand(s,x0,y0,x1,y1,w=.5,dh=.3,bow=.25):
        w*=.45
        a=Q(x0,y0,dh); b=Q(x1,y1,dh); m=((a[0]+b[0])/2,(a[1]+b[1])/2-bow)
        d=f'M{f(a[0])} {f(a[1])} Q{f(m[0])} {f(m[1])} {f(b[0])} {f(b[1])}'
        s.strands+=f'<path d="{d}" stroke="#1c2026" stroke-opacity=".14" stroke-width="{w*1.2}" fill="none" transform="translate(.16 .32)" filter="url(#{s.p}Hs)"/>'
        s.strandTop+=f'<path d="{d}" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" fill="none"/><path d="{d}" stroke="{PLY}" stroke-width="{w*.25}" stroke-linecap="round" fill="none" opacity=".5" transform="translate(-.05 -.09)"/>'
    def defs(s):
        return f'<filter id="{s.p}H" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation=".14"/></filter><filter id="{s.p}Hs" x="-.1" y="-.5" width="1.2" height="2"><feGaussianBlur stdDeviation=".22"/></filter>'
    def draw(s,hr=.3): return s._draw(hr).replace('<path ','<path style="vector-effect:none" ')
    def _draw(s,hr=.3):
        dimp=''.join(f'<circle cx="{f(a)}" cy="{f(b)}" r="{hr}"/>' for a,b in s.holes)
        return f'''<g fill="#1c2026" opacity=".2" filter="url(#{s.p}H)">{dimp}</g>
<g stroke="#1c2026" stroke-linecap="round" fill="none" opacity=".2" filter="url(#{s.p}Hs)">{s.sh}</g>{s.tails}
{s.strands}<g stroke-linecap="round" fill="none">{s.st}</g><path d="{s.tw}" fill="none" stroke="#1c2026" stroke-width=".07" stroke-linecap="round" opacity=".45"/><g stroke="{PLY}" stroke-linecap="round" fill="none" opacity=".55">{s.hi}</g>{s.strandTop}'''

def soft(p,sd=.6): return f'<filter id="{p}R" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="{sd}"/></filter>'
def band(p,y0,y1,op,sd=.6,x0=-70,x1=60):
    # a raised band in the plane (extra height for the lighting)
    return f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="#000" fill-opacity="{op}" filter="url(#{p}R)"/>'
def cloth2(p,ridges='',front=True,seed=3):
    d,u,l,o=cloth(p,seed=seed,ridges=ridges,front=front)
    return d+soft(p),u,l,o
X0,X1,Y0,Y1=K.X0,K.X1,K.Y0,K.Y1
FRONT=Y0

# All sizes are real, in mm (the straight stitch is 2.8): what a machine or a careful hand actually sews.
# The cloth is seen from low down at an angle, so a shape that runs up from the edge leans; stitches that swing
# (zigzag, overcast, overlock) are drawn leaning back by the same amount so they read true, as in a photo.
LEAN=.38
def u(x,yr): return x-LEAN*yr
# ---------- 1. zigzag over the raw edge: 4.5 mm wide, 1.2 mm between needle drops, the right swing just off the edge
def zigzag():
    p='sz'; random.seed(31)
    defs,under,lit,over=cloth2(p,ridges=band('sz',Y0,Y0+4.8,.05))
    T=Thread(p,w=.3,gap=0)
    x=-30; top=True; Wd=4.5; SL=1.2; pts_=[]
    while x<=24:
        yr=Wd if top else -.25
        pts_.append((u(x,yr), Y0+yr)); top=not top; x+=SL
    for (a,b),(c,d) in zip(pts_,pts_[1:]): T.stitch(a,b,c,d)
    e=pts_[-1]; T.tail(*e,[(e[0]+1.4,e[1]-1.2),(e[0]+2.8,e[1]-1.8),(e[0]+4.4,e[1]-1.6)],w=.3)
    return p,defs+T.defs(),under+lit()+T.draw(.24)+over
# ---------- 2. three-step zigzag: 5.5 mm wide, each swing four short stitches, so it lies flat and stretches
def tristep():
    p='st'; random.seed(32)
    defs,under,lit,over=cloth2(p,ridges=band('st',Y0,Y0+7.5,.04))
    T=Thread(p,w=.3,gap=.16)
    x=-30; top=True; Wd=5.5; B=1.2; SW=4.2; n=3; pts_=[]
    while x<=24:
        yA,yB=(B,B+Wd) if top else (B+Wd,B)
        for i in range(n):
            yr=yA+(yB-yA)*i/n; pts_.append((u(x+SW*i/n,yr),Y0+yr))
        top=not top; x+=SW
    yr=B+(Wd if top else 0); pts_.append((u(x,yr),Y0+yr))
    for (a,b),(c,d) in zip(pts_,pts_[1:]): T.stitch(a,b,c,d)
    return p,defs+T.defs(),under+lit()+T.draw(.2)+over
# ---------- 3. overlock, four threads: two needle lines (5.7 and 3.6 mm in), the edge trimmed clean by the knife and
# wrapped in looper threads, one every 1.6 mm, lying side by side; the thread chain left where it ran off
def overlock():
    p='so'; random.seed(33)
    defs,under,lit,over=cloth2(p,ridges=band('so',Y0-.6,Y0+6.4,.08,.5),front=False)
    T=Thread(p,w=.26,dh=.1,gap=0)
    N1,N2=Y0+5.7,Y0+3.6; x=-34; SL=1.1
    while x<=26:
        T.stitch(u(x,5.7),N1,u(x+SL,5.7),N1,w=.2); T.stitch(u(x,3.6),N2,u(x+SL,3.6),N2,w=.2)
        # upper looper: from the left needle out over the edge, leaning with the feed
        T.strand(u(x+.15,5.7),N1,u(x+1.2,-.2),Y0-.2,w=.42,dh=.12,bow=.12)
        x+=SL
    random.seed(4); cx=u(x,2.6); cy=Y0+2.6
    ch=[(cx,cy)]
    for i in range(8):
        cx+=1.3; cy+=random.uniform(-.25,.15)-.08; ch.append((cx,cy))
    for dx,dy in [(0,0),(.22,.28),(-.15,.5)]:
        T.tail(ch[0][0],ch[0][1]+dy,[(a+dx,b+dy*(1-i/10)) for i,(a,b) in enumerate(ch[1:])],w=.28)
    k=int((x+34)/SL)
    beads=''.join(f'<ellipse cx="{f(Q(u(-34+i*SL+1.5,-.3),Y0-.3,.14)[0])}" cy="{f(Q(u(-34+i*SL+1.5,-.3),Y0-.3,.14)[1]+.12)}" rx=".42" ry=".22"/>' for i in range(k))
    return p,defs+T.defs(),under+lit()+T.draw(.2)+over
# ---------- 4. stretch stitch: each 2.5 mm stitch sewn three times over itself, so the line is a little fuller
def stretch():
    p='se'; random.seed(34)
    defs,under,lit,over=cloth2(p)
    T=Thread(p,w=.42,gap=.32)
    x=-28; SL=2.5; Y=-3
    while x+SL<=26:
        for dy in (-.17,0,.17): T.stitch(x,Y+dy,x+SL,Y+dy,hole=dy==0,w=.3)
        x+=SL
    T.tail(x,Y,[(x+1.6,Y-.6),(x+3.2,Y-.5),(x+4.8,Y-1.1)],w=.36)
    return p,defs+T.defs(),under+lit()+T.draw(.3)+over
# ---------- 5. topstitch: a 3.5 mm stitch, 5 mm from a pressed, folded edge, in slightly heavier thread
def topstitch():
    p='sk'; random.seed(35)
    hem=band('sk',Y0-2,Y0+12,.05,1.2)+f'<path d="M-70 {Y0+12} L60 {Y0+12}" stroke="#000" stroke-opacity=".05" stroke-width=".8" filter="url(#skR)"/>'
    fold=band('sk',Y0-2,Y0+1.4,.12,.6)
    defs,under,lit,over=cloth2(p,ridges=hem+fold,front=False)
    T=Thread(p,w=.38,dh=.1)
    x=-32; SL=3.5; Y=Y0+5
    while x+SL<=28: T.stitch(x,Y,x+SL,Y); x+=SL
    T.tail(x,Y,[(x+1.6,Y+.6),(x+3,Y+1.4),(x+4.6,Y+1.6)],w=.34)
    return p,defs+T.defs(),under+lit()+T.draw(.3)+over
# ---------- 6. machine basting: the longest stitch, 5 mm, sewn loosely, its ends left long to pull out
def baste():
    p='sb'; random.seed(36)
    defs,under,lit,over=cloth2(p)
    T=Thread(p,w=.32,dh=.12,gap=.75)
    x=-25; SL=5; Y=0
    T.tail(x,Y,[(x-1.6,Y+.7),(x-3.2,Y+.4),(x-4.8,Y+1.2),(x-6,Y+2)],w=.3)
    while x+SL<=25: T.stitch(x,Y,x+SL,Y); x+=SL
    T.tail(x,Y,[(x+1.6,Y-.6),(x+3.2,Y-.2),(x+4.6,Y-1),(x+5.8,Y-1.8)],w=.3)
    return p,defs+T.defs(),under+lit()+T.draw(.24)+over
# ---------- 7. gathering: two rows of 4 mm stitches, 6 mm apart, their threads pulled so the cloth falls into soft folds
def gather():
    p='sr'; random.seed(37)
    H0=K.H
    # as in the photo: the cloth drawn up hard, so it stands in deep folds about 7 mm apart, each a little different,
    # pinched tight at the stitching and opening out as they run down the cloth
    random.seed(5); xs_=[]; xx=-46
    while xx<46: xs_.append((xx,random.uniform(.6,1.4),random.uniform(-4,4))); xx+=random.uniform(4.6,8.8)
    def HG(x,y):
        fall=1-.5*min(1,max(0,(12-y)/40)); h=0
        for c,k,j in xs_:
            sp=(1.1+1.9*min(1,max(0,(12-y)/34)))*k
            cy=c+(c*.3+j)*max(0,12-y)/40
            h+=k*math.exp(-((x-cy)/sp)**2)
        pin=.22+.78*min(1,abs(y-12)/9)
        return H0(x,y)+2.2*fall*pin*h
    K.H=HG
    rid=''.join(f'<path d="M{f(x_+(x_*.3+j)*1.3)} -40 L{f(x_)} 12 L{f(x_+(x_)*.03)} 40" stroke="#000" stroke-opacity="{.085*k:.3f}" stroke-width="{2.6*k:.2f}" fill="none"/>' for x_,k,j in xs_)
    rid+=''.join(f'<path d="M{f(x_+3.4+(x_*.3+j)*1.3)} -40 L{f(x_+1.6)} 12" stroke="#fff" stroke-opacity="{.35*k:.3f}" stroke-width="{1.6*k:.2f}" fill="none"/>' for x_,k,j in xs_)
    rid=f'<g filter="url(#srR)">{rid}</g>'
    defs,under,lit,over=cloth2(p,ridges=rid)
    defs=defs.replace('<filter id="srR" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation=".6"/>','<filter id="srR" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation=".9"/>')
    T=Thread(p,w=.26,dh=.14)
    for Y in (15,9):
        x=-36; SL=2.4
        while x+SL<=30:
            T.stitch(x,Y,x+SL,Y); x+=SL*1.65   # the cloth between two stitches is drawn up into the folds
        T.tail(x-SL*.65,Y,[(x+1.4,Y+.35*(Y-12)),(x+3,Y+.7*(Y-12)),(x+4.8,Y+.9*(Y-12)),(x+6.4,Y+1.2*(Y-12))],w=.3)
    K.H=H0
    return p,defs+T.defs(),under+lit()+T.draw(.24)+over
# ---------- 8. buttonhole: 18 mm long, two columns of close satin stitch 1.8 mm wide, a bar tack at each end, the slit cut between
def buttonhole():
    # each column is a raised round cord of satin stitches: lit along its crown, darker where the thread dives into the
    # cloth at its outer edge, with its shadow on the cloth; the cloth is drawn down along every needle line; the bar
    # tacks are wider and stand higher; the slit between is cut open a little, widest in the middle, its cut edges fuzzy
    p='sq'; random.seed(38)
    xa,xb,yc=-9,9,0; cw=1.8; g=.3; bt=1.2
    bead=band('sq',yc-g-cw,yc+g+cw,.3,.25,xa-.2,xb+.2)
    defs,under,lit,over=cloth2(p,ridges=bead)
    T=Thread(p,w=.26,dh=.36,ply=0,gap=0)
    grooves=[]
    def satin(x0,x1,y0,y1,step=.135,dh=.36):
        x=x0
        while x<x1-.01:
            T.stitch(u(x,y0),y0,u(x+step*.45,y1),y1,hole=False,dh=dh)
            # the groove between this thread and the next, and the light along the thread's top
            gx=x+step*.5; a_=Q(u(gx,y0+.05),y0+.05,dh); b_=Q(u(gx+step*.45,y1-.05),y1-.05,dh)
            hx=x-step*.12; c_=Q(u(hx,y0+.15),y0+.15,dh+.02); d_=Q(u(hx+step*.45,y1-.15),y1-.15,dh+.02)
            grooves.append(f'<path d="M{f(a_[0])} {f(a_[1])} L{f(b_[0])} {f(b_[1])}" stroke="#111417" stroke-width=".035"/>'
                           f'<path d="M{f(c_[0])} {f(c_[1])} L{f(d_[0])} {f(d_[1])}" stroke="#8a929a" stroke-opacity=".7" stroke-width=".03"/>')
            x+=step
    cols=[(xa+bt,xb-bt,yc+g,yc+g+cw),(xa+bt,xb-bt,yc-g-cw,yc-g)]
    for c in cols: satin(*c)
    bars=[(xx,xx+bt,yc-g-cw-.2,yc+g+cw+.2) for xx in (xa,xb-bt)]
    for c in bars: satin(*c,step=.12,dh=.5)
    def quad(x0,x1,y0,y1,h): return [Q(u(x0,y0),y0,h),Q(u(x1,y0),y0,h),Q(u(x1,y1),y1,h),Q(u(x0,y1),y1,h)]
    def pd(q): return 'M'+' L'.join(f'{f(a)} {f(b)}' for a,b in q)+'Z'
    gr=(f'<linearGradient id="sqG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".25" stop-color="#000" stop-opacity="0"/>'
        f'<stop offset=".42" stop-color="#fff" stop-opacity=".5"/><stop offset=".58" stop-color="#fff" stop-opacity=".12"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>'
        f'<linearGradient id="sqB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".4" stop-color="#fff" stop-opacity=".4"/><stop offset=".7" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>'
        f'<filter id="sqSh" x="-.3" y="-.6" width="1.6" height="2.2"><feGaussianBlur stdDeviation=".35"/></filter><filter id="sqDn" x="-.3" y="-.6" width="1.6" height="2.2"><feGaussianBlur stdDeviation=".22"/></filter>')
    shadow=''.join(f'<path d="{pd(quad(*c,0))}" fill="#1c2026" opacity=".17" transform="translate(.22 .4)" filter="url(#sqSh)"/>' for c in cols+bars)
    # the cloth drawn down along each outer needle line, and a faint dimple at every needle hole
    down=''
    for x0,x1,y0,y1 in cols+bars:
        for yy in (y0,y1):
            a_,b_=Q(u(x0,yy),yy),Q(u(x1,yy),yy)
            down+=f'<path d="M{f(a_[0])} {f(a_[1])} L{f(b_[0])} {f(b_[1])}" stroke="#1c2026" stroke-opacity=".22" stroke-width=".32" filter="url(#sqDn)"/>'
    shade=(''.join(f'<path d="{pd(quad(*c,.36))}" fill="url(#sqG)"/>' for c in cols)
           + ''.join(f'<path d="{pd(quad(*c,.5))}" fill="url(#sqB)"/>' for c in bars))
    # the slit: open a little, widest in the middle, dark inside, with cut fibres standing over its edges
    x0s,x1s=xa+bt+.15,xb-bt-.15; up=[];lo=[]
    for i in range(21):
        t=i/20; x=x0s+(x1s-x0s)*t; w_=.07+.2*math.sin(math.pi*t)**.6
        up.append(Q(u(x,yc-w_),yc-w_,.12)); lo.append(Q(u(x,yc+w_),yc+w_,.12))
    sl='M'+' L'.join(f'{f(a)} {f(b)}' for a,b in up+lo[::-1])+'Z'
    fib=''
    for i in range(46):
        x=random.uniform(x0s+.2,x1s-.2); side=random.choice((-1,1)); l=random.uniform(.12,.3)
        a_=Q(u(x,yc+side*.18),yc+side*.18,.2); b_=Q(u(x+random.uniform(-.12,.12),yc-side*(l-.18)),yc-side*(l-.18),.22)
        fib+=f'<path d="M{f(a_[0])} {f(a_[1])} L{f(b_[0])} {f(b_[1])}" stroke="{random.choice(("#fff","#e9ebec","#d7dadc"))}" stroke-width=".05" stroke-linecap="round"/>'
    slit=f'<path d="{sl}" fill="#2b2f34"/><path d="{sl}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".06" transform="translate(-.04 -.08)"/>{fib}'
    return p,defs+T.defs()+gr,under+lit()+down+shadow+T.draw(.1)+'<g stroke-linecap="round">'+''.join(grooves)+'</g>'+shade+slit+over
# ---------- 9. backstitch by hand: 3.5 mm stitches, each going back to meet the last, so the line is unbroken
def backstitch():
    p='hb'; random.seed(41)
    defs,under,lit,over=cloth2(p,seed=6)
    T=Thread(p,w=.42,dh=.12)
    x=-27; Y=-1
    while x<23:
        sl=random.uniform(3.35,3.65); yo=random.uniform(-.05,.05)
        T.stitch(x,Y+yo,x+sl,Y+yo*.5); x+=sl
    T.tail(x,Y,[(x+1.4,Y-.6),(x+2.8,Y-1.1),(x+4.2,Y-.9)],w=.42)
    kn=Q(-27.6,Y,.25)
    knot=f'<ellipse cx="{f(kn[0])}" cy="{f(kn[1])}" rx=".62" ry=".48" fill="{INK}"/>'
    return p,defs+T.defs(),under+lit()+T.draw(.34)+knot+over
# ---------- 10. slip stitch, seen from inside: a folded hem held by tiny stitches 5 mm apart; the thread runs hidden in the fold
def slipstitch():
    p='hs'; random.seed(42)
    HE=Y0+11
    hem=band('hs',Y0-2,HE,.05,1)+band('hs',HE-1.6,HE,.05,.7)
    defs,under,lit,over=cloth2(p,ridges=hem,front=False,seed=7)
    T=Thread(p,w=.3,dh=.2)
    x=-30; ghost=''
    while x<26:
        T.stitch(u(x,-.3),HE-.3,u(x+.5,1.1),HE+1.1)          # out of the fold, across to catch a thread of the cloth
        T.stitch(u(x+.5,1.1),HE+1.1,u(x+.85,1.1),HE+1.12,w=.18)
        a=Q(x+.9,HE-.7); b=Q(x+5,HE-.7)                      # then hidden inside the fold to the next
        ghost+=f'M{f(a[0])} {f(a[1])} L{f(b[0])} {f(b[1])}'
        x+=5
    g=f'<path d="{ghost}" stroke="#1c2026" stroke-opacity=".07" stroke-width=".7" filter="url(#hsH)"/>'
    return p,defs+T.defs(),under+lit()+g+T.draw(.24)+over
# ---------- 11. overcast by hand: even stitches 3.5 mm apart and 3.5 mm deep, slanting over the raw edge
def overcast():
    p='hk'; random.seed(43)
    defs,under,lit,over=cloth2(p,seed=8)
    T=Thread(p,w=.4,dh=.14)
    x=-28; D=3.5
    while x<22:
        d=random.uniform(3.4,3.6)
        T.stitch(u(x,D),Y0+D,u(x+2.6,-.3),Y0-.3)
        x+=d
    e=(u(x-d+2.6,-.3),Y0-.3); T.tail(*e,[(e[0]+1.4,Y0-1.4),(e[0]+2.8,Y0-2.2),(e[0]+4.4,Y0-2.4)],w=.4)
    return p,defs+T.defs(),under+lit()+T.draw(.32)+over

ALL=[zigzag,tristep,overlock,stretch,topstitch,baste,gather,buttonhole,backstitch,slipstitch,overcast]
# where the camera looks (plane point) for each, and how close
FOCUS={'zigzag':(-3,Y0+7),'tristep':(-3,Y0+8),'overlock':(-2,Y0+7),'stretch':(-1,-3),'topstitch':(-3,Y0+9),
 'baste':(0,0),'gather':(-3,6),'buttonhole':(0,0),'backstitch':(-2,-1),'slipstitch':(-3,Y0+12),'overcast':(-3,Y0+6)}
Z=2.6; ZS={'buttonhole':4.4,'gather':1.9}
def zoom(name):
    x,y=FOCUS[name]; cx,cy=P(x,y); z=ZS.get(name,Z)
    return f'translate(80 62) scale({z}) translate({-cx:.2f} {-cy:.2f})'
if __name__=='__main__':
    for fn in ALL:
        p,d,b=fn()
        open('s_'+fn.__name__+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{d}</defs><rect width="160" height="120" fill="#fff"/><g transform="{zoom(fn.__name__)}">{b}</g></svg>')

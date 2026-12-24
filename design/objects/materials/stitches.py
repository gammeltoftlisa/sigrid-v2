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
    def __init__(s,p,w=.4,dh=.04,ply=2): s.p=p; s.w=w; s.dh=dh; s.ply=ply; s.st=''; s.sh=''; s.tw=''; s.holes=[]; s.tails=''; s.strands=''; s.strandTop=''
    def stitch(s,x0,y0,x1,y1,hole=True,dh=None,w=None):
        dh=s.dh if dh is None else dh; w=s.w if w is None else w
        a=Q(x0,y0,dh); b=Q(x1,y1,dh)
        # shorten a touch so the thread dips into each hole
        dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1; k=min(.2,L*.12)/L
        a2=(a[0]+dx*k,a[1]+dy*k); b2=(b[0]-dx*k,b[1]-dy*k)
        # the lens is drawn across the stitch, so its width is normal to it
        nx,ny=-dy/L,dx/L
        mx,my=(a2[0]+b2[0])/2,(a2[1]+b2[1])/2
        s.st+=f'M{f(a2[0])} {f(a2[1])} Q{f(mx+nx*w)} {f(my+ny*w)} {f(b2[0])} {f(b2[1])} Q{f(mx-nx*w)} {f(my-ny*w)} {f(a2[0])} {f(a2[1])}Z'
        o=(.16,.32); s.sh+=f'M{f(a2[0]+o[0])} {f(a2[1]+o[1])} Q{f(mx+nx*w*1.1+o[0])} {f(my+ny*w*1.1+o[1])} {f(b2[0]+o[0])} {f(b2[1]+o[1])} Q{f(mx-nx*w*1.1+o[0])} {f(my-ny*w*1.1+o[1])} {f(a2[0]+o[0])} {f(a2[1]+o[1])}Z'
        n=max(1,int(L/1.1))
        for i in range(n):
            t=(i+.5)/n; c=(a2[0]+(b2[0]-a2[0])*t,a2[1]+(b2[1]-a2[1])*t)
            # ply: short strokes across the thread, slanted like a twist
            ux,uy=dx/L,dy/L; q=w*.75
            s.tw+=f'M{f(c[0]-nx*q-ux*q*.6)} {f(c[1]-ny*q-uy*q*.6)} L{f(c[0]+nx*q+ux*q*.6)} {f(c[1]+ny*q+uy*q*.6)}'
        if hole: s.holes+= [Q(x0,y0),Q(x1,y1)]
    def tail(s,x0,y0,pts_,w=.3):
        L=[Q(x0,y0)]+[Q(x,y,.06) for x,y in pts_]
        s.tails+=f'<path d="{smooth(L,False)}" fill="none" stroke="#1c2026" stroke-opacity=".12" stroke-width="{w*2}" filter="url(#{s.p}H)" transform="translate(.22 .38)"/><path d="{smooth(L,False)}" fill="none" stroke="{INK}" stroke-width="{w}" stroke-linecap="round"/>'
    def strand(s,x0,y0,x1,y1,w=.5,dh=.3,bow=.25):
        a=Q(x0,y0,dh); b=Q(x1,y1,dh); m=((a[0]+b[0])/2,(a[1]+b[1])/2-bow)
        d=f'M{f(a[0])} {f(a[1])} Q{f(m[0])} {f(m[1])} {f(b[0])} {f(b[1])}'
        s.strands+=f'<path d="{d}" stroke="#1c2026" stroke-opacity=".14" stroke-width="{w*1.2}" fill="none" transform="translate(.16 .32)" filter="url(#{s.p}Hs)"/>'
        s.strandTop+=f'<path d="{d}" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" fill="none"/><path d="{d}" stroke="{PLY}" stroke-width="{w*.22}" stroke-dasharray=".25 .45" stroke-linecap="round" fill="none" opacity=".55" transform="translate(-.06 -.1)"/>'
    def defs(s):
        return f'<filter id="{s.p}H" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation=".14"/></filter><filter id="{s.p}Hs" x="-.1" y="-.5" width="1.2" height="2"><feGaussianBlur stdDeviation=".22"/></filter>'
    def draw(s,hr=.3):
        dimp=''.join(f'<circle cx="{f(a)}" cy="{f(b)}" r="{hr}"/>' for a,b in s.holes)
        return f'''<g fill="#1c2026" opacity=".2" filter="url(#{s.p}H)">{dimp}</g>
<path d="{s.sh}" fill="#1c2026" opacity=".16" filter="url(#{s.p}Hs)"/>{s.tails}
{s.strands}<path d="{s.st}" fill="{INK}"/><path d="{s.tw}" fill="none" stroke="{PLY}" stroke-width=".1" stroke-linecap="round" opacity=".5"/>{s.strandTop}'''

def soft(p,sd=.6): return f'<filter id="{p}R" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="{sd}"/></filter>'
def band(p,y0,y1,op,sd=.6,x0=-70,x1=60):
    # a raised band in the plane (extra height for the lighting)
    return f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="#000" fill-opacity="{op}" filter="url(#{p}R)"/>'
def cloth2(p,ridges='',front=True,seed=3):
    d,u,l,o=cloth(p,seed=seed,ridges=ridges,front=front)
    return d+soft(p),u,l,o
X0,X1,Y0,Y1=K.X0,K.X1,K.Y0,K.Y1
FRONT=Y0

# ---------- 1. zigzag over the raw edge
def zigzag():
    p='sz'; random.seed(31)
    defs,under,lit,over=cloth2(p,ridges=band('sz',Y0,Y0+8.4,.06))
    T=Thread(p,w=.5)
    x=-34; top=True; Wd=8; SL=3
    pts_=[]
    while x<=30:
        pts_.append((x, Y0+Wd if top else Y0-.25)); top=not top; x+=SL
    for (a,b),(c,d) in zip(pts_,pts_[1:]):
        T.stitch(a,b,c,d)
    T.tail(*pts_[-1],[(pts_[-1][0]+2,pts_[-1][1]-1.6),(pts_[-1][0]+3.8,pts_[-1][1]-2.2),(pts_[-1][0]+5.6,pts_[-1][1]-1.8)],w=.5)
    return p,defs+T.defs(),under+lit()+T.draw(.42)+over
# ---------- 2. three-step zigzag: each swing three short stitches
def tristep():
    p='st'; random.seed(32)
    defs,under,lit,over=cloth2(p,ridges=band('st',Y0,Y0+10.5,.05))
    T=Thread(p,w=.45)
    x=-34; top=True; Wd=9; SL=7.5
    pts_=[]
    while x<=30:
        yA,yB=(Y0+.8,Y0+.8+Wd) if top else (Y0+.8+Wd,Y0+.8)
        for i in range(3):
            pts_.append((x+SL*i/3,yA+(yB-yA)*i/3))
        top=not top; x+=SL
    pts_.append((x,Y0+.8+(Wd if top else 0)))
    for (a,b),(c,d) in zip(pts_,pts_[1:]): T.stitch(a,b,c,d)
    return p,defs+T.defs(),under+lit()+T.draw(.38)+over
# ---------- 3. overlock: four threads, the edge trimmed clean and wrapped in dense looper threads
def overlock():
    p='so'; random.seed(33)
    defs,under,lit,over=cloth2(p,ridges=band('so',Y0-1,Y0+10,.1,.6),front=False)
    T=Thread(p,w=.36,dh=.16)
    N1,N2=Y0+8.6,Y0+6.4; x=-38; SL=1.05
    while x<=34:
        T.stitch(x,N1,x+SL,N1,w=.24); T.stitch(x,N2,x+SL,N2,w=.24)
        # upper looper: from the needle line out over the edge, slanting
        T.strand(x+.1,N1,x+5.6,Y0-.45,w=.82,bow=.35)
        x+=SL
    # the thread chain left when the overlocker runs off the cloth: four threads twisted together
    random.seed(4); cx=x; cy=(Y0+N1)/2-1
    ch=[(cx,cy)]
    for i in range(9):
        cx+=1.5; cy+=random.uniform(-.3,.2)-.15; ch.append((cx,cy))
    for j,(dx,dy) in enumerate([(0,0),(.3,.4),(-.2,.7)]):
        T.tail(ch[0][0],ch[0][1]+dy,[(a+dx,b+dy*(1-i/12)) for i,(a,b) in enumerate(ch[1:])],w=.4)
    beads=''.join(f'<ellipse cx="{f(Q(-38+i*1.05+5.7,Y0-.5,.2)[0])}" cy="{f(Q(-38+i*1.05+5.7,Y0-.5,.2)[1]+.2)}" rx=".55" ry=".32"/>' for i in range(int((x+38)/1.05)))
    return p,defs+T.defs(),under+lit()+T.draw(.34)+f'<g fill="#2a2e33">{beads}</g>'+over
# ---------- 4. stretch stitch: each stitch sewn three times, so the line is fuller and stretches with the cloth
def stretch():
    p='se'; random.seed(34)
    defs,under,lit,over=cloth2(p)
    T=Thread(p,w=.75)
    x=-32; SL=4.4; Y=-3
    while x+SL<=30:
        for dy in (-.24,0,.24): T.stitch(x,Y+dy,x+SL,Y+dy,hole=dy==0,w=.38)
        x+=SL
    T.tail(x,Y,[(x+2,Y-.8),(x+4,Y-.6),(x+6,Y-1.4)],w=.6)
    return p,defs+T.defs(),under+lit()+T.draw(.6)+over
# ---------- 5. topstitch: a longer stitch close to a pressed, folded edge
def topstitch():
    p='sk'; random.seed(35)
    hem=band('sk',Y0-2,Y0+14,.06,1.2)+f'<path d="M-70 {Y0+14} L60 {Y0+14}" stroke="#000" stroke-opacity=".05" stroke-width=".8" filter="url(#skR)"/>'
    fold=band('sk',Y0-2,Y0+1.6,.14,.6)
    defs,under,lit,over=cloth2(p,ridges=hem+fold,front=False)
    T=Thread(p,w=.66,dh=.12)
    x=-36; SL=6; Y=Y0+5
    while x+SL<=34: T.stitch(x,Y,x+SL,Y); x+=SL
    T.tail(x,Y,[(x+2,Y+.7),(x+3.8,Y+1.8),(x+5.6,Y+2)],w=.55)
    return p,defs+T.defs(),under+lit()+T.draw(.52)+over
# ---------- 6. machine basting: the longest stitch, sewn loosely, its ends left long to pull out
def baste():
    p='sb'; random.seed(36)
    defs,under,lit,over=cloth2(p)
    T=Thread(p,w=.5,dh=.1)
    x=-26; SL=9; Y=0
    T.tail(x,Y,[(x-2,Y+.8),(x-4,Y+.4),(x-6,Y+1.4),(x-7.4,Y+2.4)],w=.5)
    while x+SL<=28: T.stitch(x,Y,x+SL,Y); x+=SL
    T.tail(x,Y,[(x+2,Y-.7),(x+4,Y-.2),(x+5.6,Y-1.2),(x+7,Y-2.2)],w=.5)
    return p,defs+T.defs(),under+lit()+T.draw(.42)+over
# ---------- 7. gathering: two rows of long stitches, their threads pulled so the cloth falls into soft folds
def gather():
    p='sr'; random.seed(37)
    H0=K.H
    per=3.6
    def HG(x,y):
        a=1.3*(.75+.25*math.sin(x*.37+1))   # the folds, a little uneven
        fall=1-.55*min(1,max(0,(14-y)/38))   # strongest at the stitching, softer towards the hem
        return H0(x,y)+a*fall*(.5+.5*math.sin(2*math.pi*x/per+.9*math.sin(x*.23)+.5*math.sin(x*.61)))
    K.H=HG
    random.seed(5); xs_=[]; xx=-44
    while xx<44: xs_.append((xx,random.uniform(.45,1.4))); xx+=per*random.uniform(.55,1.45)
    rid=''.join(f'<path d="M{f(x_)} 40 L{f(x_)} 18 Q{f(x_)} 0 {f(x_+(x_-0)*.12)} -40" stroke="#000" stroke-opacity="{.065*k:.3f}" stroke-width="{per*.5*k:.2f}" fill="none"/>' for x_,k in xs_)
    rid=f'<g filter="url(#srR)">{rid}</g>'
    defs,under,lit,over=cloth2(p,ridges=rid)
    defs=defs.replace('<filter id="srR" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation=".6"/>','<filter id="srR" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="1"/>')
    T=Thread(p,w=.48,dh=.14)
    for Y in (16,11):
        x=-40; SL=3
        while x+SL<=36:
            T.stitch(x,Y,x+SL,Y); x+=SL*1.7
        T.tail(x-SL*.7,Y,[(x+1.5,Y+.4*(Y-13.5)),(x+3.5,Y+.9*(Y-13.5)),(x+6,Y+1.2*(Y-13.5)),(x+8,Y+1.6*(Y-13.5))],w=.45)
    K.H=H0
    body=under+lit()+T.draw(.4)+over
    return p,defs+T.defs(),body
# ---------- 8. buttonhole: two columns of dense satin stitch, a bar tack at each end, the slit cut between
def buttonhole():
    p='sq'; random.seed(38)
    xa,xb,yc=-20,18,0; cw=3.2; g=.45
    bead=band('sq',yc-g-cw,yc+g+cw,.25,.25,xa,xb)
    defs,under,lit,over=cloth2(p,ridges=bead)
    T=Thread(p,w=.3,dh=.3,ply=0)
    def satin(x0,x1,y0,y1,step=.3):
        x=x0
        while x<x1: T.stitch(x,y0,x+step*.5,y1,hole=False); x+=step
    satin(xa+2.2,xb-2.2,yc+g,yc+g+cw); satin(xa+2.2,xb-2.2,yc-g-cw,yc-g)
    for xx in (xa,xb-2.2): satin(xx,xx+2.2,yc-g-cw-.3,yc+g+cw+.3,.26)
    s1=Q(xa+2.6,yc,.05); s2=Q(xb-2.6,yc,.05)
    slit=f'<path d="M{f(s1[0])} {f(s1[1])} L{f(s2[0])} {f(s2[1])}" stroke="#4a5058" stroke-width=".6" stroke-linecap="round"/><path d="M{f(s1[0])} {f(s1[1]-.25)} L{f(s2[0])} {f(s2[1]-.25)}" stroke="#fff" stroke-opacity=".6" stroke-width=".14"/>'
    return p,defs+T.defs(),under+lit()+T.draw(.16)+slit+over
# ---------- 9. backstitch by hand: each stitch goes back to meet the last, so the line is unbroken
def backstitch():
    p='hb'; random.seed(41)
    defs,under,lit,over=cloth2(p,seed=6)
    T=Thread(p,w=.8,dh=.14)
    x=-30; Y=-1
    while x<26:
        sl=random.uniform(4.4,5.1); yo=random.uniform(-.1,.1)
        T.stitch(x,Y+yo,x+sl,Y+yo*.5); x+=sl
    T.tail(x,Y,[(x+1.6,Y-.7),(x+3.4,Y-1.4),(x+5,Y-1)],w=.8)
    kn=Q(-31,Y,.35)
    knot=f'<ellipse cx="{f(kn[0])}" cy="{f(kn[1])}" rx="1.1" ry=".85" fill="{INK}"/>'
    return p,defs+T.defs(),under+lit()+T.draw(.6)+knot+over
# ---------- 10. slip stitch: a folded hem held by tiny stitches; the thread runs hidden inside the fold
def slipstitch():
    p='hs'; random.seed(42)
    HE=Y0+13
    hem=band('hs',Y0-2,HE,.06,1)+band('hs',HE-2,HE,.05,.8)
    defs,under,lit,over=cloth2(p,ridges=hem,front=False,seed=7)
    T=Thread(p,w=.56,dh=.24)
    x=-34
    ghost=''
    while x<30:
        T.stitch(x,HE-.5,x+1.9,HE+1.7)              # out of the fold, slanting up to catch a thread of the cloth
        T.stitch(x+1.9,HE+1.7,x+2.5,HE+1.75,w=.3)   # the tiny catch
        a=Q(x+2.5,HE-.9); b=Q(x+8,HE-.9)            # then hidden inside the fold to the next
        ghost+=f'M{f(a[0])} {f(a[1])} L{f(b[0])} {f(b[1])}'
        x+=8
    g=f'<path d="{ghost}" stroke="#1c2026" stroke-opacity=".08" stroke-width="1.1" filter="url(#hsH)"/>'
    return p,defs+T.defs(),under+lit()+g+T.draw(.4)+over
# ---------- 11. overcast by hand: slanting stitches over the raw edge to stop it fraying
def overcast():
    p='hk'; random.seed(43)
    defs,under,lit,over=cloth2(p,seed=8)
    T=Thread(p,w=.7,dh=.16)
    x=-32
    while x<28:
        d=random.uniform(6.2,6.9)
        T.stitch(x,Y0+6.4+random.uniform(-.3,.3),x+6.2,Y0-.3)
        x+=d
    T.tail(x-d+6.2,Y0-.3,[(x,Y0-1.8),(x+2,Y0-3),(x+4,Y0-3.2)],w=.7)
    return p,defs+T.defs(),under+lit()+T.draw(.56)+over

ALL=[zigzag,tristep,overlock,stretch,topstitch,baste,gather,buttonhole,backstitch,slipstitch,overcast]
# where the camera looks (plane point) for each, and how close
FOCUS={'zigzag':(-4,Y0+10),'tristep':(-4,Y0+11),'overlock':(-2,Y0+10),'stretch':(-1,-3),'topstitch':(-3,Y0+11),
 'baste':(0,0),'gather':(-4,8),'buttonhole':(-1,0),'backstitch':(-2,-1),'slipstitch':(-3,Y0+15),'overcast':(-3,Y0+9)}
Z=1.7
def zoom(name):
    x,y=FOCUS[name]; cx,cy=P(x,y)
    return f'translate(80 62) scale({Z}) translate({-cx:.2f} {-cy:.2f})'
if __name__=='__main__':
    for fn in ALL:
        p,d,b=fn()
        open('s_'+fn.__name__+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{d}</defs><rect width="160" height="120" fill="#fff"/><g transform="{zoom(fn.__name__)}">{b}</g></svg>')

# Blixtlås: a white nylon coil zip lying flat, as in YKK's photos. Two woven tapes with a corded edge beside the coil,
# the coil a rounded bead with fine slanted ridges, interlocked where it is closed and parting into a V above the slider.
# The slider is a moulded body with a lug on top, its pull tab (a flat plate with a slot) lying back over the closed part.
from base import *
import base
TH=math.radians(7)
def P(x,y,h=0):
    k=1.5; return base.P(k*(x*math.cos(TH)-y*math.sin(TH))+1,k*(x*math.sin(TH)+y*math.cos(TH))+1,k*h)
random.seed(3)
XA,XB,XS=-35,32,-8
TW=8.0; HT=.35
def gap(x): return 0 if x>=XS else ((XS-x)/(XS-XA))**1.5*14
def cy(x,s): return s*(gap(x)/2+(.75 if x<XS else 0))
def Pp(L,h): return [P(x,y,h) for x,y in L]
xs=[XA+(XB-XA)*i/140 for i in range(141)]
def tape(s): return [(x,cy(x,s)) for x in xs]+[(x,cy(x,s)+s*TW) for x in xs][::-1]
tA,tB=tape(1),tape(-1)
def side_quads(L,h0,h1):
    out=''
    for k in range(len(L)-1):
        a,b=L[k],L[k+1]; out+=pts([P(*a,h1),P(*b,h1),P(*b,h0),P(*a,h0)])+' '
    return out
tside=side_quads([(x,cy(x,-1)-TW) for x in xs],0,HT)+side_quads([(XB,-TW),(XB,TW)],0,HT)
# woven tape: fine ribs across, a corded band beside the coil, the selvedge along the outer edge
ribs=''; cord=''; selv=''
for s in (1,-1):
    for x in [XA+.2+.3*i for i in range(int((XB-XA)/.3))]:
        a=P(x,cy(x,s)+s*1.0,HT); b=P(x,cy(x,s)+s*(TW-.1),HT); ribs+=f'M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}'
    cord+=pts(Pp([(x,cy(x,s)+s*1.0) for x in xs]+[(x,cy(x,s)+s*2.3) for x in xs][::-1],HT))+' '
    selv+=pts(Pp([(x,cy(x,s)+s*(TW-.45)) for x in xs],HT),False)+' '
# the coil
bead=''; ridge=''
for s in (1,-1):
    seg=[x for x in xs if x<=XS+.5]
    bead+=pts(Pp([(x,cy(x,s)-s*.75) for x in seg]+[(x,cy(x,s)+s*.75) for x in seg][::-1],HT))+' '
x=XA+.4; k=0
while x<XB-.6:
    if x<XS:
        for s in (1,-1):
            c=cy(x+(.33 if s<0 else 0),s); xx=x+(.33 if s<0 else 0)
            a=P(xx-.12,c-s*.7,HT+.5); b=P(xx+.12,c+s*.7,HT+.5); ridge+=f'M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}'
    else:
        a=P(x-.25,-1.5,HT+.6); b=P(x+.25,1.5,HT+.6); ridge+=f'M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}'
    x+=.66
cbead=pts(Pp([(x,-1.7) for x in xs if x>=XS-1]+[(x,1.7) for x in xs if x>=XS-1][::-1],HT))
tsil=pts(Pp(tA,HT))+' '+pts(Pp(tB,HT))
foot=pts(Pp(tA,0))+' '+pts(Pp(tB,0))
# slider body: drawn with its own shading, a rounded moulded shell
def outline(x0,x1,w0,w1,n=24):
    up=[(x0+(x1-x0)*i/n,(w0+(w1-w0)*(i/n)**.9)) for i in range(n+1)]
    return up+[(x1+.8,0)]+[(x,-y) for x,y in up[::-1]]+[(x0-.8,0)]
SO=outline(XS-3.2,XS+10.5,5.0,2.9)
stop=smooth(Pp(outline(XS-2.4,XS+9.7,3.9,2.1),1.9)); swall=smooth(Pp(SO,1.0)); sfl=smooth(Pp(outline(XS-3.4,XS+10.7,5.4,3.2),.9))
hump=smooth(Pp(outline(XS-1.6,XS+8.6,3.6,1.8),2.35))
lug=smooth(Pp([(XS+1.6,-1.4),(XS+7.2,-1.3),(XS+7.9,0),(XS+7.2,1.3),(XS+1.6,1.4),(XS+.9,0)],3.0))
hl=smooth(Pp(outline(XS-1,XS+7.5,1.6,.7),2.5))
# pull tab: hinged at the lug, lying down over the closed coil
def tab_pt(u,v,dh=0):
    x=XS+5.2+u*15; h=2.9-(2.9-.8)*min(1,u*1.4)+dh
    return P(x,v,h)
tabO=[(u,2.05+.55*u) for u in [i/24 for i in range(25)]]
tabT=[tab_pt(u,v) for u,v in tabO]+[tab_pt(1.03,2.2),tab_pt(1.06,0),tab_pt(1.03,-2.2)]+[tab_pt(u,-v) for u,v in tabO[::-1]]
tabB=[(x,y+.45) for x,y in tabT]
slot=[tab_pt(u,v) for u,v in ((.62,-1),(.88,-1.1),(.93,0),(.88,1.1),(.62,1),(.58,0))]
mouth=pts([P(XS-3.9,-2.2,.5),P(XS-3.9,2.2,.5),P(XS-3.9,2.2,1.4),P(XS-3.9,-2.2,1.4)])
under=' '.join(smooth(Pp([(x,cy(x,s)+s*.8) for x in xs if x<XS-2.5][::4],HT),False) for s in (1,-1))
tsh=smooth([tab_pt(u,v,-1.4) for u,v in tabO]+[tab_pt(u,-v,-1.4) for u,v in tabO[::-1]])
defs=SH.format(p='zp')+light('zpL',ss=1.4,blur=.12,amb=.33,kd=1.12,el=55)+light('zpM',ss=4,blur=.5,amb=.34,kd=1.0,el=52,spec=(38,.45,16))+noise('zpN',3.6,1.6,1,4,0,.022)+f'''
<clipPath id="zpC"><path d="{tsil}"/></clipPath>
<filter id="zpB" x="-.05" y="-.2" width="1.1" height="1.4"><feGaussianBlur stdDeviation=".3"/></filter>
<filter id="zpR" x="-.05" y="-.2" width="1.1" height="1.4"><feGaussianBlur stdDeviation=".09"/></filter>
<filter id="zpH" x="-.3" y="-.5" width="1.6" height="2"><feGaussianBlur stdDeviation="1.3"/></filter>
<filter id="zpD" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation=".6"/></filter>
<linearGradient id="zpS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ecee"/><stop offset="1" stop-color="#d3d8dc"/></linearGradient>
<radialGradient id="zpRG" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><linearGradient id="zpG" x1="0" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eceef0"/><stop offset="1" stop-color="#cfd4d8"/></linearGradient>
<linearGradient id="zpG2" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dde1e4"/></linearGradient>
<linearGradient id="zpG3" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#f4f5f6"/><stop offset=".45" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe3e6"/></linearGradient>
<linearGradient id="zpW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef0f2"/><stop offset=".5" stop-color="#d7dbdf"/><stop offset="1" stop-color="#c2c8cd"/></linearGradient>'''
body=shadow('zp',foot)+f'''<path d="{tside}" fill="url(#zpS)"/>
<g clip-path="url(#zpC)"><g filter="url(#zpL)">
<path d="{tsil}" fill="#000" fill-opacity=".14"/>
<path d="{cord}" fill="#000" fill-opacity=".12" filter="url(#zpB)"/>
<path d="{ribs}" fill="none" stroke="#000" stroke-opacity=".028" stroke-width=".12"/>
<path d="{selv}" fill="none" stroke="#000" stroke-opacity=".07" stroke-width=".35" filter="url(#zpR)"/>
<path d="{bead} {cbead}" fill="#000" fill-opacity=".5" filter="url(#zpB)"/>
<path d="{ridge}" fill="none" stroke="#000" stroke-opacity=".26" stroke-width=".3" stroke-linecap="round" filter="url(#zpR)"/>
<rect width="160" height="120" filter="url(#zpN)"/></g></g>
<path d="{under}" fill="none" stroke="#aeb5bb" stroke-width=".45" opacity=".45" filter="url(#zpR)"/>
<path d="{smooth(Pp(SO,0))}" fill="#1c2026" opacity=".28" filter="url(#zpD)" transform="translate(1.2 1)"/>
<path d="{sfl}" fill="#d2d7db"/><path d="{swall}" fill="url(#zpW)"/>
<path d="{mouth}" fill="#9ea6ad" opacity=".6" filter="url(#zpR)"/><path d="{stop}" fill="url(#zpG)"/><path d="{stop}" fill="url(#zpRG)"/><path d="{stop}" fill="none" stroke="#fff" stroke-width=".35" opacity=".7" filter="url(#zpR)"/>
<path d="{hump}" fill="url(#zpG2)" filter="url(#zpR)"/><path d="{hl}" fill="#fff" opacity=".75" filter="url(#zpH)"/>
<path d="{lug}" fill="url(#zpG2)" stroke="#c3c9ce" stroke-width=".15"/>
<path d="{tsh}" fill="#1c2026" opacity=".2" filter="url(#zpD)"/>
<path d="{smooth(tabB)}" fill="#c4cacf"/>
<path d="{smooth(tabT)}" fill="url(#zpG3)" stroke="#d0d5d9" stroke-width=".12"/>
<path d="{pts(tabT[:25])}" fill="none" stroke="#fff" stroke-width=".4" opacity=".9" filter="url(#zpR)"/>
<path d="{smooth(slot)}" fill="#e3e6e9" stroke="#b9bfc5" stroke-width=".2"/><path d="{pts(slot[:3],False)}" fill="none" stroke="#9aa2a9" stroke-width=".35" opacity=".5" filter="url(#zpR)"/>'''
open('zip.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

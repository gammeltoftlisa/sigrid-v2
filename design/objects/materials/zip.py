from base import *
XA,XB,XS=-44,34,-6     # top end, bottom end, slider
TW=5.6                 # each tape's width
def gap(x): return 0 if x>=XS else ((XS-x)/(XS-XA))**.8*8
def cy(x,side): return side*(gap(x)/2)
# tapes as polygons in plane space; open part bends apart
def tape(side):
    xs=[XA+(XB-XA)*i/60 for i in range(61)]
    inner=[(x,cy(x,side)+side*.8) for x in xs]; outer=[(x,cy(x,side)+side*(.8+TW)) for x in xs]
    return inner+outer[::-1]
tA=tape(1); tB=tape(-1)
def plane(L): return pts(L)
# coil teeth: one per .62 along each side, alternating, interlocked where closed
teeth=[]
step=.95
x=XA+1.2; k=0
while x<XB-1.2:
    for side,off in ((1,0),(-1,step/2)):
        xx=x+off
        if xx>XB-1.2: continue
        c=cy(xx,side)
        if xx>=XS: y0,y1=side*1.4, -side*.8   # crosses the middle into the other side
        else: y0,y1=c+side*1.45, c-side*.65
        a,b=sorted((y0,y1))
        teeth.append(f'<rect x="{f(xx-.32)}" y="{f(a)}" width=".64" height="{f(b-a)}" rx=".32"/>')
    x+=step
# stitch line on each tape, near the coil
stitch=' '.join(pts([(xx,cy(xx,s)+s*2.2) for xx in [XA+1+(XB-XA-2)*i/40 for i in range(41)]],False) for s in (1,-1))
defs=SH.format(p='zp')+light('zpL',ss=1.2,blur=.12,amb=.32,kd=1.14,el=54)+f'''<pattern id="zpR" width="1" height=".42" patternUnits="userSpaceOnUse"><rect width="1" height=".21" fill="#000"/></pattern>
<filter id="zpB" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation=".14"/></filter>
<linearGradient id="zpS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfbfc"/><stop offset=".6" stop-color="#e4e7e9"/><stop offset="1" stop-color="#c9ced2"/></linearGradient>
<linearGradient id="zpT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe2e5"/></linearGradient>'''
# slider: a small 3D body sitting on the closed coil, pull tab lying towards the bottom end
def box(x0,x1,y0,y1,h0,h1):
    return [P(x0,y0,h1),P(x1,y0,h1),P(x1,y1,h1),P(x0,y1,h1)], [P(x0,y0,h0),P(x1,y0,h0),P(x1,y0,h1),P(x0,y0,h1)], [P(x1,y0,h0),P(x1,y1,h0),P(x1,y1,h1),P(x1,y0,h1)]
def slid(h,g=0):
    return [(XS-1.8-g,-3.4-g,h),(XS+6+g,-2.3-g,h),(XS+6.6+g,0,h),(XS+6+g,2.3+g,h),(XS-1.8-g,3.4+g,h),(XS-2.4-g,0,h)]
topP=[P(x,y,h) for x,y,h in slid(2.6)]; botP=[P(x,y,h) for x,y,h in slid(.4,.1)]
tab_t=[P(XS+3.4,-1.3,2.75),P(XS+13.5,-1.9,2.75),P(XS+15,0,2.75),P(XS+13.5,1.9,2.75),P(XS+3.4,1.3,2.75)]
hole=[P(XS+10.4,-.7,2.76),P(XS+13,-.9,2.76),P(XS+13.6,0,2.76),P(XS+13,.9,2.76),P(XS+10.4,.7,2.76)]
tab_e=[(a,b+.35) for a,b in tab_t]
stops=''.join(f'<path d="{pts([P(XA+.3,s*(gap(XA)/2+.2),.3),P(XA+1.4,s*(gap(XA)/2+.2),.3),P(XA+1.4,s*(gap(XA)/2+1.1),.6),P(XA+.3,s*(gap(XA)/2+1.1),.6)])}" fill="#e6e9eb" stroke="#bfc4c8" stroke-width=".18"/>' for s in (1,-1))
bstop=pts([P(XB-1.4,-1.2,.3),P(XB-.4,-1.2,.3),P(XB-.4,1.2,.6),P(XB-1.4,1.2,.6)])
foot=plane([P(x,y,0) for x,y in tA])+' '+plane([P(x,y,0) for x,y in tB])
body=shadow('zp',foot)+f'''<g clip-path="url(#zpTc2)"><g filter="url(#zpL)"><g transform="{M(.3)}">
<path d="{plane(tA)}" fill="#000" fill-opacity=".3"/><path d="{plane(tB)}" fill="#000" fill-opacity=".3"/>
<g clip-path="url(#zpTc)"><rect x="-60" y="-20" width="120" height="40" fill="url(#zpR)" opacity=".07"/></g>
<path d="{stitch}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".18" stroke-dasharray=".5 .3"/>
<g fill="#000" fill-opacity=".5" filter="url(#zpB)">{"".join(teeth)}</g>
</g></g></g>
{stops}<path d="{bstop}" fill="#e6e9eb" stroke="#bfc4c8" stroke-width=".18"/>
<path d="{smooth(botP+topP[::-1][:0]+[ (a,b) for a,b in botP])}" fill="#d3d7db"/><path d="{pts([botP[0],botP[1],botP[2],botP[3],topP[3],topP[2],topP[1],topP[0]])}" fill="#d9dde0"/><path d="{smooth(topP)}" fill="url(#zpS)" stroke="#c6cbcf" stroke-width=".15"/>
<path d="{pts(tab_e)}" fill="#cfd4d8"/><path d="{pts(tab_t)}" fill="url(#zpT)" stroke="#c3c8cc" stroke-width=".15"/><path d="{pts(hole)}" fill="#c7ccd0"/>'''
defs+=f'<clipPath id="zpTc2"><path d="{pts([P(x,y,.3) for x,y in tA])}"/><path d="{pts([P(x,y,.3) for x,y in tB])}"/></clipPath><clipPath id="zpTc"><path d="{plane(tA)}"/><path d="{plane(tB)}"/></clipPath>'
open('zip.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

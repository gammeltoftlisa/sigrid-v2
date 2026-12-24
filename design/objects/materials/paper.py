from base import *
X0,X1,Y0,Y1=-46,40,-24,26
def H(x,y):
    # folded once across and once along, opened out: soft tent along each crease
    return .45*max(0,1-abs(x+4)/9)+.3*max(0,1-abs(y-2)/7)+ .9*max(0,(x-28)/12)**2*max(0,(-y-10)/14)**2
def edge(n=40):
    L=[(X0+(X1-X0)*i/n,Y0) for i in range(n)]+[(X1,Y0+(Y1-Y0)*i/(n//2)) for i in range(n//2)]+[(X1-(X1-X0)*i/n,Y1) for i in range(n)]+[(X0,Y1-(Y1-Y0)*i/(n//2)) for i in range(n//2)]
    return L
sil=[P(x,y,H(x,y)) for x,y in edge()]
silD=pts(sil)
foot=pts([P(x,y,0) for x,y in edge()])
front=[P(X0+(X1-X0)*i/40,Y0,H(X0+(X1-X0)*i/40,Y0)) for i in range(41)]+[P(X1,Y0+(Y1-Y0)*i/20,H(X1,Y0+(Y1-Y0)*i/20)) for i in range(1,21)]
lip=pts(front+[(a,b+.22) for a,b in reversed(front)])
# printed pattern piece (in plane space, follows the sheet)
def L(pp,close=True): return pts([P(x,y,H(x,y)) for x,y in pp],close)
def dense(pp,k=8):
    out=[]
    for i in range(len(pp)):
        a=pp[i]; b=pp[(i+1)%len(pp)]
        for t in range(k): out.append((a[0]+(b[0]-a[0])*t/k,a[1]+(b[1]-a[1])*t/k))
    return out
piece=[(-34,-16),(18,-16),(24,-6),(24,16),(-34,16)]
seam=[(-32,-14.2),(16.8,-14.2),(22.2,-5.6),(22.2,14.2),(-32,14.2)]
cut=L(dense(piece)); sm=L(dense(seam))
grain=L([(-20,0),(6,0)],False)+' '+L([(4,1.2),(6,0),(4,-1.2)],False)+' '+L([(-18,1.2),(-20,0),(-18,-1.2)],False)
notch=L([(-6,16),(-6,13.6)],False)+' '+L([(24,4),(21.6,4)],False)
dot=P(-4,-3,H(-4,-3)); dotD=f'M{f(dot[0]-.5)} {f(dot[1])} a.5 .32 0 1 0 1 0 a.5 .32 0 1 0 -1 0'
sq=L(dense([(28,4),(36,4),(36,12),(28,12)],6)); sqx=L([(28,4),(36,12)],False)+' '+L([(36,4),(28,12)],False)
defs=SH.format(p='pp')+light('ppL',ss=2.2,blur=.2,amb=.32,kd=1.14,el=55)+noise("ppN",1.2,1.2,3,12,0,.012)+f'<clipPath id="ppC"><path d="{silD}"/></clipPath><filter id="ppB" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation=".5"/></filter>'
def crease(x0,y0,x1,y1,w): return f'<path d="M{x0} {y0} L{x1} {y1}" stroke="#000" stroke-opacity=".16" stroke-width="{w}" fill="none"/>'
body=shadow('pp',foot)+f'''<path d="{lip}" fill="#dfe2e5"/>
<g clip-path="url(#ppC)"><g filter="url(#ppL)"><g transform="{M()}">
<rect x="-60" y="-40" width="120" height="80" fill="#000" fill-opacity=".35"/>
<g filter="url(#ppB)">{crease(-4,-40,-4,40,1.6)}{crease(-60,2,60,2,1.4)}</g>
<path d="M28 -24 L40 -24 L40 -10 Z" fill="#000" fill-opacity=".1" filter="url(#ppB)"/>
<rect x="-60" y="-40" width="120" height="80" filter="url(#ppN)"/>
</g></g>
<g fill="none" stroke="#2a2e33" stroke-linecap="round" stroke-linejoin="round" opacity=".88"><path d="{cut}" stroke-width=".42"/><path d="{sm}" stroke-width=".28" stroke-dasharray="1.3 .9"/><path d="{grain}" stroke-width=".32"/><path d="{notch}" stroke-width=".42"/><path d="{sq}" stroke-width=".3"/><path d="{sqx}" stroke-width=".2"/></g><path d="{dotD}" fill="#2a2e33" opacity=".88"/></g>
<path d="{silD}" fill="none" stroke="#d9dcdf" stroke-width=".22"/>'''
open('paper.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

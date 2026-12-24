# Kantband: white double-fold bias binding, as it is sold and laid out in the photos: a flat roll lying on its side,
# the band wound on its edge so the top shows the fine rings of every wrap, and the outer end peeling off, turning
# over as it leaves the roll and lying flat on the table in a soft curve, cut straight with a few short threads.
# Double fold: the top edge of every wrap is the rounded centre fold; the open edge shows a narrow step.
from strip import *
random.seed(6)
TAU=2*math.pi
cx,cy=-24,12; r0=10; R=25; HH=12; t=.9; T=.9
LV=(-.395,.395,.83); VV=(.38,-1,.55)
def dot(a,b): return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
def sh(N,lo=.83,hi=.945):
    if dot(N,VV)<0: N=(-N[0],-N[1],-N[2])
    l=math.sqrt(dot(N,N)) or 1; d=dot(N,LV)/l
    return lo+(hi-lo)*min(1,max(0,(d+.45)/1.28))**1.3
def col(s):
    v=255*s; return '#%02x%02x%02x'%(round(min(255,v-4)),round(min(255,v-1.5)),round(min(255,v+1)))
def ring(r,h,a0=0,a1=TAU,k=140):
    return [P(cx+r*math.cos(a0+(a1-a0)*i/k),cy+r*math.sin(a0+(a1-a0)*i/k),h) for i in range(k+1)]
tA=math.atan(.38)          # where the side of the roll turns away from us
# outer wall, the half facing us, in thin slices shaded by which way they face
wall=''
for i in range(90):
    a=tA+math.pi+math.pi*i/90; b=tA+math.pi+math.pi*(i+1)/90; m=(a+b)/2
    q=[P(cx+R*math.cos(a),cy+R*math.sin(a),0),P(cx+R*math.cos(b),cy+R*math.sin(b),0),P(cx+R*math.cos(b),cy+R*math.sin(b),HH),P(cx+R*math.cos(a),cy+R*math.sin(a),HH)]
    c=col(sh((math.cos(m),math.sin(m),0))); wall+=f'<path d="{pts(q)}" fill="{c}" stroke="{c}" stroke-width=".12"/>'
wallSil=pts(ring(R,0,tA+math.pi,tA+TAU,90)+ring(R,HH,tA+math.pi,tA+TAU,90)[::-1])
# the step of the open edge runs round the outer wrap just above the table
stepW=smooth(ring(R,1.25,tA+math.pi+.03,tA+TAU-.03,60)[::2],False)
# the hole: the far half of the inner wall, and the table at its foot
inner=''
for i in range(60):
    a=tA+math.pi*i/60; b=tA+math.pi*(i+1)/60; m=(a+b)/2
    q=[P(cx+r0*math.cos(a),cy+r0*math.sin(a),0),P(cx+r0*math.cos(b),cy+r0*math.sin(b),0),P(cx+r0*math.cos(b),cy+r0*math.sin(b),HH),P(cx+r0*math.cos(a),cy+r0*math.sin(a),HH)]
    c=col(sh((-math.cos(m),-math.sin(m),0))*.97); inner+=f'<path d="{pts(q)}" fill="{c}" stroke="{c}" stroke-width=".12"/>'
holeTop=pts(ring(r0,HH)); holeFloor=pts(ring(r0*.92,0))
top=pts(ring(R,HH))+' '+holeTop
# every wrap is a rounded ridge: one spiral from the outer end inwards, where the tail leaves
ts=math.radians(-28); NW=(R-r0)/t
WJ=[random.uniform(-.14,.14) for _ in range(40)]   # no wrap lies quite as even as the next
rid=[]; k=int(NW*90)
for i in range(k+1):
    tb=TAU*NW*i/k; w_=int(tb/TAU); r=R-t*.5-t*tb/TAU+.08*math.sin(tb*.41+1)+WJ[w_%len(WJ)]*math.sin(tb*.5+w_)
    if r<r0+.3: break
    rid.append(P(cx+r*math.cos(ts+tb),cy+r*math.sin(ts+tb),HH))
ridge=pts(rid,False)
# a few wraps sit a hair higher or lower than the next, as on a real roll
steps=''
for j in range(7):
    r=random.uniform(r0+2,R-1.5); a0=random.uniform(0,TAU); steps+=smooth(ring(r,HH,a0,a0+random.uniform(2.2,TAU),40)[::2],False)+' '
# the outer wrap is wound a little looser where the band leaves: a soft gap between it and the wrap inside
loose=smooth(ring(R-t*.95,HH,ts-1.1,ts-.05,30),False)
rimF=smooth(ring(R-.15,HH,tA+math.pi+.02,tA+TAU-.02,60)[::2],False)
rimH=smooth(ring(r0+.15,HH,tA,tA+math.pi,40)[::2],False)
# the tail: the band leaves the roll standing on its edge and turns over onto the table
S=(cx+R*math.cos(ts),cy+R*math.sin(ts)); d0=(math.sin(ts),-math.cos(ts))
C=curve([S,(S[0]+5*d0[0],S[1]+5*d0[1]),(-4,-13),(2,-21),(14,-26),(30,-27),(46,-23),(60,-16)],230)
N=normals(C); n=len(C)
sl=[0]
for i in range(1,n): sl.append(sl[-1]+math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]))
def phi(i):
    u=min(1,max(0,(sl[i]-1)/42)); return math.pi/2*u*u*(3-2*u)
def X(i,u,dh=0):
    # the point u across the band (0 the edge on the table, 1 the fold edge that stood on top)
    # turning round the band's middle: standing on the roll's edge at first, flat on the table at the end
    c=C[i]; nn=N[i]; p=phi(i); hw=HH/2; v=2*u-1
    return P(c[0]+nn[0]*hw*math.sin(p)*v,c[1]+nn[1]*hw*math.sin(p)*v,hw*math.cos(p)*(1+v)+T*math.sin(p)+dh)
quads=[]
for i in range(n-1):
    a=C[i]; b=C[i+1]; p=(phi(i)+phi(i+1))/2; nn=N[i]
    tg=(b[0]-a[0],b[1]-a[1],0); ac=(nn[0]*math.sin(p),nn[1]*math.sin(p),math.cos(p))
    Nm=(tg[1]*ac[2]-tg[2]*ac[1],tg[2]*ac[0]-tg[0]*ac[2],tg[0]*ac[1]-tg[1]*ac[0])
    q=[X(i,0),X(i+1,0),X(i+1,1),X(i,1)]
    mid=((a[0]+b[0])/2+nn[0]*HH*math.sin(p)*.5,(a[1]+b[1])/2+nn[1]*HH*math.sin(p)*.5,HH*math.cos(p)*.5)
    quads.append((dot(mid,VV),q,col(sh(Nm,.79,.95))))
    if p>1.1:
        for u in (0,1):
            e=[X(i,u),X(i+1,u),X(i+1,u,-T),X(i,u,-T)]
            quads.append((dot(mid,VV)-.5,e,col(.82)))
quads.sort(key=lambda z:z[0])
tail=''.join(f'<path d="{pts(q)}" fill="{c}" stroke="{c}" stroke-width=".1"/>' for _,q,c in quads)
tailSil=' '.join(pts(q) for _,q,_ in quads)
endF=pts([X(n-1,0),X(n-1,1),X(n-1,1,-T),X(n-1,0,-T)])
stepT=smooth([X(i,.12) for i in range(0,n,3)],False); stepT2=smooth([X(i,.15) for i in range(0,n,3)],False)
foldT=smooth([X(i,.985) for i in range(0,n,3)],False)
foldS=smooth([X(i,.95) for i in range(0,n,3)],False)
# the cut end shows how it is folded: the outer layer wraps round the centre fold, the two edges are folded in
# under it and meet near the middle, the lower half a touch narrower (the step of the open edge)
def EP(u,h): return X(n-1,u,-T*h)
layers=''
for a,b in ((EP(.02,.5),EP(.99,.5)),(EP(.06,.25),EP(.47,.25)),(EP(.1,.75),EP(.53,.75)),(EP(.47,.25),EP(.5,.38)),(EP(.53,.75),EP(.5,.62))):
    layers+=f'M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}'
fr=''
c=C[-1]; nn=N[-1]; tg=(-nn[1],nn[0])
for j in range(12):
    u=random.uniform(.04,.96); l=random.uniform(.3,1)
    A0=X(n-1,u,-.2); B0=(A0[0]+(tg[0]*1.25+tg[1]*.475)*l*-1+random.uniform(-.3,.3),A0[1]-(tg[1]*.6875)*l*-1+random.uniform(-.2,.2))
    fr+=f'M{f(A0[0])} {f(A0[1])} L{f(B0[0])} {f(B0[1])}'
foot=pts(ring(R,0))+' '+' '.join(pts([X(i,0,-T),X(i+6,0,-T),X(i+6,1,-T),X(i,1,-T)]) for i in range(0,n-6,6))
defs=SH.format(p='kb')+light('kbL',ss=1.4,blur=.14,amb=.36,kd=1.1,el=56)+noise('kbN',2.4,2.4,1,9,0,.035)+f'''<clipPath id="kbTC" clip-rule="evenodd"><path d="{top}" clip-rule="evenodd"/></clipPath><clipPath id="kbHC"><path d="{holeTop}"/></clipPath><clipPath id="kbWC"><path d="{wallSil}"/></clipPath><clipPath id="kbQC"><path d="{tailSil}"/></clipPath>
<filter id="kbE" x="-.1" y="-.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation=".5"/></filter>
<filter id="kbF" x="-.05" y="-.1" width="1.1" height="1.2"><feGaussianBlur stdDeviation=".14"/></filter>
<filter id="kbH" x="-.3" y="-.3" width="1.6" height="1.6"><feGaussianBlur stdDeviation="1.6"/></filter>
<pattern id="kbBW" width=".5" height=".5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".5" height=".17" fill="#1c2026" fill-opacity=".075"/><rect y=".25" width=".5" height=".06" fill="#fff" fill-opacity=".7"/></pattern><pattern id="kbBX" width=".5" height=".5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width=".17" height=".5" fill="#1c2026" fill-opacity=".045"/></pattern>
<linearGradient id="kbAO" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1c2026" stop-opacity=".06"/><stop offset=".3" stop-color="#1c2026" stop-opacity="0"/></linearGradient>'''
body=shadow('kb',foot)+f'''<g>{wall}</g><g clip-path="url(#kbWC)"><path d="{wallSil}" fill="url(#kbAO)"/><path d="{stepW}" fill="none" stroke="#1c2026" stroke-opacity=".3" stroke-width=".22" filter="url(#kbF)"/><path d="{stepW}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width=".14" transform="translate(0 -.25)"/><path d="{wallSil}" fill="url(#kbBW)"/><path d="{wallSil}" fill="url(#kbBX)"/><rect width="160" height="120" filter="url(#kbN)"/></g>
<g clip-path="url(#kbHC)"><path d="{holeTop}" fill="{col(.84)}"/><path d="{holeFloor}" fill="{col(.9)}" transform="translate(1.4 .6)"/>{inner}<path d="{holeFloor}" fill="#1c2026" opacity=".12" filter="url(#kbH)" transform="translate(-1.4 1)"/></g>
<g clip-path="url(#kbTC)"><g filter="url(#kbL)"><path d="{top}" fill="#000" fill-opacity=".14" fill-rule="evenodd"/>
<path d="{ridge}" fill="none" stroke="#000" stroke-opacity=".09" stroke-width="{t*.62:.2f}" filter="url(#kbF)"/>
<path d="{steps}" fill="none" stroke="#000" stroke-opacity=".1" stroke-width=".5" filter="url(#kbE)"/>
<path d="{loose}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".45" filter="url(#kbF)"/></g>
<path d="{ridge}" fill="none" stroke="#1c2026" stroke-opacity=".13" stroke-width=".16" transform="translate(.1 .22)"/><path d="{ridge}" fill="none" stroke="#fff" stroke-width=".22"/>
<path d="{top}" fill="url(#kbBW)" fill-rule="evenodd" opacity=".5"/></g>
<path d="{rimF}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width=".3"/><path d="{rimH}" fill="none" stroke="#1c2026" stroke-opacity=".12" stroke-width=".3" filter="url(#kbF)"/>
<g>{tail}</g><g clip-path="url(#kbQC)"><path d="{stepT}" fill="none" stroke="#1c2026" stroke-opacity=".28" stroke-width=".22" filter="url(#kbF)"/><path d="{stepT2}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width=".16"/><path d="{foldS}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".5" filter="url(#kbF)"/><path d="{foldT}" fill="none" stroke="#1c2026" stroke-opacity=".2" stroke-width=".22" filter="url(#kbF)"/><path d="{tailSil}" fill="url(#kbBW)"/><path d="{tailSil}" fill="url(#kbBX)"/><rect width="160" height="120" filter="url(#kbN)"/></g>
<path d="{endF}" fill="{col(.86)}"/><path d="{layers}" fill="none" stroke="#1c2026" stroke-opacity=".5" stroke-width=".14" stroke-linecap="round"/><path d="{fr}" fill="none" stroke="#d3d7db" stroke-width=".12" stroke-linecap="round"/>'''
open('bias.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><defs>{defs}</defs><rect width="160" height="120" fill="#fff"/>{body}</svg>')

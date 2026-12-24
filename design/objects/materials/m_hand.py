# Handstygn: an even running stitch sewn by hand: stitches a little longer than the gaps, the thread fuller and softer
# than a machine's and lying slightly raised, a small knot at the start and a short tail left at the end.
from cloth import *
p='mh'; random.seed(21)
Y=-2; xs=-31; SL=4.0; GAP=2.2
defs,under,lit,over=cloth(p,seed=5)
def lens(a,b,m,w):
    return f'M{f(a[0])} {f(a[1])} Q{f(m[0])} {f(m[1]-w)} {f(b[0])} {f(b[1])} Q{f(m[0])} {f(m[1]+w*.7)} {f(a[0])} {f(a[1])}Z'
st='';sh='';tw='';holes=[]
x=xs
while x+SL<=27:
    yo=random.uniform(-.08,.08)
    a=Q(x,Y+yo,.03); b=Q(x+SL,Y+yo,.03); m=Q(x+SL/2,Y+yo,.22)
    st+=lens(a,b,m,.72); sh+=lens((a[0]+.2,a[1]+.4),(b[0]+.2,b[1]+.4),(m[0]+.2,m[1]+.45),.72)
    for t in (.2,.36,.52,.68,.84):
        c=(a[0]+(b[0]-a[0])*t,(a[1]+(b[1]-a[1])*t)-.16*math.sin(math.pi*t))
        tw+=f'M{f(c[0]-.16)} {f(c[1]+.2)} L{f(c[0]+.16)} {f(c[1]-.2)}'
    holes+=[a,b]; x+=SL+GAP
xe=x-GAP
end=Q(xe,Y); L=[end]; tx,ty=xe,Y
for dx,dy in [(1.1,-.4),(1.5,-.9),(1.6,-.6),(1.4,.1)]:
    tx+=dx; ty+=dy; L.append(Q(tx,ty,.08))
tail=smooth(L,False)
kn=Q(xs-.55,Y,.25)
defs+=f'<filter id="{p}H" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation=".18"/></filter><filter id="{p}Hs" x="-.1" y="-.5" width="1.2" height="2"><feGaussianBlur stdDeviation=".28"/></filter><radialGradient id="{p}K" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="#7c848c"/><stop offset=".55" stop-color="#33383e"/><stop offset="1" stop-color="#22262b"/></radialGradient>'
dimp=''.join(f'<circle cx="{f(a)}" cy="{f(b)}" r=".38"/>' for a,b in holes)
body=under+lit()+f'''<g fill="#1c2026" opacity=".24" filter="url(#{p}H)">{dimp}</g>
<path d="{sh}" fill="#1c2026" opacity=".14" filter="url(#{p}Hs)"/>
<path d="{tail}" fill="none" stroke="#1c2026" stroke-opacity=".12" stroke-width=".7" filter="url(#{p}H)" transform="translate(.25 .4)"/>
<path d="{tail}" fill="none" stroke="#33383e" stroke-width=".55" stroke-linecap="round"/>
<path d="{st}" fill="#33383e"/><path d="{tw}" fill="none" stroke="#8d959c" stroke-width=".14" stroke-linecap="round" opacity=".7"/>
<ellipse cx="{f(kn[0])}" cy="{f(kn[1])}" rx=".72" ry=".55" fill="url(#{p}K)"/>'''+over
svg('m_hand',defs,body)

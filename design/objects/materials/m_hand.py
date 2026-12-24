# Handstygn: running stitch by hand, longer and looser stitches with even gaps, a knot at the start, the thread left lying loose at the end
from cloth import *
p='mh'; random.seed(21)
Y=-2; xs=-32; SL=4.2; GAP=2.6
defs,under,lit,over=cloth(p,seed=5)
st=[];hl=[];holes=[]
x=xs; i=0
while x+SL<=28:
    yo=random.uniform(-.25,.25); yo2=random.uniform(-.25,.25)
    a=Q(x,Y+yo,.04); b=Q(x+SL,Y+yo2,.04); m=Q(x+SL/2,Y+(yo+yo2)/2,.38)  # the thread lies a little loose, arched
    st.append(f'M{f(a[0])} {f(a[1])} Q{f(m[0])} {f(m[1])} {f(b[0])} {f(b[1])}')
    hl.append(f'M{f(a[0]+.5)} {f(a[1]-.2)} Q{f(m[0])} {f(m[1]-.22)} {f(b[0]-.5)} {f(b[1]-.2)}')
    holes+= [a,b]
    x+=SL+GAP; i+=1
xe=x-GAP
# the thread comes up after the last stitch and lies loose on the cloth, off toward the right edge
end=Q(xe,Y); L=[end]; tx,ty=xe,Y
for k,(dx,dy) in enumerate([(1.3,.9),(2.2,-.4),(1.6,-2.2),(.2,-2.6),(.9,-2.4),(2.2,-1.6),(2.4,-.6)]):
    tx+=dx; ty+=dy; L.append(Q(tx,ty,.12))
loose=smooth(L,False)
holes.append(end)
# knot at the start: a small round lump of thread
kn=Q(xs-.6,Y+.1,.3)
defs+=f'<filter id="{p}H" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation=".22"/></filter><radialGradient id="{p}K" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#6d747b"/><stop offset=".6" stop-color="#2a2e33"/><stop offset="1" stop-color="#1c2026"/></radialGradient>'
dimp=''.join(f'<circle cx="{f(a)}" cy="{f(b)}" r=".55"/>' for a,b in holes)
sh=''.join(st)
body=under+lit()+f'''<g fill="#1c2026" opacity=".3" filter="url(#{p}H)">{dimp}</g>
<path d="{sh}" fill="none" stroke="#1c2026" stroke-opacity=".16" stroke-width=".9" filter="url(#{p}H)" transform="translate(.35 .55)"/>
<path d="{loose}" fill="none" stroke="#1c2026" stroke-opacity=".14" stroke-width=".8" filter="url(#{p}H)" transform="translate(.3 .5)"/>
<g fill="none" stroke-linecap="round"><path d="{loose}" stroke="#2a2e33" stroke-width=".55"/><path d="{sh}" stroke="#2a2e33" stroke-width=".78"/><path d="{"".join(hl)}" stroke="#808890" stroke-width=".18"/></g>
<ellipse cx="{f(kn[0])}" cy="{f(kn[1])}" rx=".85" ry=".62" fill="url(#{p}K)"/>'''+over
svg('m_hand',defs,body)

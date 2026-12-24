# Maskinstygn: an even row of short tight lockstitches, slightly sunk where the thread goes through, with the start backstitched and two thread tails
from cloth import *
p='ms'; random.seed(11)
Y=-4; xs=-34; xe=30; SL=3
# the seam pulls the cloth a little: two soft rises either side
rid=f'<g filter="url(#{p}B)" stroke="#000" fill="none"><path d="M-60 {Y+1.6} L60 {Y+1.6}" stroke-opacity=".12" stroke-width="2.4"/><path d="M-60 {Y-1.6} L60 {Y-1.6}" stroke-opacity=".12" stroke-width="2.4"/></g>'
defs,under,lit,over=cloth(p,ridges=rid)
st=[];hl=[];holes=[]
x=xs
k=0
while x+SL<=xe:
    a=Q(x+.36,Y,.05); b=Q(x+SL-.36,Y,.05)
    st.append(f'M{f(a[0])} {f(a[1])} L{f(b[0])} {f(b[1])}')
    hl.append(f'M{f(a[0]+.25)} {f(a[1]-.12)} L{f(b[0]-.25)} {f(b[1]-.12)}')
    h=Q(x,Y); holes.append((h[0],h[1]))
    x+=SL; k+=1
h=Q(x,Y); holes.append((h[0],h[1]))
# backstitch: the first three stitches sewn twice, slightly off
for i in range(3):
    a=Q(xs+i*SL+.3,Y+.12,.08); b=Q(xs+(i+1)*SL-.3,Y+.12,.08)
    st.append(f'M{f(a[0])} {f(a[1])} L{f(b[0])} {f(b[1])}')
# tails: top thread and bobbin thread left at both ends, lying loose on the cloth
def tail(x0,dirn,seed):
    random.seed(seed); L=[Q(x0,Y)]; x=x0; y=Y
    for i in range(6):
        x+=dirn*random.uniform(1.6,2.4); y+=random.uniform(-1.4,1.2)+(.5 if i<2 else 0)
        L.append(Q(x,y,.08))
    return smooth(L,False)
tails=[tail(xs,-1,2),tail(xs,-1,5),tail(x,1,7),tail(x,1,9)]
defs+=f'<filter id="{p}H" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation=".18"/></filter>'
dimp=''.join(f'<circle cx="{f(a)}" cy="{f(b)}" r=".42"/>' for a,b in holes)
body=under+lit()+f'''<g fill="#1c2026" opacity=".28" filter="url(#{p}H)">{dimp}</g>
<g fill="none" stroke-linecap="round"><path d="{" ".join(tails)}" stroke="#2a2e33" stroke-width=".34" opacity=".9"/><path d="{"".join(st)}" stroke="#2a2e33" stroke-width=".7"/><path d="{"".join(hl)}" stroke="#7c848c" stroke-width=".16"/></g>'''+over
svg('m_stitch',defs,body)

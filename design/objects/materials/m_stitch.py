# Maskinstygn: an even row of fine, tight lockstitches as a machine sews them: every stitch the same length, the thread
# twisted (a faint ply highlight), slightly sunk into the weave at each needle hole, two neatly trimmed tails at the end.
from cloth import *
p='ms'; random.seed(11)
Y=-4; xs=-32; xe=30; SL=2.8
rid=f'<g filter="url(#{p}B)" stroke="#000" fill="none"><path d="M-60 {Y+1.4} L60 {Y+1.4}" stroke-opacity=".08" stroke-width="2"/><path d="M-60 {Y-1.4} L60 {Y-1.4}" stroke-opacity=".08" stroke-width="2"/></g>'
defs,under,lit,over=cloth(p,ridges=rid)
def lens(a,b,w):
    # a stitch: a thin lens of thread, full in the middle, tapering into the needle holes
    mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2
    return f'M{f(a[0])} {f(a[1])} Q{f(mx)} {f(my-w)} {f(b[0])} {f(b[1])} Q{f(mx)} {f(my+w)} {f(a[0])} {f(a[1])}Z'
st='';tw='';sh='';holes=[]
x=xs
while x+SL<=xe+.01:
    a=Q(x+.18,Y,.04); b=Q(x+SL-.18,Y,.04)
    st+=lens(a,b,.4)
    sh+=lens((a[0]+.15,a[1]+.3),(b[0]+.15,b[1]+.3),.42)
    for t in (.35,.65):
        c=(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
        tw+=f'M{f(c[0]-.12)} {f(c[1]+.13)} L{f(c[0]+.12)} {f(c[1]-.13)}'
    holes.append(Q(x,Y)); x+=SL
holes.append(Q(x,Y))
def tail(x0,dy,seed):
    random.seed(seed); L=[Q(x0,Y)]; xx=x0; y=Y
    for i in range(4):
        xx+=random.uniform(1.4,1.8); y+=dy*(i+1)*.18+random.uniform(-.15,.15)
        L.append(Q(xx,y,.06))
    return smooth(L,False)
tails=tail(x,-1,7)+' '+tail(x,.6,9)
defs+=f'<filter id="{p}H" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation=".14"/></filter><filter id="{p}Hs" x="-.1" y="-.5" width="1.2" height="2"><feGaussianBlur stdDeviation=".2"/></filter>'
dimp=''.join(f'<circle cx="{f(a)}" cy="{f(b)}" r=".3"/>' for a,b in holes)
body=under+lit()+f'''<g fill="#1c2026" opacity=".22" filter="url(#{p}H)">{dimp}</g>
<path d="{sh}" fill="#1c2026" opacity=".16" filter="url(#{p}Hs)"/>
<path d="{tails}" fill="none" stroke="#33383e" stroke-width=".3" stroke-linecap="round"/>
<path d="{st}" fill="#33383e"/><path d="{tw}" fill="none" stroke="#7d858d" stroke-width=".11" stroke-linecap="round" opacity=".55"/>'''+over
svg('m_stitch',defs,body)

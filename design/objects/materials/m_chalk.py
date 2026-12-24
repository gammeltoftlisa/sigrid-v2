# Kritlinje: a grainy, broken line of tailor's chalk drawn along a ruler, a cross at each end where the measurement ends, a little dust
from cloth import *
p='mc'; random.seed(31)
Y=0; xa=-30; xb=26
defs,under,lit,over=cloth(p,seed=7)
def seg(x0,x1,y0,y1,n=24): return pts([Q(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,.03) for i in range(n+1)],False)
line=seg(xa-1.2,xb+1.2,Y,Y)
line2=seg(xa-.6,xb+.4,Y+.18,Y+.12)
c=lambda x,y,d=2.1: seg(x-d,x+d,y-d*1.1,y+d*1.1,4)+' '+seg(x-d,x+d,y+d*1.1,y-d*1.1,4)
cross=c(xa,Y)+' '+c(xb,Y)
A=Q(xa,Y); B=Q(xb,Y)
dust=''
for _ in range(70):
    t=random.uniform(-.05,1.05); x=xa+(xb-xa)*t+random.uniform(-.6,.6); y=Y+random.gauss(0,.9)
    q=Q(x,y,.03); dust+=f'<circle cx="{f(q[0])}" cy="{f(q[1])}" r="{random.uniform(.05,.16):.2f}" opacity="{random.uniform(.25,.7):.2f}"/>'
defs+=f'''<filter id="{p}F" x="-.05" y="-1" width="1.1" height="3" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="1.9 2.6" numOctaves="2" seed="4" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  7 0 0 0 -2.6" result="m"/>
<feComposite in="d" in2="m" operator="in"/></filter><filter id="{p}X" x="-.3" y="-.3" width="1.6" height="1.6"><feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale=".55" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  7 0 0 0 -2.4" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
<linearGradient id="{p}G" gradientUnits="userSpaceOnUse" x1="{f(A[0]-2)}" y1="0" x2="{f(B[0]+2)}" y2="0"><stop offset="0" stop-color="#5d646b"/><stop offset=".08" stop-color="#5d646b"/><stop offset=".55" stop-color="#6b7279"/><stop offset=".93" stop-color="#7d848b"/><stop offset="1" stop-color="#9aa0a6"/></linearGradient>'''
body=under+lit()+f'''<g filter="url(#{p}F)" fill="none" stroke-linecap="round" opacity=".9">
<path d="{line}" stroke="url(#{p}G)" stroke-width="1.05"/><path d="{line2}" stroke="url(#{p}G)" stroke-width=".7" opacity=".7"/>
</g><g filter="url(#mcX)" fill="none" stroke-linecap="round" opacity=".9"><path d="{cross}" stroke="#5d646b" stroke-width=".8"/></g>
<g fill="#6b7279">{dust}</g>'''+over
svg('m_chalk',defs,body)

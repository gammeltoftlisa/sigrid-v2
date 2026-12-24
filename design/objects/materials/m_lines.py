# Mönsterlinjer: the same skirt piece as on the pattern paper, now marked on the cloth with a fine fabric marker:
# cut line, the seam dashed inside it, grain line with arrows, notches and the dot. The ink sits in the weave, faintly broken.
from cloth import *
p='ml'; random.seed(51)
defs,under,lit,over=cloth(p,seed=13)
def L(pp,close=True): return pts([Q(x,y,.03) for x,y in pp],close)
def dense(pp,k=10,close=True):
    out=[]; n=len(pp) if close else len(pp)-1
    for i in range(n):
        a=pp[i]; b=pp[(i+1)%len(pp)]
        for t in range(k): out.append((a[0]+(b[0]-a[0])*t/k,a[1]+(b[1]-a[1])*t/k))
    return out
piece=[(-34,-16),(18,-16),(24,-6),(24,16),(-34,16)]
seam=[(-32,-14.2),(16.8,-14.2),(22.2,-5.6),(22.2,14.2),(-32,14.2)]
cut=L(dense(piece)); sm=L(dense(seam))
grain=L([(-20,0),(6,0)],False)+' '+L([(4,1.2),(6,0),(4,-1.2)],False)+' '+L([(-18,1.2),(-20,0),(-18,-1.2)],False)
notch=L([(-6,16),(-6,13.6)],False)+' '+L([(24,4),(21.6,4)],False)
d=Q(-4,-3,.03); dotD=f'M{f(d[0]-.5)} {f(d[1])} a.5 .32 0 1 0 1 0 a.5 .32 0 1 0 -1 0'
defs+=f'''<filter id="{p}F" x="-.05" y="-.1" width="1.1" height="1.2" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="2.4 3" numOctaves="2" seed="6" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale=".4" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feGaussianBlur in="d" stdDeviation=".06" result="b"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 -.9" result="m"/>
<feComposite in="b" in2="m" operator="in"/></filter>'''
body=under+lit()+f'''<g filter="url(#{p}F)" opacity=".85"><g fill="none" stroke="#2f343a" stroke-linecap="round" stroke-linejoin="round">
<path d="{cut}" stroke-width=".42"/><path d="{sm}" stroke-width=".3" stroke-dasharray="1.3 .9"/><path d="{grain}" stroke-width=".32"/><path d="{notch}" stroke-width=".42"/></g>
<path d="{dotD}" fill="#2f343a"/></g>'''+over
svg('m_lines',defs,body)

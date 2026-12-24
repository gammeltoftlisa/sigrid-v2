import math, random
def P(x,y,h=0): return (80+1.25*x+0.475*y, 64-0.6875*y-1.25*h)
def M(h=0): return f'matrix(1.25 0 0.475 -0.6875 80 {64-1.25*h:.3f})'
def f(v): return f'{v:.2f}'.rstrip('0').rstrip('.')
def pts(L, close=True):
    s='M'+' L'.join(f'{f(a)} {f(b)}' for a,b in L)
    return s+(' Z' if close else '')
def smooth(L, close=True):
    # Catmull-Rom to cubic
    n=len(L); out=f'M{f(L[0][0])} {f(L[0][1])}'
    rng = range(n) if close else range(n-1)
    for i in rng:
        p0=L[(i-1)%n] if close or i>0 else L[0]; p1=L[i]; p2=L[(i+1)%n]; p3=L[(i+2)%n] if close or i+2<n else L[-1]
        c1=(p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6); c2=(p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6)
        out+=f' C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}'
    return out+(' Z' if close else '')
# lighting filter in screen space: heights come from the alpha of what is drawn
def light(id, ss=3, blur=.35, amb=.24, kd=1.0, el=52, spec=None, region='x="-.1" y="-.1" width="1.2" height="1.2"'):
    s=f'<filter id="{id}" {region} color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="{blur}" result="h"/><feDiffuseLighting in="h" surfaceScale="{ss}" diffuseConstant="{kd}" lighting-color="#fff" result="d"><feDistantLight azimuth="225" elevation="{el}"/></feDiffuseLighting>'
    if spec:
        se,sc,sx=spec
        s+=f'<feSpecularLighting in="h" surfaceScale="{ss}" specularConstant="{sc}" specularExponent="{sx}" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="{se}"/></feSpecularLighting><feComposite in="d" in2="d" operator="arithmetic" k1="0" k2="{1-amb}" k3="0" k4="{amb}" result="b"/><feComposite in="s" in2="b" operator="arithmetic" k2="1" k3="1"/>'
    else:
        s+=f'<feComposite in="d" in2="d" operator="arithmetic" k2="{1-amb}" k4="{amb}"/>'
    return s+'</filter>'
def noise(id, fx, fy, oct, seed, lo, hi, typ='fractalNoise'):
    # turbulence turned into alpha between lo and hi
    a=(hi-lo)*2.2; b=lo-(hi-lo)*.6
    return f'<filter id="{id}" x="0" y="0" width="1" height="1"><feTurbulence type="{typ}" baseFrequency="{fx} {fy}" numOctaves="{oct}" seed="{seed}"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  {a:.3f} 0 0 0 {b:.3f}"/></filter>'
SH='<filter id="{p}S1" x="-.3" y="-.5" width="1.6" height="2"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="{p}S2" x="-.2" y="-.5" width="1.4" height="2"><feGaussianBlur stdDeviation=".6"/></filter>'
def shadow(p, d): return f'<path d="{d}" fill="#1c2026" opacity=".1" filter="url(#{p}S1)" transform="translate(1.6 1.8)"/><path d="{d}" fill="#1c2026" opacity=".22" filter="url(#{p}S2)" transform="translate(.3 .5)"/>'

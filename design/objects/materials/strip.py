from base import *
def curve(pts_, n=80):
    # sample a Catmull-Rom curve through control points in plane space
    out=[]
    m=len(pts_)
    for i in range(m-1):
        p0=pts_[max(i-1,0)];p1=pts_[i];p2=pts_[i+1];p3=pts_[min(i+2,m-1)]
        for k in range(n//(m-1)):
            t=k/(n//(m-1))
            t2=t*t;t3=t2*t
            out.append(tuple(.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
    out.append(pts_[-1]); return out
def normals(C):
    N=[]
    for i in range(len(C)):
        a=C[max(i-1,0)]; b=C[min(i+1,len(C)-1)]
        dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy) or 1
        N.append((-dy/l,dx/l))
    return N
def off(C,N,d):
    if callable(d): return [(c[0]+n[0]*d(i),c[1]+n[1]*d(i)) for i,(c,n) in enumerate(zip(C,N))]
    return [(c[0]+n[0]*d,c[1]+n[1]*d) for c,n in zip(C,N)]

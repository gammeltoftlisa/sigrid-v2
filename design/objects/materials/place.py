# place.py dir: put the rendered swatches (dir/kind.webp) into their tiles in canvas/Skiss.dc.html, each on its shadow, ready for the hover
import base64,re,sys
D=sys.argv[1]; p='../canvas/Skiss.dc.html'; s=open(p,encoding='utf-8').read()
K={'cotton':('ct','Vit bomull','En utplattad bit vit bomull','Bomull','Tunn, matt bomull i tuskaft, där varje tråd går över och under nästa. Den lägger sig i mjuka veck, och den klippta kanten fransar sig med korta trådar.'),
'lining':('li','Vitt foder','En utplattad bit vitt foder','Foder','Tunt, slätt foder med tät väv. Ljuset glänser i långa band längs vecken, och kanten fransar sig lätt med långa, fina trådar.'),
'wadding':('wa','Ett tunt stycke vit vadd','En utplattad bit vit vadd','Vadd','Mjuk, luftig vadd av lösa fibrer. Den är tjock med rundade kanter, och små fibrer sticker ut runt om.'),
'leather':('le','Ett tillskuret stycke vitt läder','En utplattad bit vitt läder','Läder','Mjukt läder med små, rundade narvkorn och en dov lyster. Kanten är rakt skuren och fransar sig inte, så man ser hur tjockt det är.'),
'interfacing':('in','Vitt mellanlägg','En utplattad bit vitt mellanlägg','Mellanlägg','Tunt, ovävt mellanlägg av hoppressade fibrer som ligger åt alla håll. Det är platt och lite styvt, och kanten fransar sig inte.')}
P=lambda x,y,h=0:(80+1.25*x+.32*y,61-y-.75*h)
quad=lambda d:'M'+' L'.join('%.2f %.2f'%P(x*(46-d),y*(35-d)) for x,y in ((-1,-1),(1,-1),(1,1),(-1,1)))+' Z'
for k,(i,old,new,title,text) in K.items():
    m=re.search(r'aria-label="(%s[^"]*|%s)"'%(re.escape(old),re.escape(new)),s); a=m.start(); s=s[:a]+f'aria-label="{new}"'+s[m.end():]
    b=s.index('>',a)+1; e=s.index('</svg>',b); u=base64.b64encode(open(f'{D}/{k}.webp','rb').read()).decode()
    svg=f'''
<defs><filter id="{i}S1" x="-.3" y="-.5" width="1.6" height="2"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="{i}S2" x="-.2" y="-.5" width="1.4" height="2"><feGaussianBlur stdDeviation=".6"/></filter><clipPath id="{i}C"><path d="{quad(.6)}"/></clipPath>
<filter id="{i}L" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="h"/><feDiffuseLighting in="h" surfaceScale="4" diffuseConstant="1" lighting-color="#fff"><feDistantLight azimuth="225" elevation="52"/></feDiffuseLighting><feGaussianBlur stdDeviation="1.8"/><feColorMatrix type="matrix" values="0 0 0 0 .11  0 0 0 0 .125  0 0 0 0 .15  -1.5 0 0 0 1.172"/></filter></defs>
<g><path d="{quad(0)}" fill="#1c2026" opacity=".13" filter="url(#{i}S1)" transform="translate(1.8 2)"/><path d="{quad(.2)}" fill="#1c2026" opacity=".3" filter="url(#{i}S2)" transform="translate(.4 .5)"/>
<image href="data:image/webp;base64,{u}" x="0" y="0" width="160" height="120"/>
<g clip-path="url(#{i}C)"><g filter="url(#{i}L)"><rect x="-10" y="-10" width="180" height="140" fill="#000" fill-opacity=".35"/></g></g></g>
'''
    s=s[:b]+svg+s[e:]
    c=s.index('font-size: 19px">',b)+17; d=s.index('</span>',c); assert s[c:d]==title,s[c:d]
    c=s.index('font-size: 13px',d); c=s.index('>',c)+1; d=s.index('</span>',c); s=s[:c]+text+s[d:]
open(p,'w',encoding='utf-8').write(s)

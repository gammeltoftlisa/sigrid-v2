# place.py dir: put the rendered swatches (dir/kind.webp) into their tiles in canvas/Skiss.dc.html, each on its shadow, ready for the hover
import base64,re,sys
D=sys.argv[1]; p='../canvas/Skiss.dc.html'; s=open(p,encoding='utf-8').read()
K={'cotton':('ct','Vit bomull','En utplattad bit vit bomull','Bomull','Tunn, matt bomull i tuskaft, där varje tråd går över och under nästa. Den lägger sig i mjuka veck, och den klippta kanten fransar sig med korta trådar.'),
'lining':('li','Vitt foder','En utplattad bit vitt foder','Foder','Tunt, slätt foder med tät väv. Ljuset glänser i långa band längs vecken, och kanten fransar sig lätt med långa, fina trådar.'),
'wadding':('wa','Ett tunt stycke vit vadd','En utplattad bit vit vadd','Vadd','Mjuk, luftig vadd av lösa fibrer. Den är tjock med rundade kanter, och små fibrer sticker ut runt om.'),
'leather':('le','Ett tillskuret stycke vitt läder','En utplattad bit vitt läder','Läder','Mjukt läder med små, rundade narvkorn och en dov lyster. Kanten är rakt skuren och fransar sig inte, så man ser hur tjockt det är.'),
'interfacing':('in','Vitt mellanlägg','En utplattad bit vitt mellanlägg','Mellanlägg','Tunt, ovävt mellanlägg av hoppressade fibrer som ligger åt alla håll. Det är platt och lite styvt, och kanten fransar sig inte.'),
'straight':('ms','Maskinstygn i en rak rad','Tre raka sömmar på vit bomull','Raksöm','Symaskinens vanligaste söm. Alla stygn är lika långa och ligger i en rak linje, och tråden sjunker lite ner i väven vid varje nålhål. Här är tre rader bredvid varandra.'),
'zigzag':('sz','Sicksacksöm över','Sicksacksöm på vit bomull med sicksackklippt kant','Sicksack','Nålen går från sida till sida, så att stygnen bildar jämna spetsar. Sömmen kan töjas och hindrar kanten från att fransa sig. Kanten nedanför är klippt med sicksacksax.'),
'tristep':('st','Trestegssicksack längs','Trestegssicksack på vit bomull','Trestegssicksack','Varje sväng i sicksacken är tre små raka stygn. Sömmen töjer sig med tyget och ligger platt, därför används den på resår och tunna tyger.'),
'overlock':('so','Overlocksöm längs','Overlocksöm längs tygets kant','Overlock','Trådarna går fram och tillbaka över kanten. Längs båda sidorna låser två trådar varandra som en snodd, så att tyget inte kan fransa sig.'),
'stretch':('se','Elastisk raksöm','Elastisk raksöm, varje stygn sytt tre gånger','Elastisk raksöm','Varje stygn sys tre gånger, fram, tillbaka och fram igen. Linjen blir fylligare än en vanlig raksöm och kan töjas med tyget.'),
'edge':('sk','Kantstickning nära','Kantstickning längs en vikt kant','Kantstickning','En rak söm några millimeter innanför en vikt kant. Den syns på rätsidan och håller kanten platt.'),
'baste':('sb','Långa tråckelstygn','Långa tråckelstygn med lång trådände','Tråckling','Långa, glesa stygn som bara håller ihop tyget en stund. De sys löst och utan fästing, så att tråden är lätt att dra ut när den har gjort sitt.'),
'gather':('sr','Tyg rynkat','Tyg rynkat på tre rader stygn','Rynkning','Tre rader långa stygn vars trådar har dragits åt. Tyget samlas i täta veck vid stygnen och faller ut som en solfjäder nedanför. Trådändarna är de man drar i.'),
'buttonhole':('sq','Ett sytt knapphål','Ett sytt och uppklippt knapphål','Knapphål','Täta stygn sida vid sida runt en uppklippt skåra, så att kanten håller och inte fransar sig. En rad små stygn går runt om.'),
'running':('mh','Förstygn för hand','Förstygn sydda för hand','Förstygn','Det enklaste handstygnet: nålen går upp och ner genom tyget. Stygnen är ungefär lika långa och har små mellanrum.'),
'back':('hb','Efterstygn sydda','Efterstygn sydda för hand','Efterstygn','Ett starkt handstygn. Varje stygn går tillbaka till det förra, så linjen blir nästan obruten, som en maskinsöm.'),
'blind':('hs','Blindstygn i','Blindstygn längs en vikt fåll','Blindstygn','Små stygn löper längs den vikta kanten. Med jämna mellanrum går ett stygn ut och fångar några få trådar i tyget, så på rätsidan syns sömmen knappt.'),
'overcast':('hk','Kastsöm för hand','Kastsöm för hand över tygets kant','Kastsöm','Sneda handstygn som går över kanten, ett i taget, så att den inte fransar sig. Tråden ligger kvar där nästa stygn ska sys.')}
SOLID={'zip':('Ett vitt spiralblixtlås, öppet i ena änden','Ett vitt osynligt blixtlås, öppet i ena änden','Blixtlås','Ett osynligt blixtlås: två vävda band som möts i en tunn linje, med tänderna gömda på baksidan. Ovanför löparen går banden isär, och den droppformade dragaren ligger mot den stängda delen.'),
'bias':('Vitt kantband på en rulle, med änden utlagd','Vitt kantband på en rulle, med änden utlagd','Kantband','Ett band av tyg klippt på snedden, med båda långsidorna vikta in mot mitten. Därför böjer det sig mjukt runt kurvor. I den öppna änden ser man hur kanterna är vikta.'),
'elastic':('Vit flätad resår, en lös bit i en ögla','Vit resår på en rulle, med änden utlagd','Resår','Ett platt, vävt band som töjer sig på längden och drar ihop sig igen. Ytan är tät och lite kornig, och bandet är mjukt nog att lägga sig i öglor.'),
'cord':('Vit tvinnad snodd','Vit snodd med sykant på en spole','Snodd','En rund, vävd snodd med en platt sykant längs ena sidan. Sykanten sys in i sömmen mellan två tyger, så att bara den runda snodden syns.'),
'velcro':('Kardborreband där krokdelen dras loss från öglesidan','Kardborreband där krokdelen dras loss från öglesidan','Kardborreband','Två vävda band. Det övre har små styva krokar i rader på undersidan, det undre ett mjukt ludd av öglor. Krokarna fastnar i öglorna när delarna trycks ihop. Man syr i den släta kanten längs sidorna.')}
RENAME={'baste':'Maskintråckling'}
# pieces that aren't the plain rectangle: their outline in the plane, for the shadow
SHAPE={'gather':((-38,-35),(46,-35),(24,5),(12.5,35),(-40.5,35),(-36,5)),
'zigzag':((-46,-32),(46,-32),(46,35),(-46,35))}
P=lambda x,y,h=0:(80+1.25*x+.32*y,61-y-.75*h)
quad=lambda d:'M'+' L'.join('%.2f %.2f'%P(x*(46-d),y*(35-d)) for x,y in ((-1,-1),(1,-1),(1,1),(-1,1)))+' Z'
only=sys.argv[2:]
for k,(i,old,new,title,text) in K.items():
    if only and k not in only: continue
    rect=quad
    if k in SHAPE:
        cx=sum(x for x,_ in SHAPE[k])/len(SHAPE[k]); rect=lambda d,s=SHAPE[k],cx=cx:'M'+' L'.join('%.2f %.2f'%P(cx+(x-cx)*(1-d/40),y*(1-d/35)) for x,y in s)+' Z'
    m=re.search(r'aria-label="(%s[^"]*|%s)"'%(re.escape(old),re.escape(new)),s); a=m.start(); s=s[:a]+f'aria-label="{new}"'+s[m.end():]
    b=s.index('>',a)+1; e=s.index('</svg>',b); u=base64.b64encode(open(f'{D}/{k}.webp','rb').read()).decode()
    svg=f'''
<defs><filter id="{i}S1" x="-.3" y="-.5" width="1.6" height="2"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="{i}S2" x="-.2" y="-.5" width="1.4" height="2"><feGaussianBlur stdDeviation=".6"/></filter><clipPath id="{i}C"><path d="{rect(.6)}"/></clipPath>
<filter id="{i}L" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="h"/><feDiffuseLighting in="h" surfaceScale="4" diffuseConstant="1" lighting-color="#fff"><feDistantLight azimuth="225" elevation="52"/></feDiffuseLighting><feGaussianBlur stdDeviation="1.8"/><feColorMatrix type="matrix" values="0 0 0 0 .11  0 0 0 0 .125  0 0 0 0 .15  -1.5 0 0 0 1.172"/></filter></defs>
<g><path d="{rect(0)}" fill="#1c2026" opacity=".13" filter="url(#{i}S1)" transform="translate(1.8 2)"/><path d="{rect(.2)}" fill="#1c2026" opacity=".3" filter="url(#{i}S2)" transform="translate(.4 .5)"/>
<image href="data:image/webp;base64,{u}" x="0" y="0" width="160" height="120"/>
<g clip-path="url(#{i}C)"><g filter="url(#{i}L)"><rect x="-10" y="-10" width="180" height="140" fill="#000" fill-opacity=".35"/></g></g></g>
'''
    s=s[:b]+svg+s[e:]
    c=s.index('font-size: 19px">',b)+17; d=s.index('</span>',c); assert s[c:d] in (title,RENAME.get(k)),s[c:d]; s=s[:c]+title+s[d:]; d=c+len(title)
    c=s.index('font-size: 13px',d); c=s.index('>',c)+1; d=s.index('</span>',c); s=s[:c]+text+s[d:]
for k,(old,new,title,text) in SOLID.items():
    if only and k not in only: continue
    m=re.search(r'aria-label="(%s|%s)"'%(re.escape(old),re.escape(new)),s); s=s[:m.start()]+f'aria-label="{new}"'+s[m.end():]
    b=s.index('>',m.start())+1; e=s.index('</svg>',b); u=base64.b64encode(open(f'{D}/{k}.webp','rb').read()).decode()
    s=s[:b]+f'\n<image href="data:image/webp;base64,{u}" x="0" y="0" width="160" height="120"/>\n'+s[e:]
    c=s.index('font-size: 19px">',b)+17; d=s.index('</span>',c); assert s[c:d]==title,s[c:d]
    c=s.index('font-size: 13px',d); c=s.index('>',c)+1; d=s.index('</span>',c); s=s[:c]+text+s[d:]
open(p,'w',encoding='utf-8').write(s)

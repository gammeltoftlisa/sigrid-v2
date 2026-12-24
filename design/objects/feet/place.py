# place.py dir kinds...  puts the feet made by feet.mjs (dir/foot-<kind>.json) into the canvas, after the tile "Blixtlåsfot" and in this order
import json, re, sys
P = __file__.rsplit('/', 1)[0] + '/../canvas/Skiss.dc.html'
T = {
 'zip': ('Blixtlåsfot och nål', 'En enda smal tå med ett urtag i sidan, så att nålen går ner tätt intill blixtlåsets tänder utan att foten åker upp på dem.'),
 'concealed': ('Fot för osynligt blixtlås', 'Två rännor under sulan rullar upp dragkedjans tänder medan nålen går ner genom det lilla hålet, precis intill dem.'),
 'buttonhole': ('Knapphålsfot', 'En lång ram som glider fram och tillbaka över tyget medan hålets sidor sys. Längden ställs in efter knappen.'),
 'blind': ('Blindsömsfot', 'Vikningen löper längs den tunna skenan i mitten. Skruven flyttar skenan i sidled, så att nålen bara nuddar vikningen.'),
 'overlock': ('Overlockfot', 'Tygkanten följer skenan på höger sida, och tråden läggs över de tunna stiften så att kanten inte drar ihop sig.'),
 'rolled': ('Rullfållsfot', 'Struten framför nålen rullar in tygkanten två varv, så att en smal fåll viks och sys på samma gång.'),
}
s = open(P, encoding='utf-8').read()
if '@keyframes needleUp' not in s: s = s.replace('@keyframes needleUD', '@keyframes needleUp{0%,100%{transform:translateY(-17px)}50%{transform:translateY(0)}}\n@keyframes needleUD', 1)
f = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')
def pic(k, o):
    ex, ey = o['eye']; I = 'fill="#1C2026"'; L = 'fill="none" stroke="#1C2026" stroke-linecap="round" vector-effect="non-scaling-stroke"'
    thread = f'M{f(ex)} {f(ey)}C{f(ex+3.2)} {f(ey-9)} {f(ex+5.6)} {f(ey-26)} {f(ex+8.4)} {f(ey-46)}S{f(ex+15)} {f(ey-88)} {f(ex+17)} {f(ey-112)}'
    return (f'<defs><clipPath id="ft-{k}"><path d="{o["clip"]}" /></clipPath></defs>'
      f'<path class="shA" d="{o["plate"]}" transform="translate(3 3.4)" /><path d="{o["all"]}" fill="#fff" /><path d="{o["seams"]}" {L} stroke-width=".8" opacity=".5" />'
      f'<path {I} d="{o["ink"]}" /><g clip-path="url(#ft-{k})"><g class="a" style="transform: translateY(-17px); animation: needleUp 1.6s cubic-bezier(.45,0,.55,1) infinite">'
      f'<path d="{o["needle"]}" fill="#fff" /><path {I} d="{o["needleInk"]}" />'
      f'<path d="{thread}" {L} stroke-width="1" /><ellipse cx="{f(ex)}" cy="{f(ey)}" rx=".62" ry="1.5" fill="#fff" stroke="#1C2026" stroke-width=".35" /></g></g>')
def tile(k):
    t, d = T[k]; o = json.load(open(f'{sys.argv[1]}/foot-{k}.json'))
    return ('<figure data-foot="%s" style="margin: 0; background: #fff; border-radius: 20px; padding: 8px 8px 16px; box-shadow: 0 0 32px rgba(28,32,38,.06); display: flex; flex-direction: column; gap: 12px">\n<div style="border-radius: 12px; overflow: hidden; background: #fff"><svg viewBox="0 0 160 120" role="img" aria-label="%s med nål som går ner genom stygnplåten" style="display: block; width: 100%%; height: auto">\n%s\n</svg></div>\n<figcaption style="padding: 0 8px; display: flex; flex-direction: column; gap: 4px"><span style="font-family: \'Fraunces\', serif; font-size: 19px">%s</span><span style="font-size: 13px; color: #62686F">%s</span></figcaption>\n</figure>\n' % (k, t.replace(' och nål', ''), pic(k, o), t, d))
for k in [k for k in T if k in sys.argv[2:]]:
    new = tile(k); old = re.search(r'<figure data-foot="%s".*?</figure>\n' % k, s, re.S)
    if old: s = s[:old.start()] + new + s[old.end():]; continue
    last = [m.end() for m in re.finditer(r'<figure data-foot=.*?</figure>\n', s, re.S)]
    at = last[-1] if last else s.index('</figure>\n', s.index('aria-label="Blixtlåsfot"')) + len('</figure>\n')
    s = s[:at] + new + s[at:]
open(P, 'w', encoding='utf-8').write(s); print(s.count('<figure'), 'tiles')

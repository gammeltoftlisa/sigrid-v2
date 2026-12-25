# place.py dir   puts the feet made by feet.mjs (dir/<kind>-alone.json, dir/<kind>-needle.json) into the canvas after the tile "Blixtlåsfot".
# The plate, the holder with its screw and the needle are the ones of the tile "Pressarfot och nål"; only the foot is swapped.
import json, re, sys
P = __file__.rsplit('/', 1)[0] + '/../canvas/Skiss.dc.html'
VB, Z = (32, 26, 90), 160 / 90
T = {
 'zip': ('Blixtlåsfot', None, 'En enda smal tå med ett urtag i sidan, så att nålen går ner tätt intill blixtlåsets tänder utan att foten åker upp på dem.'),
 'concealed': ('Fot för osynligt blixtlås', 'En tjock, nästan kvadratisk platta med två höga klackar och ett runt nålhål. Under sulan går två rännor som dragkedjans tänder löper i, och tungan framtill styr in dem.', 'Tänderna rullas upp i rännorna under sulan medan nålen går ner genom det runda hålet, precis intill dem.'),
 'buttonhole': ('Knapphålsfot', 'En platt fot med en slingrande öppning för nålen, en tapp baktill och en lång, smal tå med tre streck att mäta mot.', 'Nålen går ner i den breda delen av öppningen, och den långa tån visar vägen framåt.'),
 'blind': ('Blindsömsfot', 'En metallsula med en vit skena som står upp på högra sidan. Det räfflade hjulet på skruven flyttar skenan i sidled.', 'Vikningen löper längs skenan. Hjulet ställer in den, så att nålen bara nuddar vikningen.'),
 'overlock': ('Overlockfot', 'Både tå och häl är uppböjda. En liten platta med en stålpinne sitter fast i öppningen, och på högra sidan sitter en skena av stål med en spets som sticker ut framför foten.', 'Tygkanten följer skenan på högra sidan, och tråden läggs över stålpinnen så att kanten inte drar ihop sig.'),
 'rolled': ('Rullfållsfot', 'En vanlig sula med en arm åt sidan. En räfflad skruv håller en platt skena som svänger runt och slutar i en strut framför foten.', 'Struten framför foten rullar in tygkanten två varv innan den når nålen, så att fållen viks och sys på samma gång.'),
}
s = open(P, encoding='utf-8').read()
i = s.index('aria-label="Pressarfot med nål som går ner i nålhålet"'); model = s[s.index('>', i) + 1:s.index('</svg>', i)].strip().split('\n')
line = lambda key: next(l for l in model if key in l)
# the needle hangs at the same depth, but starts higher so that the foot under it is seen
def needle(k):
    a = [n for n, l in enumerate(model) if 'needleUD' in l][0]; g = '\n'.join(model[a:]); g = g.replace('<g clip-path="url(#cAbove)">', '', 1); g = g[:g.rindex('</g>')]; return g.replace('url(#cMn)', f'url(#mn-{k})')
def scene(k, o):
    t = f'<g transform="scale({Z:.4f}) translate({-VB[0]} {-VB[1]})">'; foot = f'<path d="{o["all"]}" fill="#fff" /><path d="{o["ink"]}" fill="#1C2026" />'
    plate = '\n'.join(model[1:next(n for n, l in enumerate(model) if '{{pfShA}}' in l)]); hole = line('{{slot}}')
    return (f'<defs><clipPath id="br-{k}"><path d="{{{{barD}}}}" /></clipPath><clipPath id="mn-{k}"><path d="{{{{mnD}}}}" /></clipPath><clipPath id="ft-{k}"><path d="{o["clip"]}" /></clipPath><clipPath id="ov-{k}"><path d="{o["over"]}" /></clipPath></defs>\n'
      f'{t}{plate}\n{hole}</g>\n<path class="shA" d="{o["all"]}" transform="translate(4 2.6)" /><path class="shC" d="{o["all"]}" transform="translate(.6 1)" />\n<g id="foot-{k}">{foot}</g>\n'
      f'{t}{line("{{barD}}").replace("url(#cBar)", f"url(#br-{k})")}\n{line("{{ankS}}")}</g>\n<g clip-path="url(#ov-{k})">{foot}</g>\n'
      f'{t}{line("{{shkS}}")}\n{line("{{knob}}")}</g>\n<g clip-path="url(#ft-{k})">{t}{needle(k)}</g></g>')
alone = lambda o: f'<path class="shA" d="{o["all"]}" transform="translate(3 3.2)" /><path class="shC" d="{o["all"]}" transform="translate(.5 .9)" /><path d="{o["all"]}" fill="#fff" /><path d="{o["ink"]}" fill="#1C2026" />'
def tile(key, title, text, label, body):
    return ('<figure data-foot="%s" style="margin: 0; background: #fff; border-radius: 20px; padding: 8px 8px 16px; box-shadow: 0 0 32px rgba(28,32,38,.06); display: flex; flex-direction: column; gap: 12px">\n<div style="border-radius: 12px; overflow: hidden; background: #fff"><svg viewBox="0 0 160 120" role="img" aria-label="%s" style="display: block; width: 100%%; height: auto">\n%s\n</svg></div>\n<figcaption style="padding: 0 8px; display: flex; flex-direction: column; gap: 4px"><span style="font-family: \'Fraunces\', serif; font-size: 19px">%s</span><span style="font-size: 13px; color: #62686F">%s</span></figcaption>\n</figure>\n' % (key, label, body, title, text))
s = re.sub(r'<figure data-foot=.*?</figure>\n', '', s, flags=re.S)
s = re.sub(r'@keyframes needleUp\{.*?\}\}\n', '', s)
new, load = '', lambda k, m: json.load(open(f'{sys.argv[1]}/{k}-{m}.json'))
for k, (name, a, n) in T.items():
    if a: new += tile(k + '-alone', name, a, name, alone(load(k, 'alone')))
    new += tile(k, name + ' och nål', n, name + ' med nål som går ner genom stygnplåten', scene(k, load(k, 'needle')))
at = s.index('</figure>\n', s.index('aria-label="Blixtlåsfot"')) + len('</figure>\n')
s = s[:at] + new + s[at:]
open(P, 'w', encoding='utf-8').write(s); print(s.count('<figure'), 'tiles', len(s))

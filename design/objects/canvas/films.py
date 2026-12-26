# The films on the canvas, straight from the app's lib/films/catalogue.json: its names, its texts, its groups and its order. Never edit them in the page.
# A new or changed film: add it to the catalogue (asset = its uploaded id), run this, then posters.mjs for its still.
import json, os, re, html
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/Skiss.dc.html'
films = json.load(open(H + '/../../../lib/films/catalogue.json', encoding='utf-8'))
s = open(P, encoding='utf-8').read(); A, B = '<!-- films -->', '<!-- /films -->'
a, b = s.index(A) + len(A), s.index(B); f = s[a:b]
fig = re.search(r'<figure data-film.*?</figure>', f, re.S).group(0)  # any figure is the pattern for them all
head, tail = re.match(r'\s*(<section.*?<h2[^>]*>)[^<]*(</h2>\s*<div[^>]*>)', f, re.S).groups()
def figure(x):
    n, t = html.escape(x['name']), html.escape(x['text'], quote=False)
    g = re.sub(r'data-film="\w+"', f'data-film="{x["asset"]}"', fig); g = re.sub(r'/_blob/\w+', '/_blob/' + x['asset'], g)
    g = re.sub(r'(<video[^>]*aria-label=")[^"]*', lambda m: m[1] + n, g); g = re.sub(r'(class="play"[^>]*aria-label=")[^"]*', lambda m: m[1] + 'Play: ' + n, g)
    g = re.sub(r'(font-size: 19px">)[^<]*', lambda m: m[1] + n, g); return re.sub(r'(color: #62686F">)[^<]*', lambda m: m[1] + t, g)
assert len({x['id'] for x in films}) == len({x['asset'] for x in films}) == len(films)
groups = {}
for x in films: groups.setdefault(x['group'], []).append(figure(x))
new = '\n' + '\n'.join(head + html.escape(k) + tail + '\n' + '\n'.join(v) + '\n</div></section>' for k, v in groups.items()) + '\n'
open(P, 'w', encoding='utf-8').write(s[:a] + new + s[b:])
for k, v in groups.items(): print(len(v), k)

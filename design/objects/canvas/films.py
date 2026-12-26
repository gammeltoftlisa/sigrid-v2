# The films on the canvas, grouped by technique: the parts of FILMS.md, never a pattern. Run after adding a figure.
# A new film: put its figure anywhere between the films marks, add its title and number here, run this.
import re, os
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/Skiss.dc.html'
N = {'Stryka tyget före klippning':1,'Räta och aviga':2,'Hitta trådriktningen':3,'Mäta kontrollrutan':5,'Tejpa ihop sidorna':6,
 'Klippa ut mönsterdelen':7,'Vika tyget dubbelt':8,'Lägg efter trådriktningen':9,'Mot tygvikningen':10,'Passa ihop ränder':11,
 'Rita med linjal':13,'Märk ut sömsmånen':14,'Nålar eller tyngder':15,'Rita runt mönstret':16,'Klippa med sax':18,
 'Skära med rullkniv':20,'Klippa två lager':21,'Räta mot räta':32,'Foder':32.1,'Läder':32.2,'Vadd':32.3,'Mellanlägg':32.4,
 'Aviga mot aviga':33,'Nåla en kant':34,'Fästa med clips':35,'Hack mot hack':38,'Fästa sömmen':40,'Raksöm':41,
 'Svänga runt ett hörn':42,'Sy en kurva':43,'Kantsticka':47,'Pressa isär en sömsmån':61,'Pressa åt ett håll':62,
 'Snedklippa ett hörn':66,'Enkel fåll':69,'Enkel fåll över sidsöm':69,'Dubbelvikt fåll':70,'Dubbelvikt fåll över sidsöm':70,'Kant som viks in':121,'Vända rätt':73,'Peta ut ett hörn':74,'Pressduk':77,
 'Botten på en väska':85,'Stryka fast mellanlägg':86,'Lägga tre lager':87,'Quilta':88,'Trä i resår':97,
 'Sy i ett synligt blixtlås':102,'Blixtlås mellan yttertyg och foder':104,'Förbi draget':105,'Band med kryss':129,'Sy fållen':132,
'Föra över märken':17,'Klippa kurvor och hörn':19,'Klippa med sicksacksax':22,'Tyglim eller tejp':36,'Vika ett band':72,'Pressa eller stryka':78,
'Känna hur tyget töjer sig':4,'Mäta kroppen':12,'Tråckla ihop två lager':37,'Rund kant mot rak':39,
'Byta nål':23,'Spola undertråd':24,'Sätta i spolen':25,'Trä övertråden':26,'Dra upp undertråden':27,'Byta pressarfot':28,'Välja stygn, längd och bredd':29,'Rätta trådspänningen':30,'Trä en tvillingnål':31,
'Sicksack över kanten':44,'Overlockfot':45,'Sy stretchtyg':46,'Understicka':48,'Sy med tvillingnål':49,'Sy över en tjock söm':50,'Sy läder':51,'Två delar blir ett rör':52,
'Trä nålen och knyta knut':53,'Förstygn':54,'Efterstygn':55,'Kastsöm':56,'Blindstygn i en fåll':57,'Osynlig söm':58,'Fästa tråden':59,'Använda fingerborg':60,
'Klippa ner sömsmånen i steg':63,'Klippa hack i en inåtgående kurva':64,'Klippa kilar i en utåtgående kurva':65,'Fransk söm':67,'Fälld söm, som på jeans':68,
'Vika ett hörn snyggt, geringshörn':71,'Vända en smal rem':75,'Pressa en kurva över pressdyna':76,
'Sy ett insnitt':79,'Insnitt med två spetsar':80,'Rynka':81,'Hålla in en ärmkulle':82,'Lägga och sy veck':83,'Prinsessöm':84,
'Sy ett foder och vända det rätt':89,'Sätta foder i en väska':90,
'Vika kantband':91,'Kantband på en rak kant':92,'Kantband runt en kurva':93,'Kantband runt ett hörn':94,'Skarva kantband':95,'Sy en kanal':96,'Sy ihop resåren':98,'Resår direkt på tyget':99,'Dra en snodd genom en kanal':100,'Göra och sätta i passpoal':101,'Sy i ett osynligt blixtlås':103,'Korta ett blixtlås':106,'Markera och sy ett knapphål':107,'Öppna knapphålet med sprättkniv':108,'Sy i en knapp med hål':109,'Sy i en knapp med ögla':110,'Sy fast hake och hyska':111,'Sätta i en tryckknapp':112,'Sy fast kardborreband':113,'Sy en knappögla':114,'Markera och jämna fållen':131,'Fålla med blindsömsfot':133,'Rullfåll med rullfållsfot':134,'Fålla stretch':135,'Klippa trådar och slutpressa':136,'Sprätta upp en söm':137,'Laga en söm som gått upp':138,'Ta in eller släppa ut en sidsöm':139,'Prova plagget och nåla om':140,'Rätta trådtrassel och hoppstygn':141,'Två delar längs en kant':115,'Kant som får en insida':116,'Ring på en öppning':117,'Dubbel del med hörn':118,'Dubbel del på en kant':118,'Rör i en öppning':119,'Kurva mot kurva':120,'Lång söm runt ett hörn':120,'Band om en kant':122,'Del ovanpå en annan':123,'Ficka i en söm':124,'Ficka med sned öppning':125,'Öppning som går att stänga':126,'Gren mellan två rör':127,'Öglor av en remsa':128,'Söm till en öppning':130,'Bra och dålig trådspänning':142,'Jämn och ojämn rynkning':143,'Pressad och opressad söm':144,'Hörn med och utan bortklippt sömsmån':145,'Slätt och buckligt blixtlås':146,'Insnitt som slutar mjukt och insnitt som bubblar':147}
plan = open(H + '/../FILMS.md').read()
parts, now = {}, None
for l in plan.split('\n'):
    m = re.match(r'## Del \d+b?\. (.+)', l)
    if m: now = m.group(1)
    m = re.match(r'\*\*(\d+)\. ', l)
    if m and now: parts[int(m.group(1))] = now
s = open(P).read(); A, B = '<!-- films -->', '<!-- /films -->'
a, b = s.index(A) + len(A), s.index(B); f = s[a:b]
figs = re.findall(r'<figure data-film.*?</figure>', f, re.S)
head, tail = re.match(r'(<section.*?<h2[^>]*>)[^<]*(</h2>\s*<div[^>]*>)', f, re.S).groups()
head, tail = head, tail.replace('auto-fit', 'auto-fill')  # one film alone keeps the size of the others
title = lambda g: re.search(r'font-size: 19px">([^<]*)', g).group(1)
figs.sort(key=lambda g: N[title(g)])
groups = {}
for g in figs:
    n = N[title(g)]
    groups.setdefault('Räta mot räta i andra material' if n % 1 else parts[int(n)], []).append(g)
m = groups.pop('Räta mot räta i andra material', None)
if m: groups['Räta mot räta i andra material'] = m
new = '\n'.join(head + k + tail + '\n' + '\n'.join(v) + '\n</div></section>' for k, v in groups.items())
assert new.count('<figure') == f.count('<figure') and f.count('<section') == f.count('</section>')
open(P, 'w').write(s[:a] + new + s[b:])
for k, v in groups.items(): print(len(v), k)

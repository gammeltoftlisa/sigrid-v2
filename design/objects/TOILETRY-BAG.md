# Necessärens klipp: steg för steg

Skriven 2026-12-27, efter Tildas PDF "Toiletries Bags" (länken står som `patternPdf` i `lib/data.ts`), text och figurer A–L.
Reglerna för bild, rörelse, tyg och verktyg står i `FILMS.md` och gäller här. Biblioteket är läroboken: härifrån tas
stil, rörelse och byggstenar, men **klippen är necessärens egna**.

## Vad som gäller alla klipp

- **Samma väska hela vägen.** Varje klipp börjar i exakt det läge där det förra slutade (Före = förra stegets Efter).
- **Riktiga mått.** Filmerna ritas i M: de tre storlekarna har i stort sett samma proportioner och filmen visar inga siffror, så en film räcker för alla. Formen byggs en gång ur tabellen nedan och används i alla klipp.
- **Tygerna går att skilja åt:** yttertyg (rätan med synlig väv), foder (slätt, mjuk glans), vadd (luddig), kantband och
  slejfer (en nyans gråare), dragkedja (mörkt band med tänder).
- Den stora bilden visar hela väskan. Bubblan visar handgreppet när det är för litet att se.

## Mått (cm)

| | S | M | L |
| --- | --- | --- | --- |
| Ytterdel, 2 st | 24,1 × 16,5 | 31,8 × 21,6 | 47 × 31,8 |
| Hopsydd ytterdel | 24,1 × 31,8 | 31,8 × 42 | 47 × 62,2 |
| Foder och vadd | 25,5 × 33 | 33 × 43,2 | 48,2 × 63,5 |
| Hack: djup × höjd, 4 st | 3,8 × 6,4 | 5,1 × 9 | 7,6 × 14 |
| Band uppifrån | 5,1 · 9 · 5,1 | 6,4 · 11,4 · 6,4 | 9 · 16,5 · 9 |
| Kantband, 5,7 brett | 51 | 63,5 | 95 |
| Därav kortsidor, 2 st | 9 | 11,4 | 16,5 |
| Därav hörn, 4 st | 7,6 | 10,1 | 15,2 |
| Dragkedja (tänderna) | 21,6 | 29,2 | 44,4 |
| Slejf, 2 st | 6,4 × 7,6 | 6,4 × 7,6 | 6,4 × 7,6 |
| Hörnsömmens längd | 6,4 | 9 | 14 |

Hörnet går ihop: hackets två djup minus 6 mm kantsöm var, 2 × (3,8 − 0,6) = 6,4, är lika långt som hackets höjd. Samma i
M (2 × 4,5 = 9) och L (2 × 7 = 14). Formen i PDF:en stämmer alltså, och väskan kan byggas exakt.

## Där guiden inte följde PDF:en

Rättat 2026-12-27.

1. **Pappersdel A finns inte.** PDF:en har ingen mönsterdel att skriva ut och klippa, bara figurer med mått. Guidens steg 1
   ("Cut out paper piece A") och steg 6 ("Lay paper piece A on the joined fabric") går inte att göra. PDF: "mark and
   carefully cut out the sections shown in Fig B", alltså mät och rita hacken direkt på tyget.
   → Steg 1 är borta och steg 6 är att mäta, rita och klippa. Inget finns att skriva ut (`pieces: []`), så "Print your pattern" visas
   inte före start (`prints` i `GuideSetup`).
2. **Andra sidan av dragkedjan (steg 11):** det står inte att rätorna ska vara mot varandra. I figur D är fodret utåt.
3. **Kantbandet på kortsidorna (steg 18):** det står inte att sömmen går genom båda sidorna av väskan, alltså att den stänger
   ändarna. Figur G visar det. Dragkedjan måste vara öppen en bit innan, annars går väskan inte att vända på slutet.
4. **Slejfen (steg 13):** PDF:ens text säger 2,5 cm in från varje sida, men figur E viker in till mitten och sedan på hälften,
   och bara det ger 1,6 cm. Guiden följer figuren. Behålls.
5. **Kantbandet i L:** PDF:ens 89 cm räcker inte. Två kortsidor (2 × 16,5) och fyra hörn (14 cm söm plus 6 mm inviket i var ände, 4 × 15,2) blir 93,8 cm. Guiden säger 95 cm. S och M räcker som de är.
6. Guiden lägger till nålar vid quiltning och kantband. Det säger inte emot PDF:en och behålls.

## Klippen

Numren är stegens id i `lib/guides.ts`. De börjar på 2 sedan pappersdelen togs bort, så på skärmen är steg 2 det första. 26 kom till när hörnens band delades i sy på och sy ner, och ligger mellan 21 och 22. "PDF" är stycket och figuren.

| Steg | PDF | Före | Vad som händer | Efter |
| --- | --- | --- | --- | --- |
| 2 Cut the outer pieces | mått, 5 | Yttertyget ligger utbrett, rätan upp | Viks räta mot räta. En rektangel mäts och ritas i hörnet mot tygets egna kanter, klipps genom två lager. Delarna öppnas som en bok och läggs under varandra | Två ytterdelar |
| 3 Cut the lining | mått | Fodertyget, avigan upp | En rektangel, bara innersidorna klipps | Fodret, lite större än ytterdelen |
| 23 Cut the wadding | mått | Vadden | Som fodret, samma mått | Vadden |
| 24 Cut the tabs | mått, 5 | Slejftyget ligger utbrett | Viks räta mot räta, en rektangel klipps genom två lager, delarna öppnas och vänds med avigan upp | Två slejfbitar |
| 25 Cut the binding | mått | Kantbandstyget, avigan upp | En lång remsa längs tygets kant | En lång remsa |
| 4 Join the outer pieces | 1, A | Två ytterdelar med rätan upp, ena vrids 180° | Läggs räta mot räta, nålas längs långsidan, sys 6 mm in | Två delar i en söm |
| 5 Press the seam open | 1, A | Delarna fälls upp, avigan mot oss | Sömsmånen öppnas, järnet glider längs sömmen, sedan över allt | En plan hel del med söm över mitten |
| 6 Cut the side notches | 2, B | Hopsydd del, rätan upp | Linjalen mäter banden från kanten, krita ritar fyra hack, saxen klipper in, runt hörnen och ut | Kroppens form: tre breda band, två smala midjor |
| 7 Layer the quilt sandwich | 2 | Foder med avigan upp | Vadd läggs på, sedan kroppen med rätan upp, i mitten. Slätas från mitten, nålas | Tre lager; vadd och foder syns i kanten och i hacken |
| 8 Quilt the layers | 2, B | Nålat paket | Raka sömmar med jämnt avstånd, från mitten och utåt. Nålarna ut innan foten når dem | Quiltad yta som puffar mellan sömmarna |
| 9 Trim the edges | 2, B | Vadd och foder sticker ut | Saxen följer ytterdelens kant hela vägen runt, in i alla fyra hack | Tre lager med exakt samma kant |
| 10 First side of the zip | 3, C | Kroppen, rätan upp | Dragkedjan läggs med rätan ner längs överkanten, nålas, sys nära tänderna. Halvvägs förs draget förbi foten | Dragkedjan sitter i ena kanten |
| 11 Second side of the zip | 4, D | Som C | Dragkedjan öppnas lite, nederkanten viks upp till dess fria sida, räta mot räta. **Hela arbetet rullas över så att dragkedjan ligger överst**, som på första sidan: den syns hela tiden den nålas och sys, och det ligger kvar så. Mot slutet förs draget förbi foten | Ett rör med fodret utåt |
| 12 Turn it right side out | 4 | Röret, fodret ut | Vänds genom öppningen | Rör med yttertyget ut, dragkedjan mitt på |
| 13 Fold the tabs | 5, E | En slejfbit, avigan upp | Långsidorna till mitten, pressas, på hälften, pressas | Smal remsa, 1,6 cm |
| 14 Sew the tabs | 5, E | Två remsor | Sys 3 mm från den öppna sidan genom alla lager, viks på hälften på längden | Två öglor |
| 15 Attach the tabs | 5, F | Röret plant, dragkedjan mitt på och uppåt | En ögla över varje ände av dragkedjan, vikningen inåt, råkanterna i linje. Sys genom ett lager; undre lagret viks undan | Öglorna sitter, ändarna är öppna |
| 16 Turn it wrong side out | 5 | Som F | Vänds genom änden | Fodret ut, öglorna inuti |
| 17 Press the binding | 6 | Remsan, avigan upp | Viks aviga mot aviga på längden, järnet glider hela vägen | Dubbel remsa, 2,9 cm |
| 18 Bind the short sides | 6, G | Väskan plan, fodret ut, dragkedjan mitt på och lite öppen | Remsan läggs mot varje kortsida och klipps jämnt med den. Båda nålas, sedan sys båda genom alla lager. Resten av remsan läggs bredvid | Ändarna är stängda, bandet ligger inåt; resten sparas till hörnen |
| 19 Stitch the binding by hand | 6, H | Väskan vänds på andra sidan | Bandet viks runt kanten, sys ner ett stygn i taget | Två klädda kortsidor |
| 20 Box the corners | 7, I | Ett öppet hack i hörnet | Öppnas så att de två korta kanterna möts, kantsömmen mitt på. Alla fyra nålas. Sedan läggs hörn efter hörn plant framför oss och sys rakt över, 6 mm | Väskan har djup och står, avigan ut |
| 21 Bind the corners | 7, J, K | Fyra råa hörnsömmar | Resten av bandet klipps i fyra, ändarna viks in 6 mm, alla fyra nålas, sys på i hörnsömmen | Band på alla fyra hörn, som figur J |
| 26 Stitch the corners by hand | 7, K | Som J | Bandet viks runt råkanten och sys ner ett stygn i taget, hörn efter hörn | Alla kanter inuti klädda, som figur K |
| 22 Turn and press | 8, L | Som K | Vänds genom dragkedjan, hörnen trycks ut, öglorna dras ut och pressas nedåt | Den färdiga necessären, som figur L |

## Bygget

1. **Väskan som en modell** (`films/blocks/`): kroppens form ur måtten, tre lager, och dess lägen: plan, vikt rör, vänt rör,
   stängda ändar, stående låda. Hörnens läge finns redan som princip i `corner.js`, vändningen i `sim/turn.mjs`.
2. **Dragkedjan:** tänderna har måttet i tabellen, men bandet når förbi dem till kanterna (figur C).
3. **Ett klipp i taget** enligt `FILMS.md` del 6. Först steg 4, som visas innan resten görs.
4. En film per steg och läge (ljust, mörkt), ritad i M. Klippen tar `:S` och `:L` om en storlek någon gång behöver sin egen.
5. Klippen ligger i `films/clips/toiletry-bag/`, måtten och trycket i `films/blocks/toiletry-bag.js`, filmerna i `public/films/toiletry-bag/` och i `guideFilms` i `lib/films.ts`. Yttertyget har ett litet tryck som står upp: det visar räta, aviga och vad som är upp. Allt ses rakt framifrån.

6. **Byggstenar:** `body.js` (kroppen), `tabs.js` (slejfer), `bag.js` (platta väskan, kantbanden, hörnens band), `box.js` (väskan som viks från platt till låda),
   `boxturn.js` + `sim/box.bin` (vändningen genom dragkedjan, simulerad av `node sim/box.mjs`, ca 20 s).
7. **Rendera:** `./make.sh toiletry-bag/<klipp> [stillbildens läge]` gör ljus och mörk film ur samma ritning.

**Klara:** alla steg, 2–26 (23–25 är klippningens senare steg och kommer efter 3 i guiden).

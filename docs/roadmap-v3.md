# Planering: Nästa stora uppdatering (V3 - Sonens önskemål)

Denna plan samlar nästa steg för *Förbjuden Magi* så att vi kan bygga kodgrunden direkt och generera alla 8 nya Nano Banana V2-bilder så fort bildkvoten är tillbaka.

---

## 1. Top-down RPG-kartunderlag bakom 4×4-korten (4 bilder)

### Idé & spelkänsla
Bakom kortrutnätet (4×4) ligger en hel, handmålad **top-down RPG-karta** i *Kingdom Rush*-stil så att spelaren tydligt ser vilken värld man vandrar igenom.

- **Fast layout som alltid matchar rutnätet:**
  - **Uppe till vänster `(0,0)`:** Lägerplatsen / startpunkten (lägereld, tält eller port in i zonen).
  - **Mittenrutorna (14 kort):** Vindlande stigar, broar, stenplattor, floder, facklor och landmärken som leder snett nedåt genom zonen.
  - **Nere till höger `(3,3)`:** Bossens arena / runport.
- **"Avslöja kartan"-effekt:**
  - **Dolda kort:** Täckande mörkt kort med målade baksidan (`ui_card_back.webp`).
  - **Upptäckta aktiva kort:** Halvtransparent mörk ram (ca 82% opacitet) så man skymtar terrängen bakom.
  - **Avklarade rutor:** Blir **nästan helt genomskinliga** (ca 15% ton + litet grönt sigill i hörnet) så att barnet bokstavligen *avslöjar* RPG-kartan ruta för ruta ju fler strider och händelser man klarar!

### Bildspecifikation (1:1, 960×960 WebP, utan text/rutnät)
1. **`public/art/map_underlay_zone1.webp` (Zon 1: Utmarken)**
   - *Motiv:* Top-down fantasy RPG-karta i *Kingdom Rush*-stil. Liten lägerglänta uppe till vänster, slingrande grusväg genom tät mörk ekskog, en dimmig träbro över en skogsbäck i mitten, en uråldrig röd runsten i en glänta, och en stenig vildsvinsravin nere till höger.
2. **`public/art/map_underlay_zone2.webp` (Zon 2: Träsket)**
   - *Motiv:* Top-down träskkarta. Träbrygga och läger uppe till vänster, vindlande spångar och flata stenar över bubblande giftgröna träskpölar, krokiga pilträd med lysande lyktor, och en mörk gapande Slemgrotta nere till höger.
3. **`public/art/map_underlay_zone3.webp` (Zon 3: Utposten)**
   - *Motiv:* Top-down fästningskarta. Stenport uppe till vänster, kullerstenslagd borggård med vaktbaracker, gyllene fanor, flammande eldkorgar och stenmurar som leder ned mot en tung järnport med sköldemblem nere till höger.
4. **`public/art/map_underlay_zone4.webp` (Zon 4: Ljusets Tempel)**
   - *Motiv:* Top-down katedralkarta. Grandios vit-och-guldmarmorsal med bred röd-och-guld matta från trappan uppe till vänster, rader av höga guldpelare, mosaikgolv med solsymboler och Ljusgudens upphöjda soltron nere till höger.

---

## 2. Belönings-seriebilder efter varje boss (4 bilder, UTAN spelarkaraktär)

### Viktig designregel (Framtidssäkring för flera valbara hjältar)
- **Ingen spelarkaraktär får synas i seriebilden.** Eftersom fler spelbara karaktärer planeras längre fram äger den komiskt utslagna bossen hela bildrutan själv.
- På segerskärmen visas seriebilden stort i en klassisk **serieruta med tjock svart ram och pratbubbla/ljudeffekt i HTML** (t.ex. *"BOINK!"*, *"SPLAT!"*, *"KLONK!"*), medan den aktuella spelarens valda hjälte och namn visas i en egen medaljong under eller vid sidan av bilden.

### De 4 seriebilderna (16:9, 960×540 WebP, *Kingdom Rush* komisk seriestil)
1. **`public/art/comic_victory_z1.webp` (Giant Boar utslagen)**
   - *Motiv:* Giant Boar ligger platt på rygg i skogsravinen med benen i vädret, komiska svarta **X-ögon**, rosa **tunga hängande ut åt sidan**, gula snurrande stjärnor och små yra fåglar runt huvudet. Spräckt järnpansar, en tappad guldskatt och spridda guldmynt i gräset. Ingen hjälte i bild.
2. **`public/art/comic_victory_z2.webp` (Giant Slime Blob utslagen)**
   - *Motiv:* Giant Slime Blob helt punkterad och platt som en enorm grön gelépannkaka mitt i Slemgrottan, med stora komiska **X-ögon**, slapp **tunga ute**, små poppande bubblor och dess sneda krona + guldmynt utspridda runt pölen. Ingen hjälte i bild.
3. **`public/art/comic_victory_z3.webp` (Shadow Control Team utslagna)**
   - *Motiv:* Den jättebuffe rustningskaptenen sitter groggy på marken i en hög av buckliga sköldar med hjälmen helt på sned, komiska **X-ögon**, **tungan ute** och snurrande stjärnor, medan två mindre soldatkompisar kikar fram bakom en sköld och viftar med en pytteliten vit flagga. Ingen hjälte i bild.
4. **`public/art/comic_victory_z4.webp` (Ljusguden besegrad)**
   - *Motiv:* Ljusguden sitter omtöcknad i ett moln av vita fjädrar på tempelgolvet med sin gyllene solkrona på sned över ena ögat, komiska **X-ögon** och **tungan ute**, med solhillebarden tappad bredvid sig. Runt omkring i templet svävar glada röda magignistor och lila brygdbubblor fritt i luften. Ingen hjälte i bild.

### Bonusfunktion: Troférum / Seriealbum
- Varje gång man besegrar en boss låses dess seriebild upp permanent på spelarkontot (kopplat till `clearedZones` som redan sparas!).
- På startskärmen (eller som knapp i spelarprofilen) får barnet ett **"Seriealbum (0/4)"** där man när som helst kan klicka och skratta åt de utslagna bossarna man redan klarat, och se låsta skuggsilhuetter för bossar som är kvar!

---

## 3. Förberedelse för flera spelbara karaktärer (framöver)

För att enkelt kunna lägga till fler hjältar (t.ex. olika magikerklasser, kvinnlig runhäxa, skuggalkemist m.fl.) utan att förstöra befintliga iPad-konton:
- Lägg till ett valfritt fält `heroId?: 'shadow_mage' | ...` på `PlayerProfile` (default `'shadow_mage'` för alla gamla konton).
- Håll `comic_victory_z1..z4` helt hjältefria (enligt punkt 2 ovan) så varje ny hjälte automatiskt fungerar med hela kampanjen och alla belöningsbilder.
- Varje ny hjälte behöver bara 5 stadiebilder (`stage0`..`stage4`) + valfritt 1 unikt startkort eller egen supermagi!

---

## 4. Vad vi kan bygga redan innan bildkvoten fylls på
1. **Kartunderlag-motorn + tillfälliga toppvy-SVG-kartor** för alla 4 zoner så att 4×4-korten ligger ovanpå en riktig RPG-karta redan idag och avklarade rutor avslöjar kartan under.
2. **Seger-seriebildsramen + Seriealbumet (Troférum)** på startskärmen och segerskärmarna (med komiska serierutor + ljudeffekt-badges), redo att byta ut platshållarna mot de 8 Nano Banana-målningarna med en enda växling när kvoten återställs.

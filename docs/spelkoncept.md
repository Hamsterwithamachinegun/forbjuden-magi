# Spelkoncept: Förbjuden Magi (arbetsnamn)

Ett gamifierat, speldrivet pedagogiskt äventyr för låg- och mellanstadiet (fokus åk 1-3 vid start), byggt för att spelas hemma på surfplatta och dator.

---

## 1. Spelidé och premiss

Du börjar som en helt vanlig människa som vill lära dig **förbjuden magi** och bli mäktig. Men **Ljusguden** och hans undersåtar har förbjudit all magi och jagar alla som använder runor.

Genom att utforska en karta av dolda kort, vinna kortstrider, överlista fällor och samla **runstenar** förvandlas du steg för steg från vanlig kille till en mäktig skuggmagiker som kan utmana Ljusguden själv.

### Varför detta funkar bättre än traditionella skolappar
* **Egen dragningskraft:** Riktig fantasykänsla, taktiska val, kort att samla och en tydlig kampanj mot kaxiga fiender och bossar.
* **Synlig belöning varje pass:** 1 strid = 1 runsten. 5 runstenar (~10 min spel) = en **ny visuell form** på karaktären plus nya vägar och kort.
* **Riktig spänning utan frustration:** Förlorar du en strid tappar du pengar (inte dina runstenar), vilket skapar kul risk/reward kring när man ska besöka shopen och när man vågar utmana en miniboss.

### Inlåst grafisk stil (Generella regler för alla kommande bilder)
* **Konststil:** **V2** (Kingdom Rush möter Warhammer Fantasy Battles), tjocka rena svarta konturer, tydlig 2-tons cel-shading, vuxen hjälte, frilagda som 1024×1024 RGBA alpha-PNG.
* **Förbjuden magi (ondare känsla):** All förbjuden magi, stavkristaller, handflammor, svävande runor, runkistans lås och runstenar ska vara **glödande RÖD / karmosinröd** (skarp kontrast mot Ljusgudens guld och vitt).
* **Trolldrycker / potions:** Alla potion-flaskor (på hjältens bälte och i smugglarshopen) ska innehålla **glödande LILA brygder**.

---

## 2. Grundloop

```mermaid
flowchart LR
    A["Vuxen väljer ämnen & nivå"] --> B["Utforska kortkarta (4x4 / 5x4)"]
    B --> C{"Välj nästa kort"}
    C --> D["Strid (Kort + matte/svenska)"]
    C --> E["Fälla / Kista (Svenska / kluring)"]
    C --> F["Smugglarshop (Köp kort & uppgraderingar)"]
    D --> G["Vinst: 1 Runsten + Guld"]
    D --> H["Förlust: Fly till lägret, tappa del av guldet"]
    G --> I{"5 Runstenar?"}
    I -->|Ja| J["Visuell uppgradering + lås upp Miniboss / ny zon"]
    I -->|Nej| B
    H --> B
```

---

## 3. Kortkartan (Utforskning & val)

Varje zon är ett **upptäcktsbräde av nedåtvända kort** (t.ex. 4x4 i Zon 1, 5x4 i senare zoner).

* Spelaren flyttar sin figur ett steg (upp, ner, vänster, höger).
* Kort som ligger intill spelaren avslöjar en **ledtrådsikon** på baksidan (t.ex. svärd = fiende, varningstriangel = fälla, myntpåse = skatt/shop, dödskalle = miniboss, låst port = kräver 5 runstenar).
* Barnet gör hela tiden **aktiva val**:
  * *"Går jag till shopen nu medan jag har 40 guld, eller chansar jag på en strid till?"*
  * *"Tar jag fällan för att hitta en kista, eller går jag runt?"*
  * *"Jag har 5 runstenar nu: ska jag uppgradera mig och utmana Giant Boar?"*

---

## 4. Stridssystemet: Båda sidor har kort

Striderna ska vara snabba (ca 4-7 uppgifter, ~1,5-2 minuter per vanlig strid), tydliga för en 7-9-åring och ha tydlig visuell "juice" (animationer, ljud, skärmskakning, HP-mätare).

### Så funkar en runda
1. **Fienden visar sitt kort:** Över fienden syns nästa drag tydligt som ett kort (t.ex. *Vildsvinsbett: 4 skada* eller *Ljusvälsignelse: +3 rustning*). Det gör att barnet kan planera sitt eget drag.
2. **Spelaren väljer 1 kort från sin hand (3 kort på handen):**
   * **Attackkort** (t.ex. *Gnistkast*, *Skuggspjut*, *Runexplosion*): Gör skada. Starkare kort kan ha lite klurigare uppgift.
   * **Skyddskort** (t.ex. *Runsköld*, *Skuggmantel*, *Spegelruna*): Blockerar inkommande skada (eller studsar tillbaka skada!).
   * **Specialkort** (t.ex. *Läkande brygd*, *Stjäl guld*, *Dubbelmagi*): Låses upp via shopen och uppgraderingar.
3. **Lös uppgiften för att aktivera kortet:**
   * **Rätt svar:** Kortet avfyras med full effekt! (Flera rätt i rad ger en **Combo-bonus**, t.ex. +1 skada eller extra guld).
   * **Fel svar:** Magin tappar kraft (t.ex. halv effekt eller fizzlar), man ser det rätta svaret snabbt så man faktiskt lär sig, och fienden spelar sitt kort.
4. **Specialmoment: Bossens "Charge-up!" (snabb action):**
   * När en miniboss (t.ex. Giant Boar eller Shadow Control Team) laddar upp en superattack lyser ett **Varningskort** upp och en mätare börjar räkna ner.
   * Spelaren får 2-3 snabba, lite lättare uppgifter i rad för att **bryta laddningen** eller **bygga en supersköld**.
   * *Vuxeninställning:* Tidspressen på boss-laddningar kan ställas om till "Lugnt läge" (inget tidskrav, bara 3 rätt i rad) för barn som blir stressade av timers.

---

## 5. Ekonomi, Shop och Förlust

* **Valuta (Guldmynt / Magiska ädelstenar):** Tjänas i strider, kistor och efter desarmerade fällor.
* **Smugglarshopen:** En hemlig handlare som säljer förbjudna prylar bakom ryggen på Ljusgudens vakter:
  * Nya starkare attack- och skyddskort till kortleken.
  * Engångsprylar (t.ex. *Helande dryck*, *Rökbomb* för att fly utan att tappa pengar, *Run-nyckel*).
  * Passiveffekter (t.ex. *+2 Max-HP*, *+1 skada på alla eld-kort*).
* **Vad händer när man förlorar en strid?**
  * Spelaren behåller **alla runstenar, visuella uppgraderingar och köpta kort**.
  * Spelaren tvingas fly till lägret och **tappar en del av sina ospenderade pengar** (t.ex. 40-50%, aldrig ner till en helt hopplös sits).
  * Det gör att pengarna känns värdefulla och att det blir en rolig taktik att handla innan man ger sig på en tuff fiende eller miniboss.

---

## 6. Kampanj, Fiender och Visuell Progression

Varje **5 runstenar** ger en tydlig visuell förvandling av hjälten (som syns både på kartan, i strid och på karaktärsskärmen) och låser upp nästa del av äventyret:

| Zon | Miljö | Vanliga fiender & hinder | Miniboss / Boss | Hjältens visuella uppgradering (vid 5 runstenar) |
| :--- | :--- | :--- | :--- | :--- |
| **Start** | Byns utkant | - | - | **Stadie 0:** Vanlig människa i enkel tunika och käpp. |
| **Zon 1** | Vildmarken | Vildsvin (Hogs/Boars), fällor (Traps) | **Giant Boar** | **Stadie 1 (5 runstenar):** Mörk huva/mantel + första glödande runstenen i handen. |
| **Zon 2** | Giftträsket & Grottorna | Slime Blobs, kladdfällor | **Giant Slime Blob** | **Stadie 2 (10 runstenar):** Runstav + svävande magiska runor runt kroppen. |
| **Zon 3** | Ljusets Utpost & Stad | Soldater, Präster, Royal Guards | **Shadow Control Team** (jättebuff rustningskrigare + kompisar) | **Stadie 3 (15 runstenar):** Skuggrustning, lysande ögon och kraftfull aura. |
| **Zon 4** | Ljusets Tempel | Elit-Royal Guards, Ljusfällor | **Ljusguden** (Slutboss) | **Stadie 4 (Slutform):** Mästare över den förbjudna magin! |

*(Utöver de 4 huvudzonerna kan sidovägar låsas upp med runstenar, t.ex. en extra svår skattgrotta eller specialhandlare.)*

---

## 7. Pedagogik och Vuxen-setup (Matte + Svenska, åk 1-3)

Innan spelet startar (eller i en enkel föräldrameny bakom en vuxenlås-fråga) kan den vuxne kryssa i precis vad barnet ska träna på just nu.

### Exempel på vuxenval
* **Matematik:**
  * Taluppfattning & tiokompisar (åk 1)
  * Addition & subtraktion 0-20 (med/utan tiotalsövergång)
  * Addition & subtraktion 0-100
  * Dubbelt / hälften & klockan (hel/halv/kvart)
  * Multiplikation (välj tabeller 1-10) & enkel division (åk 2-3)
* **Svenska:**
  * Ljud & ordavkodning: matcha ord med bild eller uppläst ljud (åk 1)
  * Läsförståelse i miniformat: korta ledtrådar (1-2 meningar) med 3 val
  * Stavning: bygg magiska runord med bokstavsbrickor (t.ex. dubbelteckning, sj-/tj-ljud, ng-ljud)
  * Ordkunskap: motsatsord, sammansatta ord, rätt ord i mening

### Smart fördelning mellan ämnena
* Om **både matte och svenska** är aktiverade:
  * **Matte** driver t.ex. attack- och skyddskort i strid (snabb huvudräkning = magikraft).
  * **Svenska** driver t.ex. fällor (läs ledtråden för att undvika fällan), runkistor (stava runordet för att öppna), präst-möten och kraftfulla "Runbesvärjelser".
* Om bara **ett ämne** är ikryssat används det i alla händelser.
* **Lässtöd:** All instruktionstext och alla frågor kan läsas upp med ett klick (eller automatiskt) så att även en åk 1-elev som läser långsamt hänger med i flödet.
* **Adaptivitet (enkelt men smart):** Uppgifter barnet svarar fel på hamnar i en liten "kom-ihåg-hög" och dyker upp igen några turer senare (som Bingels Boomerang-idé) så att man får revansch och befäster kunskapen.

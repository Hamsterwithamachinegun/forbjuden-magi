# Stilguide: Förbjuden Magi (Inlåst V2-stil)

## Grundstil
- **Referens:** `art/masters/hero_stage1.png` (V2: Kingdom Rush möter Warhammer Fantasy Battles).
- **Linjer & skuggning:** Tjocka, rena, jämna svarta konturer, tydlig 2-tons cel-shading, stark silhuett som fungerar både stort i strid och litet på kortkartan.
- **Karaktärsålder:** Huvudkaraktären är en vuxen man (lätt skäggstubb, bestämd blick, ca 4-4,5 huvuden hög).
- **Riktning:** Hjälten vänd snett åt **höger** (3/4 höger). Fiender och bossar vända snett åt **vänster** (3/4 vänster) så de står vända mot hjälten i strid.

## Inlåsta färgregler (Sonens beslut)
1. **Förbjuden magi = Glödande RÖD / karmosinröd:** All magi som spelaren använder (stavkristall, handflammor, svävande runor, runkistans lås, runstenar) ska glöda rött.
2. **Trolldrycker / potions = Glödande LILA:** Alla potionflaskor (bältet, shopen, brygdkort) ska ha lila vätska.
3. **Ljusgudens styrkor = Guld, vitt och blankt stål:** Skarp visuell kontrast mot hjältens mörka skuggkläder och röda magi.

## Hjältens utveckling (Visuell progression, Stadie 0-4)
Huvudkaraktären ska inte bara "bli större" eller få mer rustning: från **Stadie 3 och framåt** ska den förbjudna magin synligt börja förvandla honom med tydliga **skugg- och demondrag** (fortfarande i stilren, barnvänlig Kingdom Rush x Warhammer-stil).

- **Stadie 0 (`hero_stage0`, klar):** Vanlig människa i enkel resenärsklädsel och läderväska.
- **Stadie 1 (`hero_stage1`, klar):** *Runlärling*. Mörk mantel, lila brygder i bältet, första röda flammorna och stav.
- **Stadie 2 (`hero_stage2`, klar):** *Skuggmästare*. Mörk runrustning, röd kristallstav och röda runor.
- **Stadie 3 (`hero_stage3`, klar - Zon 3):** *Runherre* (första skugg-/demonförvandlingen: böjda obsidianhorn, glödande röda ögon, rökig skuggaura, askgrå runmärkta armar & klohandskar, lila brygder, röd kristallstav).
- **Stadie 4 (`hero_stage4`, klar - Zon 4):** *Skuggfurste* (full förvandling mot Ljusguden: stora obsidianhorn, trasiga rökiga skuggvingar med röd glöd i kanterna, halvring av 5 glödande röda runstenar, röd eldstav och lila brygder i bältet).

## Arbetsflöde för nya sprites
1. Generera nya bilder på helt platt solid magentabakgrund (`#FF00FF`) eller stark grön (`#00FF00` när motivet har lila brygder!), utan markskugga eller golv, med `art/masters/hero_stage1.png` (och `hero_stage3.png`) som stilreferens.
2. Kör friläggningsskriptet för att få ren 1024×1024 RGBA alpha-PNG + 512×512 WebP:
   ```bash
   python3 scripts/cutout_magenta.py path/to/raw.jpg art/masters/ny_sprite.png public/art/ny_sprite.webp
   ```
3. **Klara paket:** Hela kampanjen är komplett! Zon 1 (Utmarken), Zon 2 (Träsket), Zon 3 (Utposten), Zon 4 (Ljusets Tempel & slutbossen `boss_light_god`), **100% målade kortikoner** (`card_bolt`, `card_fire`, `card_storm`, `card_shield`, `card_cloak`, `card_mirror`, `card_potion`, `ui_runestone`) + **10 målade UI-ikoner** (`ui_card_back`, `ui_heart`, `ui_gold`, `ui_sword`, `ui_shield`, `ui_trophy`, `ui_lock`, `ui_cleared`, `ui_poison`, `ui_gear`).
4. **Framtida expansion:** Sci-Fi-läget *Bobs Gångergalax* (när skisserna på Bob & AI:n laddas upp).


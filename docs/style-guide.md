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
- **Stadie 3 (`hero_stage3`, Zon 3 - kommande Nano Banana):** *Runherre* (första skugg-/demonförvandlingen).
  - Mörka, böjda demonhorn som växer fram ur hjässan / hjälmkronan.
  - Glödande karmosinröda ögon och rökig svart-röd skuggaura runt axlar och trasig skuggmantel.
  - Askgrå/skuggfärgad hud på händer och underarmar med röda glödande runmärken och vassa klohandskar.
  - Lila potionflaskor i bältet + röd runklinga eller demonisk kristallstav.
- **Stadie 4 (`hero_stage4`, Zon 4 - slutform mot Ljusguden):** *Skuggfurste / Demonmästare* (full förvandling).
  - Stora obsidianhorn, trasiga rökiga skuggvingar med röd glöd i kanterna, svävande kroppshållning och en halvring av glödande röda runstenar bakom ryggen.

## Arbetsflöde för nya sprites (Zon 3-4)
1. Generera nya bilder på helt platt solid magentabakgrund (`#FF00FF`), utan markskugga eller golv, med `art/masters/hero_stage1.png` (och `hero_stage2.png` för Stadie 3-4) som stilreferens.
2. Kör friläggningsskriptet för att få ren 1024×1024 RGBA alpha-PNG + 384×384 WebP:
   ```bash
   python3 scripts/cutout_magenta.py path/to/raw.jpg art/masters/ny_sprite.png public/art/ny_sprite.webp
   ```
3. **Klara paket:** Zon 1 (komplett inkl. `tile_shop`, `ui_runestone`, bakgrund & 4 miljöbilder) + Zon 2 (komplett inkl. `hero_stage2`, `enemy_slime`, `enemy_toxic_slime`, `boss_giant_slime`, bakgrund & 2 träskmiljöer).
4. **Nästa Nano Banana-paket (Zon 3 Utposten, 8 bilder -> slå om `ZONE3_ART_READY = true`):**
   - `hero_stage3` (Runherre med tydliga skugg- och demondrag: horn, röda ögon, skuggaura, klohandskar)
   - `enemy_soldier`, `enemy_priest`, `enemy_royal_guard`, `boss_shadow_team`
   - `bg_zone3_tile`, `env_outpost_courtyard`, `env_shadow_gate`
5. **Önskat framöver:** Målade kortikoner i V2-stil + Zon 4 (`hero_stage4` full skugg-/demonform & slutbossen `boss_light_god`).


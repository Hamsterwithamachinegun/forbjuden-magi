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

## Arbetsflöde för nya sprites (Zon 2-4)
1. Generera nya bilder på helt platt solid magentabakgrund (`#FF00FF`), utan markskugga eller golv, med `art/masters/hero_stage1.png` som stilreferens.
2. Kör friläggningsskriptet för att få ren 1024×1024 RGBA alpha-PNG + 384×384 WebP:
   ```bash
   python3 scripts/cutout_magenta.py path/to/raw.jpg art/masters/ny_sprite.png public/art/ny_sprite.webp
   ```
3. Kvar att generera i Zon 1: Smugglarshopen (`tile_shop`) och Röd Runsten (`ui_runestone`).
4. Nästa paket (Zon 2 Träsket): `hero_stage2`, `enemy_slime`, `boss_giant_slime`, `tile_swamp_trap`.

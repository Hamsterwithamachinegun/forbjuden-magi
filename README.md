# Förbjuden Magi

Ett gamifierat pedagogiskt kortspel för låg- och mellanstadiet (fokus åk 1-3) som kombinerar matematik och svenska med ett mörkt men barnvänligt fantasyäventyr.

## Spelidé
Du börjar som en vanlig människa som trotsar **Ljusgudens** förbud mot magi. Utforska en kortkarta, vinn taktiska kortstrider med attack- och skyddskort, samla **5 runstenar** för synliga uppgraderingar av karaktären, handla i Smugglarshopen och besegra minibossarna på vägen mot Ljusguden själv.

## Spela lokalt
```bash
npm install
npm run dev
```

## Bygg och testa
```bash
npm test
npm run build
```

## Projektstruktur
- `src/pedagogy/`: True-random mattegenerator (0-20, 0-100, okänd term, gånger/division, klockan, dubbelt/hälften, story-matte) och 80+ svensk-uppgifter (läsa & förstå, stavning/runord, motsatser & sammansatta ord).
- `src/game/`: Kortlek, shop, fiender, 4x4-kortkarta, stridsmotor och sparat vuxenläge (`localStorage`).
- `src/audio/`: Syntetiska ljudeffekter (Web Audio API) och svensk uppläsning (SpeechSynthesis).
- `src/ui/` & `src/styles/`: Responsivt gränssnitt för iPad och dator.
- `public/art/`: Optimerade transparenta spelsprites (WebP RGBA) för blixtsnabb laddning.
- `art/masters/`: Högupplösta 1024×1024 RGBA alpha-PNG-original.
- `docs/`: [Spelkoncept & roadmap](docs/spelkoncept.md), [Omvärldsanalys](docs/omvarldsanalys.md) och [Stilguide](docs/style-guide.md).
- `scripts/`: Verktyg för friläggning av nya sprites (`cutout_magenta.py`) och automattest av pedagogikmotorn.

## Backlog (framtida spår)
- Zon 2 (Träsket: Slime Blobs + Giant Slime Blob), Zon 3 (Utposten: Soldater, Präster, Royal Guards + Shadow Control Team) och Zon 4 (Ljusets Tempel: Ljusguden).
- Eventuell portning/expansion till Godot 4 i framtiden (samtliga 1024×1024 alpha-PNG-original sparas redo i `art/masters/`).

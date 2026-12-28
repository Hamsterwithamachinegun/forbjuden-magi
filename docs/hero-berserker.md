# Hjälte 2: Bestkämpen (Kaos-pugilist / Bärsärk)

Designplan och bildspecifikation för spelbar karaktär nr 2 i *Förbjuden Magi*.

## 1. Karaktärsidé & visuell mutation (Nivå 0 till 4)

En musklig, argsint och rå mänsklig slagskämpe (pugilist) som jagar förbjuden kaoskraft för att krossa Ljusguden. För varje 5 röda runstenar muterar kroppen allt mer mot en Warhammer/Khorne-inspirerad bestkämpe (i vår barnvänliga *Kingdom Rush × Warhammer Fantasy*-stil med tjocka mörka konturer och varma mässings- och karmosinröda toner):

| Stadie | Titel | Visuell förändring | Passiv kraft |
| --- | --- | --- | --- |
| **0 (Start)** | **Järnnäve** | Musklig, ondskefull mänsklig pugilist med lindade nävar, järnknogar, ärr och trasig mörk mantel. | **Vrede:** +1 Vrede vid träff OCH +1 Vrede varje gång du tar skada av en fiende. |
| **1 (Zon 1)** | **Runboksare** | Tunga mässingsringar på armarna, glödande röda knogrunor och taggig axelplåt. | Nytt kort: **Mässings-kombo** (1-2-slag, 5+5 skada genom sköld). |
| **2 (Zon 2)** | **Besthand** | Höger hand & underarm har muterat till en enorm röd-svart demonklo med benplattor och mässingskedja. | **Bestglöd:** Varje gång du gör 6+ skada läker besthanden automatiskt **+2 HP**! + kortet **Besthandens Riv**. |
| **3 (Zon 3)** | **Halv-best** | Halva kroppen (höger axel, bröst & halva ansiktet) muterad till röd kaosbest med krökt horn och mässingspansar. | **Kaosvrede:** När du tar skada av en fiende får du **+2 Vrede** (dubbelt så snabbt!) + kortet **Kaos-kontring**. |
| **4 (Zon 4)** | **Bestfurste** | Full kaosbest-kämpe med två gigantiska mässingsskodda bestnävar, hornkrona och brinnande röd aura. | **Bestvrål** krossar sköld helt och läker **+6 HP**! + kortet **Bestfurstens Dom** (9+9 skada). |

---

## 2. Unik spelstil (kontrast mot Skuggmagikern)

- **Mer HP, lättare sköldar:** Startar med **28 HP** i Zon 1 (mot Magikerns 20 HP), och växer upp mot 46–54+ HP i Zon 4.
- **Vrede-mätare (0–4):**
  - Laddas **+1 Vrede** vid varje rätt svar/träff.
  - Laddas **+1 Vrede** (och **+2 Vrede** från Stadie 3!) varje gång fienden gör HP-skada på dig. Spelaren behöver alltså *inte* svara fel för att få Vrede: att välja tunga anfallskort och ta fiendens motattack i bröstet laddar Vrede blixtsnabbt!
  - Vid **4/4 Vrede** kan spelaren släppa lös **BESTVRÅL!** gratis på sin tur: krossar fiendens sköld, gör massiv skada (`14 + stadie×2 + bonus`) och läker `+4 HP` (`+6 HP` i Stadie 4).
- **1-2-Kombo (Dubbelslag):** Signaturkort där spelaren svarar på **två snabba, lätta frågor i rad** (Slag 1 = Vänster näve, Slag 2 = Höger bestklo) för dubbel träff.
- **Mot-smäll (Kontring):** I stället för passiva storsköldar har Bestkämpen kort som ger liten sköld (+2/+3) men slår tillbaka 4–8 skada rakt på fienden så fort fienden anfaller!

---

## 3. Nano Banana V2-bildspecifikation (5 sprites, 1:1 transparent)

Stil: *Kingdom Rush meets Warhammer Fantasy Battles*, vuxen musklig stiliserad karaktär, tjocka skarpa bläckkonturer, varm mörk fantasy-palett, röd kaosglöd, mässing och mörkt järn. Enhetlig magenta `#FF00FF` bakgrund för ren utskärning till `public/art/hero_berserker_stage0..4.webp`.

1. **`public/art/hero_berserker_stage0.webp` (Järnnäve)**
   - Adult muscular dark-fantasy human male pugilist/brawler in Kingdom Rush cartoon game art style with Warhammer Fantasy grit. Fierce villainous scowl, short dark spiky hair, scarred cheek, dark weathered tattered cloak over bare muscular arms, leather hand wraps with spiked iron knuckles, dark leather belt with brass buckle, heavy iron boots, fighting stance with fists raised. Solid flat #FF00FF magenta background.
2. **`public/art/hero_berserker_stage1.webp` (Runboksare)**
   - Same adult muscular dark-fantasy human pugilist upgraded: heavy spiked iron-and-brass shoulder pauldron, thick brass bracers and arm rings, fists glowing intensely crimson-red with carved forbidden chaos runes on his iron gauntlets, darker crimson-trimmed cloak, menacing grin, red energy sparks around knuckles. Solid flat #FF00FF magenta background.
3. **`public/art/hero_berserker_stage2.webp` (Besthand)**
   - Same adult muscular dark-fantasy pugilist mid-mutation (Khorne-inspired): his right arm and hand have mutated into a huge hulking crimson-red and black demonic beast claw with thick jagged bone armor plates, sharp black talons, glowing crimson veins and a heavy brass chain wrapped around the wrist. His left arm, torso, and head are still fierce human fighter with brass shoulder guard. Solid flat #FF00FF magenta background.
4. **`public/art/hero_berserker_stage3.webp` (Halv-best)**
   - Same adult dark-fantasy chaos brawler half-mutated (Khorne-inspired): the entire right half of his body, chest, shoulder, and right side of his face have transformed into a muscular crimson demonic beast with a large curved black horn, glowing yellow demon eye, jagged dark bone spikes, and ornate brass chaos armor plates; the left half remains scarred human skin with wrapped iron fist. Glowing crimson energy aura. Solid flat #FF00FF magenta background.
5. **`public/art/hero_berserker_stage4.webp` (Bestfurste)**
   - Final evolution Chaos Beast Champion (Khorne-inspired Warhammer x Kingdom Rush): towering muscular crimson-skinned demonic brawler with TWO massive jagged demon fists bound in heavy brass rune-chains, twin grand curved black horns forming a crown, ornate spiked dark-iron and brass pauldrons, glowing yellow eyes, tattered black-crimson war cloak, blazing crimson chaos fire aura around both fists. Kid-friendly cartoon proportions, crisp dark ink outlines. Solid flat #FF00FF magenta background.

---

## 4. Aktivering när Nano Banana-bilderna är ritade

Växla `BERSERKER_ART_READY = true` i `src/game/data.ts` när de 5 WebP-filerna ligger i `public/art/`.

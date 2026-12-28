# Planering: Fiendefraktioner, Alver & Roguelike-bossar

Denna plan beskriver hur vi gör varje fiendefraktion taktiskt unik för en 8-åring och lägger till **Alver** samt **slumpade alternativa bossar per zon** (så varje nytt försök känns som en riktig roguelike).

---

## 1. Ge befintliga fraktioner varsitt unikt knep (1 tydlig regel per fraktion)

Varje fiende visar en tydlig ikon-bricka i arenan så barnet ser direkt hur den beter sig:

| Fraktion | Zon | Unikt knep (Passiv regel) | Hur spelaren överlistar den |
| --- | --- | --- | --- |
| **Vildsvin & Galtar** | Zon 1 | **Vildsvins-ilska:** Under 50% HP blir galten rasande (`+2 skada` på attacker, slutar skölda sig). | Spara ditt starkaste kort eller din superkraft för att fälla den snabbt när den når halva HP! |
| **Slime Blobs** | Zon 2 | **Klibbigt Slem:** Om slemmet träffar utan att blockas tappar du `-1` på nästa sköld. **Giant Slime** klyver fram `+6` Slem-sköld vid 50% HP. | Eld-kort smälter bort slemsköl­den direkt (+2 svaghet) och Pestskelett/Röta struntar i slemmet! |
| **Ljusets Armé** *(Soldater, Präster, Royal Guards)* | Zon 3 | **Sköldstöt:** Har fienden Sköld kvar när den anfaller gör den `+2` extra skada! | Krossa skölden först med Blixt, Järnslag, Bestvrål eller Röta. |
| **Ljusets Tempel** *(Tempelriddare, Solänglar, Inkvisitorer)* | Zon 4 | **Inkvisitorns Förbud:** Kan låsa **1 av dina 3 kort** med ett gyllene hänglås i 1 tur! **Solänglar** får en Solbarriär som halverar 1 träff. | Tvingar fram roliga val mellan dina andra 2 kort (eller spräck Solbarriären med 1-2-Kombo / Pestskelett!). |

---

## 2. Ny fraktion: Alver (Skogsalver & Solalver i Ljusgudens tjänst)

Stolta, blixtsnabba alver i *Warhammer x Kingdom Rush*-stil som vaktar skogen och templet åt Ljusguden och hatar förbjuden magi!

### Alv-fiender (blandas in i Zon 1–4)
1. **Alv-bågskytt** *(Zon 1 & 2)*:
   - **Knep: `Dubbelpil (2x)`** – Skjuter två snabba pilar (`3 + 3 skada`).
   - *Taktik:* Extra kul för Bestkämpens **Mot-smäll** och Skuggmagikerns sköldar.
2. **Alv-svärdsdansare** *(Zon 2 & 3)*:
   - **Knep: `Undvika (💨)`** – Börjar varannan tur med **1 Undvika**: din första vanliga attack swishar förbi (`"SWISH! UNDVEK!"`), men **1-2-Kombo** (slag 2 träffar!), **Pestskelett**, **Röta**, **Mot-smäll** och **Supermagi** bryter igenom direkt!
3. **Skogs-druid (Alv)** *(Zon 2 & 3)*:
   - **Knep: `Taggsköld`** – Lägger `+5` taggiga rankor runt sig; slår du med vanlig attack utan Blixt/Eld får du 1 taggskada.
4. **Solalv-klingmästare** *(Zon 4)*:
   - Elitalv i gyllene-vit rustning med både `Undvika` och `Dubbelhugg` (`5 + 5 skada`).

### Bonusidé för senare fraktion (Zon 3/4): **Run-dvärgar & Ång-golems**
- Tunga plåtsköldar + bygger små **Kanoner** som räknar ner `3 -> 2 -> 1 -> KABOOM!` om man inte sänker dem i tid.

---

## 3. Roguelike-variation: 2 olika Bossar per zon!

Precis som i *Slay the Spire* slumpar spelet **1 av 2 bossar** när en ny zonkarta skapas. Bossen syns direkt på bossrutan nere till höger så barnet kan anpassa kortköpen i Smugglarshopen efter *just den bossen*!

| Zon | Boss A (Finns idag) | Boss B (NY Roguelike-boss!) | Boss B:s signaturknep & komisk seriebild |
| --- | --- | --- | --- |
| **Zon 1: Utmarken** | **GIANT BOAR** | **SKOGSALV-DROTTNINGEN SYLVANA** | `Undvika`, `Dubbelpil` & laddar **`PILREGN!`**. *Seriebild:* Intrasslad i sin egen bågsträng på en trädgren med X-ögon och en liten ekorre som stjäl hennes pilkoger! |
| **Zon 2: Träsket** | **GIANT SLIME BLOB** | **ROTKUNGEN (Träsk-Ent)** | Enorm mossig trädjätte med `Taggsköld`, helande rötter & laddar **`ROT-KROSS!`**. Svag mot Eld & Röta! *Seriebild:* En liten yrvaken stubbe med X-ögon och glada fåglar som bygger bo uppe på stubben! |
| **Zon 3: Utposten** | **SHADOW CONTROL TEAM** | **SOLALV-FURSTEN AURELION** | Blixtsnabb elit-alv med `Undvika`, `Dubbelklinga` & laddar **`STJÄRNFALL!`**. *Seriebild:* Sitter yr i en hög av glänsande fjädrar med sina två svärd korsade som en knut och X-ögon! |
| **Zon 4: Ljusets Tempel** | **LJUSGUDEN** *(Alltid stor finalboss!)* | *(Valfritt: Ljusguden får 2 unika "humör"/faser vid 50% HP!)* | Vid 50% HP byter Ljusguden från `Solsköld` till `Vredgad Sol` med kraftigare ljusblixtar. |

### Seriealbumet växer!
- När Boss B läggs till utökas **Seriealbumet** från `4` till **`7` komiska boss-seriebilder** (alla helt hjältefria så alla 3+ hjältar fungerar ihop med dem!).

---

## 4. Rekommenderad byggordning

1. **Steg 1 (Kod nu, ingen bildkvot krävs):** Lägg in de unika **fraktionsknepen** på alla existerande fiender (Vildsvins-ilska, Slem-klibb, Sköldstöt, Inkvisitorns Kortlås) så striderna direkt blir ännu roligare och mer taktiska!
2. **Steg 2 (Kod nu + SVG-platshållare):** Lägg in **Alv-fraktionen** (`Alv-bågskytt`, `Alv-svärdsdansare`, `Alv-druid`) + **slumpade Boss B** per zon (`Sylvana`, `Rotkungen`, `Aurelion`) med tydliga ikon-knep (`Undvika`, `2x Pil`, `Taggsköld`).
3. **Steg 3 (Lördag 2 jan+ när Nano Banana är tillbaka):** Prioritera bilderna i vågor:
   - *Våg 1:* V3 RPG-kartunderlag (4 st) + Boss-seriebilder (4 st).
   - *Våg 2:* Bestkämpen (5 st) + Pestnekromantikern & Pestskelett (6 st).
   - *Våg 3:* Alver & Boss B (6 st).

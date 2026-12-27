import type { AdultSettings, Question, ZoneId } from '../types';
import { generateMirrorLetterQuestion } from './mirrorLetters';
import { pickOne, randFloat, shuffle } from './rng';

interface SwedishItem {
  prompt: string;
  choices: string[];
  answer: string;
  topic: string;
  zone?: ZoneId;
}

export const SV_READING: SwedishItem[] = [
  { prompt: 'Du hör djupa grymtanden bakom busken och ser spår i leran. Vilket djur gömmer sig där?', choices: ['Vildsvin', 'Örn', 'Fisk', 'Uggla'], answer: 'Vildsvin', topic: 'Läsa & förstå' },
  { prompt: 'Smugglaren visar tre lila flaskor på en bänk. Den mittersta har en spricka i glaset. Vilken flaska ska du INTE ta?', choices: ['Den mittersta', 'Den vänstra', 'Den högra', 'Alla tre'], answer: 'Den mittersta', topic: 'Läsa & förstå' },
  { prompt: 'Stigen till vänster är full av vassa taggar. Stigen till höger är helt fri. Vilken stig väljer du?', choices: ['Stigen till höger', 'Stigen till vänster', 'Ingen stig', 'Klättra i trädet'], answer: 'Stigen till höger', topic: 'Läsa & förstå' },
  { prompt: 'På en gammal träskylt står det: "Rör aldrig den röda spaken!" Vad ska du INTE göra?', choices: ['Dra i röda spaken', 'Gå förbi skylten', 'Läsa texten', 'Stanna och titta'], answer: 'Dra i röda spaken', topic: 'Läsa & förstå' },
  { prompt: 'Ljusvakterna vaktar bron hela dagen när solen lyser. På natten sover de i tornet. När är det bäst att smyga över bron?', choices: ['På natten', 'Mitt på dagen', 'På morgonen', 'Till lunch'], answer: 'På natten', topic: 'Läsa & förstå' },
  { prompt: 'Ett stort vildsvin sover djupt bakom en sten. Bredvid nosen ligger en glödande röd nyckel. Vad ligger vid nosen?', choices: ['En röd nyckel', 'En gul hjälm', 'En lila sko', 'Ett svärd'], answer: 'En röd nyckel', topic: 'Läsa & förstå' },
  { prompt: 'Ljusvaktens lykta lyser upp hela vägen. Men under eken är det kolsvart. Var är det bäst att gömma sig?', choices: ['Under eken', 'Mitt på vägen', 'Framför lyktan', 'På bron'], answer: 'Under eken', topic: 'Läsa & förstå' },
  { prompt: 'Du hittar en lila flaska i gräset. På lappen står det: "Drick när du är skadad för att bli frisk." Vad gör flaskan?', choices: ['Ger mer liv', 'Gör dig trött', 'Tänder en eld', 'Öppnar en port'], answer: 'Ger mer liv', topic: 'Läsa & förstå' },
  { prompt: 'Skattkartan säger: "Gå förbi bäcken och sväng mot det höga berget." Vad ska du leta efter?', choices: ['Det höga berget', 'En liten båt', 'En sandstrand', 'En öken'], answer: 'Det höga berget', topic: 'Läsa & förstå' },
  { prompt: 'En uggla hoar två gånger från granen. Det betyder att en fiende är nära. Vad gör du nu?', choices: ['Gör dig redo för strid', 'Lägger dig och sover', 'Kastar bort din stav', 'Tänder en stor festeld'], answer: 'Gör dig redo för strid', topic: 'Läsa & förstå' },
  { prompt: 'Pansargalten har tjockt järn på ryggen, men inget skydd på magen. Var gör din magi mest skada?', choices: ['På magen', 'På järnryggen', 'På hornen', 'I luften'], answer: 'På magen', topic: 'Läsa & förstå' },
  { prompt: 'Fällan ligger gömd under gula höstlöv på stigen. Var behöver du titta när du går framåt?', choices: ['Ner på stigen', 'Upp mot molnen', 'Bakåt hela tiden', 'Blunda hårt'], answer: 'Ner på stigen', topic: 'Läsa & förstå' },
  { prompt: 'På kistan finns två knappar: en rund sol och en vass runa. Lappen säger: "Tryck på det som vakterna hatar." Vilken trycker du på?', choices: ['Den vassa runan', 'Den runda solen', 'Ingen knapp', 'Låset'], answer: 'Den vassa runan', topic: 'Läsa & förstå' },
  { prompt: 'Regnet öser ner och marken blir hal. Din skuggmantel håller dig torr. Vad skyddar dig mot regnet?', choices: ['Skuggmanteln', 'Staven', 'Nyckeln', 'Guldmynten'], answer: 'Skuggmanteln', topic: 'Läsa & förstå' },
  { prompt: 'I bäcken blänker något runt och gult mellan stenarna. Du plockar upp det och lägger det i börsen. Vad hittade du?', choices: ['Ett guldmynt', 'En grankotte', 'En groda', 'En pinne'], answer: 'Ett guldmynt', topic: 'Läsa & förstå' },
  { prompt: 'Bron av trä knakar högt när du sätter foten på den. Flera plankor är murkna och trasiga. Varför är bron farlig?', choices: ['Den kan gå sönder', 'Den är för mjuk', 'Den är för kall', 'Den lyser för starkt'], answer: 'Den kan gå sönder', topic: 'Läsa & förstå' },
  { prompt: 'Vilket ord passar bäst i meningen? "Galten rusade ___ genom den mörka skogen."', choices: ['snabbt', 'fyrkantigt', 'surt', 'randigt'], answer: 'snabbt', topic: 'Läsa & förstå' },
  { prompt: 'Vilket ord passar bäst i meningen? "Den röda stenen ___ starkt i mörkret."', choices: ['lyser', 'simmar', 'äter', 'sover'], answer: 'lyser', topic: 'Läsa & förstå' },
  { prompt: 'Vilket ord betyder samma sak som "jättestor"?', choices: ['Enorm', 'Pytteliten', 'Tyst', 'Snäll'], answer: 'Enorm', topic: 'Läsa & förstå' },
  { prompt: 'Vilket ord betyder nästan samma sak som "modig"?', choices: ['Tapper', 'Rädd', 'Trött', 'Smal'], answer: 'Tapper', topic: 'Läsa & förstå' },
  { prompt: 'Vilket ord betyder något man använder för att skydda sig i strid?', choices: ['Sköld', 'Kudde', 'Penna', 'Äpple'], answer: 'Sköld', topic: 'Läsa & förstå' },
  { prompt: 'En gammal lapp i lägret säger: "Möt mig vid elden innan månen går ner." Var ska ni träffas?', choices: ['Vid elden', 'I vattnet', 'På månen', 'I en grotta'], answer: 'Vid elden', topic: 'Läsa & förstå' },
  { prompt: 'Spejaren tappar sin tunga hjälm i leran när han springer efter dig. Nu har han inget skydd på huvudet. Vad tappade han?', choices: ['Sin hjälm', 'Sin häst', 'Sin bok', 'Sin mat'], answer: 'Sin hjälm', topic: 'Läsa & förstå' },
  { prompt: 'Det finns tre dörrar i berget. Bakom dörr ett hörs vatten. Bakom dörr två hörs vildsvin. Dörr tre är tyst. Vilken dörr är lugnast?', choices: ['Dörr tre', 'Dörr ett', 'Dörr två', 'Alla dörrar'], answer: 'Dörr tre', topic: 'Läsa & förstå' },
  { prompt: 'Smugglaren har glömt sin lykta, så han ser knappt sina mynt i mörkret. Vad saknar han?', choices: ['Ljus', 'Vatten', 'Snö', 'Skor'], answer: 'Ljus', topic: 'Läsa & förstå' },
  { prompt: 'Vilket av orden är INTE ett vapen eller skydd?', choices: ['Kudde', 'Svärd', 'Sköld', 'Spjut'], answer: 'Kudde', topic: 'Läsa & förstå' },
  // Zon 2: Giftträsket & Slemgrottan
  { prompt: 'I Giftträsket bubblar den gröna pölen högt. Bredvid ligger stadiga stenar som bildar en torr väg. Var ska du sätta fötterna?', choices: ['På stenarna', 'I den gröna pölen', 'I djupa leran', 'På ett löv'], answer: 'På stenarna', topic: 'Läsa & förstå', zone: 2 },
  { prompt: 'En Slime Blob har svalt en glänsande dolk. Den syns tydligt genom den gröna magen. Varför kan man se dolken?', choices: ['Slemmet är genomskinligt', 'Dolken flyger ovanför', 'Slime Blob har en ficka', 'Magen är av trä'], answer: 'Slemmet är genomskinligt', topic: 'Läsa & förstå', zone: 2 },
  { prompt: 'Giftig Slime har vassa kristaller på ryggen, men tål inte het röd eld. Vilket kort passar bäst mot den?', choices: ['Ett eldkort', 'En isbit', 'Ett träsvärd', 'En snöboll'], answer: 'Ett eldkort', topic: 'Läsa & förstå', zone: 2 },
  { prompt: 'Dimman i träsket ligger så tät att du knappt ser dina stövlar. Men din röda kristallstav lyser upp stigen framför dig. Vad hjälper dig att se?', choices: ['Kristallstaven', 'Dimman', 'Stövlarna', 'Ett träd'], answer: 'Kristallstaven', topic: 'Läsa & förstå', zone: 2 },
  { prompt: 'På grottväggen står en varning: "Kliva aldrig i gröna vattenfall, det fräter på skorna!" Vad ska du INTE göra?', choices: ['Gå i gröna vattenfallet', 'Läsa varningen', 'Tända en fackla', 'Hålla i staven'], answer: 'Gå i gröna vattenfallet', topic: 'Läsa & förstå', zone: 2 },
  { prompt: 'Giant Slime Blob skakar och drar ihop sig innan en Syra-tsunami. Då vet du att en jätteattack kommer snart. Vad är smart att göra?', choices: ['Förbereda skydd eller bryta den', 'Stå helt stilla och blunda', 'Slänga bort skölden', 'Ta av rustningen'], answer: 'Förbereda skydd eller bryta den', topic: 'Läsa & förstå', zone: 2 },
  { prompt: 'Smugglaren i träsket har gömt sin båt under hängande mossa så vakterna inte ska hitta den. Varför täckte han båten?', choices: ['För att gömma den', 'För att måla den röd', 'För att sova i den', 'För att göra den tung'], answer: 'För att gömma den', topic: 'Läsa & förstå', zone: 2 },
  { prompt: 'I Slemgrottan droppar kallt vatten från taket och facklorna fladdrar. Vilket ord passar bäst i meningen? "Grottan är mörk och ___."', choices: ['fuktig', 'randig', 'söt', 'fyrkantig'], answer: 'fuktig', topic: 'Läsa & förstå', zone: 2 },
  { prompt: 'En Träskvakt tappar sin gyllene sköld i gyttjan och får inte upp den igen. Vad har hänt med skölden?', choices: ['Den fastnade i leran', 'Den flög iväg', 'Den blev till guldmynt', 'Den försvann i himlen'], answer: 'Den fastnade i leran', topic: 'Läsa & förstå', zone: 2 },
  { prompt: 'Vilket ord betyder nästan samma sak som "giftig"?', choices: ['Farlig att äta', 'Jättegod', 'Mjuk och varm', 'Helt osynlig'], answer: 'Farlig att äta', topic: 'Läsa & förstå', zone: 2 },
  // Zon 3: Utposten & Shadow Control Team
  { prompt: 'Ljussoldaterna marscherar i raka rader framför Utpostens järnport. En soldat har tappat sitt spjut. Vad saknar han?', choices: ['Sitt spjut', 'Sin häst', 'Sin bok', 'Sin karta'], answer: 'Sitt spjut', topic: 'Läsa & förstå', zone: 3 },
  { prompt: 'Ljusprästen lyfter sin gyllene stav och börjar hela sina sår i striden. Vad händer om du låter honom fortsätta?', choices: ['Han får tillbaka liv', 'Han somnar direkt', 'Han tappar sin stav', 'Han ger dig guld'], answer: 'Han får tillbaka liv', topic: 'Läsa & förstå', zone: 3 },
  { prompt: 'Royal Guard bär en tjock gyllene sköld som stoppar vanliga slag. Men en röd blixt går rakt igenom sköldar. Vilket kort är smartast?', choices: ['Ett blixtkort', 'En träpinne', 'En snöboll', 'En kudde'], answer: 'Ett blixtkort', topic: 'Läsa & förstå', zone: 3 },
  { prompt: 'Shadow Control Team är jättebuff och bär mörk rustning för att fånga magiker. Vad är deras uppdrag?', choices: ['Att stoppa magiker', 'Att baka bröd', 'Att mata vildsvin', 'Att sälja brygder'], answer: 'Att stoppa magiker', topic: 'Läsa & förstå', zone: 3 },
  { prompt: 'På Utpostens mur finns en lapp: "Släck aldrig facklorna, annars kan Runherren smyga in i mörkret!" Vad är vakterna rädda för?', choices: ['Att Runherren smyger in', 'Att det börjar regna', 'Att muren blir grön', 'Att solen försvinner'], answer: 'Att Runherren smyger in', topic: 'Läsa & förstå', zone: 3 },
  { prompt: 'Framför fästningen står tre torn. Det vänstra har en gul flagga, det mittersta har en röd flagga och det högra saknar flagga. Vilket torn har en röd flagga?', choices: ['Det mittersta', 'Det vänstra', 'Det högra', 'Alla tre'], answer: 'Det mittersta', topic: 'Läsa & förstå', zone: 3 },
  { prompt: 'Inne i vapenförrådet hittar du två kistor. På den stora står det "FÄLLA!" och på den lilla står det "GULD". Vilken kista ska du INTE öppna?', choices: ['Den stora', 'Den lilla', 'Ingen kista', 'Låset'], answer: 'Den stora', topic: 'Läsa & förstå', zone: 3 },
  { prompt: 'Vilket ord passar bäst i meningen? "Runherrens röda blixt slog ___ genom muren."', choices: ['hårt', 'sött', 'mjukt', 'randigt'], answer: 'hårt', topic: 'Läsa & förstå', zone: 3 },
  // Zon 4: Ljusets Tempel & Slutbossen Ljusguden
  { prompt: 'Tempelriddaren håller upp sin stora gyllene solsköld framför sig. Vilket kort går rakt igenom sköldar?', choices: ['Ett blixtkort', 'En träpinne', 'En kudde', 'Ett äpple'], answer: 'Ett blixtkort', topic: 'Läsa & förstå', zone: 4 },
  { prompt: 'Solängeln lyfter sin lysande kula för att hela sina egna sår i striden. Vad händer om du väntar för länge?', choices: ['Solängeln får mer liv', 'Solängeln ger dig guld', 'Solängeln somnar', 'Templet försvinner'], answer: 'Solängeln får mer liv', topic: 'Läsa & förstå', zone: 4 },
  { prompt: 'Inne i Ljusets Tempel finns tre gyllene portar. Den vänstra är låst, den mittersta har fällor och den högra leder till Ljusguden. Vilken port leder till slutbossen?', choices: ['Den högra', 'Den vänstra', 'Den mittersta', 'Ingen port'], answer: 'Den högra', topic: 'Läsa & förstå', zone: 4 },
  { prompt: 'Ärkeinkvisitorn ropar: "All magi är förbjuden i detta tempel!" Vad vill Ärkeinkvisitorn göra?', choices: ['Stoppa din magi', 'Lära dig trolla', 'Baka en tårta', 'Ge dig en skatt'], answer: 'Stoppa din magi', topic: 'Läsa & förstå', zone: 4 },
  { prompt: 'När du samlat 5 röda runstenar i templet växer mörka vingar ut på din rygg. Vad heter din mäktigaste form?', choices: ['Skuggfurste', 'Vildsvin', 'Träskvakt', 'Smugglare'], answer: 'Skuggfurste', topic: 'Läsa & förstå', zone: 4 },
  { prompt: 'Ljusguden flyger högt upp med sina fyra vingar och börjar ladda upp LJUSDOMEN. Vad måste du göra för att avbryta den?', choices: ['Svara rätt på två snabba frågor', 'Lägga ner din stav', 'Springa ut ur spelet', 'Blunda hårt'], answer: 'Svara rätt på två snabba frågor', topic: 'Läsa & förstå', zone: 4 },
  { prompt: 'På marmorgolvet i templet glittrar en lila Evighetsbrygd. Den ger liv, sköld och botar gift. Vad gör brygden INTE?', choices: ['Gör dig förgiftad', 'Ger dig mer liv', 'Ger dig sköld', 'Botar gift'], answer: 'Gör dig förgiftad', topic: 'Läsa & förstå', zone: 4 },
  { prompt: 'Vilket ord passar bäst i meningen? "Skuggfurstens mörka vingar flaxade ___ genom templet."', choices: ['kraftfullt', 'fyrkantigt', 'surt', 'blött'], answer: 'kraftfullt', topic: 'Läsa & förstå', zone: 4 }
];

export const SV_SPELLING: SwedishItem[] = [
  { prompt: 'Hur stavas det mörka där man kan gömma sig? (SKUG...)', choices: ['skugga', 'skuga', 'skugg', 'sjuga'], answer: 'skugga', topic: 'Stavning' },
  { prompt: 'Välj rätt stavning för saken med vassa tänder i skogen:', choices: ['fälla', 'fäla', 'fella', 'fälaa'], answer: 'fälla', topic: 'Stavning' },
  { prompt: 'Hur stavas det som skyddar riddaren i strid?', choices: ['sköld', 'sjöld', 'tjöld', 'skold'], answer: 'sköld', topic: 'Stavning' },
  { prompt: 'Välj rätt stavning på det som glittrar på natthimlen:', choices: ['stjärna', 'skjärna', 'tjärna', 'stärna'], answer: 'stjärna', topic: 'Stavning' },
  { prompt: 'Hur stavas ordet för någon som smyger och stjäl guld?', choices: ['tjuv', 'sjuv', 'kuv', 'chuv'], answer: 'tjuv', topic: 'Stavning' },
  { prompt: 'Välj rätt stavning på Ljusgudens stora borg:', choices: ['slott', 'slot', 'slått', 'slottet-t'], answer: 'slott', topic: 'Stavning' },
  { prompt: 'Hur stavas det som rinner i skogsbäcken?', choices: ['vatten', 'vaten', 'vattenn', 'watten'], answer: 'vatten', topic: 'Stavning' },
  { prompt: 'Välj rätt stavning: "Vildsvinet ___ över den stora stocken."', choices: ['hoppar', 'hopar', 'håppar', 'hoparr'], answer: 'hoppar', topic: 'Stavning' },
  { prompt: 'Hur stavas varelsen som bor under bron?', choices: ['troll', 'trol', 'tråll', 'trull'], answer: 'troll', topic: 'Stavning' },
  { prompt: 'Välj rätt stavning på den som bär krona:', choices: ['kung', 'kugn', 'kong', 'kungk'], answer: 'kung', topic: 'Stavning' },
  { prompt: 'Hur stavas ordet när man springer fort?', choices: ['snabb', 'snab', 'snapp', 'snabbb'], answer: 'snabb', topic: 'Stavning' },
  { prompt: 'Välj rätt stavning för elden i din hand:', choices: ['flamma', 'flama', 'flammm', 'flåmma'], answer: 'flamma', topic: 'Stavning' },
  { prompt: 'Hur stavas krigaren i glänsande rustning?', choices: ['riddare', 'ridare', 'riddarre', 'ritare'], answer: 'riddare', topic: 'Stavning' },
  { prompt: 'Välj rätt stavning på det som låser upp kistan:', choices: ['nyckel', 'nykel', 'nyckell', 'nukel'], answer: 'nyckel', topic: 'Stavning' },
  { prompt: 'Hur stavas det som lyser upp en mörk grotta?', choices: ['fackla', 'fakla', 'facklla', 'fagla'], answer: 'fackla', topic: 'Stavning' },
  { prompt: 'Välj rätt stavning: "Pansargalten har ___ järnplåtar."', choices: ['tjocka', 'sjocka', 'kocka', 'tjoka'], answer: 'tjocka', topic: 'Stavning' },
  { prompt: 'Hur stavas vattnet som är större än en bäck?', choices: ['sjö', 'skö', 'tjo', 'sjo'], answer: 'sjö', topic: 'Stavning' },
  { prompt: 'Välj rätt stavning på talet efter nitton:', choices: ['tjugo', 'sjugo', 'kugo', 'tjuggo'], answer: 'tjugo', topic: 'Stavning' },
  { prompt: 'Vilka bokstäver saknas i runordet?   S K U _ _ A', choices: ['GG', 'G', 'KK', 'KJ'], answer: 'GG', topic: 'Runstavning' },
  { prompt: 'Vilka bokstäver saknas i runordet?   R I _ _ A R E', choices: ['DD', 'D', 'TT', 'DT'], answer: 'DD', topic: 'Runstavning' },
  { prompt: 'Vilka bokstäver saknas i runordet?   _ _ Ö L D', choices: ['SK', 'SJ', 'TJ', 'CH'], answer: 'SK', topic: 'Runstavning' },
  { prompt: 'Vilka bokstäver saknas i runordet?   N Y _ _ E L', choices: ['CK', 'K', 'KK', 'CH'], answer: 'CK', topic: 'Runstavning' },
  { prompt: 'Vilka bokstäver saknas i runordet?   F A _ _ L A', choices: ['CK', 'K', 'GG', 'KK'], answer: 'CK', topic: 'Runstavning' },
  { prompt: 'Vilken bokstav saknas i runordet?   S T _ Ä R N A', choices: ['J', 'G', 'K', 'H'], answer: 'J', topic: 'Runstavning' },
  { prompt: 'Vilka bokstäver saknas i runordet?   V A _ _ E N', choices: ['TT', 'T', 'DD', 'DT'], answer: 'TT', topic: 'Runstavning' },
  { prompt: 'Vilka bokstäver saknas i runordet?   K U _ _', choices: ['NG', 'GN', 'NK', 'GG'], answer: 'NG', topic: 'Runstavning' },
  // Zon 2: Träsk-stavning & runord
  { prompt: 'Hur stavas det kladdiga och blöta i träsket?', choices: ['gyttja', 'gytja', 'jyttja', 'gyttia'], answer: 'gyttja', topic: 'Stavning', zone: 2 },
  { prompt: 'Välj rätt stavning på det som växer grönt på stenarna:', choices: ['mossa', 'mosa', 'måssa', 'mossaa'], answer: 'mossa', topic: 'Stavning', zone: 2 },
  { prompt: 'Hur stavas det vita diset över träsket?', choices: ['dimma', 'dima', 'dimmaa', 'demma'], answer: 'dimma', topic: 'Stavning', zone: 2 },
  { prompt: 'Välj rätt stavning på platsen där Giant Slime Blob bor:', choices: ['grotta', 'grota', 'gråtta', 'grottta'], answer: 'grotta', topic: 'Stavning', zone: 2 },
  { prompt: 'Hur stavas stenen på toppen av Skuggmästarens stav?', choices: ['kristall', 'kristal', 'krystall', 'cristall'], answer: 'kristall', topic: 'Stavning', zone: 2 },
  { prompt: 'Vilka bokstäver saknas i runordet?   D I _ _ A', choices: ['MM', 'M', 'NN', 'MN'], answer: 'MM', topic: 'Runstavning', zone: 2 },
  { prompt: 'Vilka bokstäver saknas i runordet?   G R O _ _ A', choices: ['TT', 'T', 'DD', 'PP'], answer: 'TT', topic: 'Runstavning', zone: 2 },
  { prompt: 'Vilka bokstäver saknas i runordet?   S L E _ _ I G', choices: ['MM', 'M', 'NN', 'BB'], answer: 'MM', topic: 'Runstavning', zone: 2 },
  // Zon 3: Utposten stavning & runord
  { prompt: 'Hur stavas Ljusgudens starka mur och borg i Zon 3?', choices: ['fästning', 'festning', 'fästnign', 'fästninng'], answer: 'fästning', topic: 'Stavning', zone: 3 },
  { prompt: 'Välj rätt stavning på järnet som skyddar Royal Guard:', choices: ['rustning', 'rusning', 'rustnign', 'rusttning'], answer: 'rustning', topic: 'Stavning', zone: 3 },
  { prompt: 'Hur stavas en krigare i Ljusgudens armé?', choices: ['soldat', 'såldat', 'solldat', 'soldatt'], answer: 'soldat', topic: 'Stavning', zone: 3 },
  { prompt: 'Vilka bokstäver saknas i runordet?   F Ä _ _ N I N G', choices: ['ST', 'SD', 'ZT', 'SP'], answer: 'ST', topic: 'Runstavning', zone: 3 },
  { prompt: 'Vilka bokstäver saknas i runordet?   S O _ _ A T', choices: ['LD', 'LL', 'LT', 'DL'], answer: 'LD', topic: 'Runstavning', zone: 3 },
  { prompt: 'Vilka bokstäver saknas i runordet?   R U _ _ N I N G', choices: ['ST', 'SK', 'SD', 'SS'], answer: 'ST', topic: 'Runstavning', zone: 3 },
  // Zon 4: Ljusets Tempel stavning & runord
  { prompt: 'Hur stavas Ljusgudens stora sal av guld och marmor?', choices: ['tempel', 'tempell', 'tämpel', 'tenpel'], answer: 'tempel', topic: 'Stavning', zone: 4 },
  { prompt: 'Välj rätt stavning på den bevingade krigaren i Zon 4:', choices: ['ängel', 'engel', 'änngel', 'ängell'], answer: 'ängel', topic: 'Stavning', zone: 4 },
  { prompt: 'Hur stavas det som växer ut på Skuggfurstens rygg?', choices: ['vingar', 'vinngar', 'vingarr', 'wingar'], answer: 'vingar', topic: 'Stavning', zone: 4 },
  { prompt: 'Vilka bokstäver saknas i runordet?   T E _ _ E L', choices: ['MP', 'NP', 'MB', 'PP'], answer: 'MP', topic: 'Runstavning', zone: 4 },
  { prompt: 'Vilka bokstäver saknas i runordet?   Ä _ _ E L', choices: ['NG', 'GN', 'NK', 'GG'], answer: 'NG', topic: 'Runstavning', zone: 4 },
  { prompt: 'Vilka bokstäver saknas i runordet?   V I _ _ A R', choices: ['NG', 'GN', 'NN', 'NK'], answer: 'NG', topic: 'Runstavning', zone: 4 }
];

export const SV_OPPOSITES: SwedishItem[] = [
  { prompt: 'Vad är motsatsen till LJUS?', choices: ['Mörk', 'Gul', 'Stor', 'Varm'], answer: 'Mörk', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till STARK?', choices: ['Svag', 'Snabb', 'Arg', 'Hög'], answer: 'Svag', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till MODIG?', choices: ['Rädd', 'Glad', 'Tung', 'Bred'], answer: 'Rädd', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till SNABB?', choices: ['Långsam', 'Liten', 'Kall', 'Tyst'], answer: 'Långsam', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till TUNG?', choices: ['Lätt', 'Hård', 'Lång', 'Smal'], answer: 'Lätt', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till ÖPPEN?', choices: ['Stängd', 'Ny', 'Tom', 'Ren'], answer: 'Stängd', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till GÖMMA?', choices: ['Visa', 'Springa', 'Sova', 'Bygga'], answer: 'Visa', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till VAKNA?', choices: ['Somna', 'Hoppa', 'Äta', 'Skratta'], answer: 'Somna', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till BYGGA?', choices: ['Riva', 'Måla', 'Leka', 'Sitta'], answer: 'Riva', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till NÄRA?', choices: ['Långt borta', 'Under', 'Bredvid', 'Inuti'], answer: 'Långt borta', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till HÅRD?', choices: ['Mjuk', 'Vass', 'Kort', 'Hög'], answer: 'Mjuk', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till TORR?', choices: ['Blöt', 'Varm', 'Grön', 'Tyst'], answer: 'Blöt', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till FULL?', choices: ['Tom', 'Stor', 'Ny', 'Tung'], answer: 'Tom', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till KALL?', choices: ['Varm', 'Mörk', 'Djup', 'Smal'], answer: 'Varm', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till HÖG?', choices: ['Låg', 'Bred', 'Lång', 'Röd'], answer: 'Låg', topic: 'Motsatser' },
  { prompt: 'Vad är motsatsen till RIK?', choices: ['Fattig', 'Trött', 'Arg', 'Gammal'], answer: 'Fattig', topic: 'Motsatser' },
  { prompt: 'Bygg ett sammansatt ord!  RUN + ___  (något du samlar i spelet)', choices: ['sten', 'stol', 'sko', 'soppa'], answer: 'sten', topic: 'Sammansatta ord' },
  { prompt: 'Bygg ett sammansatt ord!  SKUGG + ___  (ett plagg som gömmer dig)', choices: ['mantel', 'äpple', 'penna', 'gaffel'], answer: 'mantel', topic: 'Sammansatta ord' },
  { prompt: 'Bygg ett sammansatt ord!  SKATT + ___  (där guld göms)', choices: ['kista', 'kudde', 'boll', 'cykel'], answer: 'kista', topic: 'Sammansatta ord' },
  { prompt: 'Bygg ett sammansatt ord!  LÄGER + ___  (där du värmer dig)', choices: ['eld', 'snö', 'tak', 'bil'], answer: 'eld', topic: 'Sammansatta ord' },
  { prompt: 'Bygg ett sammansatt ord!  GULD + ___  (pengar du handlar med)', choices: ['mynt', 'gräs', 'moln', 'svans'], answer: 'mynt', topic: 'Sammansatta ord' },
  { prompt: 'Bygg ett sammansatt ord!  VILD + ___  (ett argt djur i skogen)', choices: ['svin', 'bord', 'lampa', 'bok'], answer: 'svin', topic: 'Sammansatta ord' },
  { prompt: 'Bygg ett sammansatt ord!  TROLL + ___  (en magisk dryck i flaska)', choices: ['dryck', 'dörr', 'matta', 'fönster'], answer: 'dryck', topic: 'Sammansatta ord' },
  { prompt: 'Bygg ett sammansatt ord!  SOL + ___  (Ljusvaktens skydd)', choices: ['sköld', 'säng', 'ost', 'strumpa'], answer: 'sköld', topic: 'Sammansatta ord' },
  { prompt: 'Bygg ett sammansatt ord!  ELD + ___  (en brinnande magiattack)', choices: ['klot', 'kudde', 'spade', 'byxa'], answer: 'klot', topic: 'Sammansatta ord' },
  { prompt: 'Bygg ett sammansatt ord!  STÅL + ___  (skydd på huvudet)', choices: ['hjälm', 'kaka', 'pinne', 'fågel'], answer: 'hjälm', topic: 'Sammansatta ord' },
  { prompt: 'Bygg ett sammansatt ord!  NATT + ___  (någon som vaktar i mörkret)', choices: ['vakt', 'sol', 'glass', 'blomma'], answer: 'vakt', topic: 'Sammansatta ord' },
  { prompt: 'Bygg ett sammansatt ord!  PANSAR + ___  (ett bepansrat vildsvin)', choices: ['galt', 'sked', 'sko', 'tröja'], answer: 'galt', topic: 'Sammansatta ord' },
  // Zon 2: Träsk-motsatser & sammansatta ord
  { prompt: 'Vad är motsatsen till DJUP?', choices: ['Grund', 'Grön', 'Tung', 'Vass'], answer: 'Grund', topic: 'Motsatser', zone: 2 },
  { prompt: 'Vad är motsatsen till SÄKER?', choices: ['Farlig', 'Snäll', 'Kort', 'Hög'], answer: 'Farlig', topic: 'Motsatser', zone: 2 },
  { prompt: 'Bygg ett sammansatt ord!  GIFT + ___  (en farlig våtmark)', choices: ['träsk', 'kudde', 'glass', 'penna'], answer: 'träsk', topic: 'Sammansatta ord', zone: 2 },
  { prompt: 'Bygg ett sammansatt ord!  SLEM + ___  (där jätteslemmet bor)', choices: ['grotta', 'cykel', 'mössa', 'bok'], answer: 'grotta', topic: 'Sammansatta ord', zone: 2 },
  { prompt: 'Bygg ett sammansatt ord!  SKUGG + ___  (din nya form i Zon 2)', choices: ['mästare', 'stol', 'säng', 'kaka'], answer: 'mästare', topic: 'Sammansatta ord', zone: 2 },
  { prompt: 'Bygg ett sammansatt ord!  BLOD + ___  (ett starkt blixtkort)', choices: ['måne', 'sked', 'dörr', 'tröja'], answer: 'måne', topic: 'Sammansatta ord', zone: 2 },
  // Zon 3: Utposten motsatser & sammansatta ord
  { prompt: 'Vad är motsatsen till FIENDE?', choices: ['Vän', 'Soldat', 'Präst', 'Vakt'], answer: 'Vän', topic: 'Motsatser', zone: 3 },
  { prompt: 'Bygg ett sammansatt ord!  LJUS + ___  (en fiende som helar sig i Zon 3)', choices: ['präst', 'stol', 'sko', 'glass'], answer: 'präst', topic: 'Sammansatta ord', zone: 3 },
  { prompt: 'Bygg ett sammansatt ord!  RUN + ___  (din mäktiga form i Zon 3)', choices: ['herre', 'penna', 'kudde', 'bil'], answer: 'herre', topic: 'Sammansatta ord', zone: 3 },
  { prompt: 'Bygg ett sammansatt ord!  JÄRN + ___  (den tunga dörren in till Utposten)', choices: ['port', 'soppa', 'blomma', 'strumpa'], answer: 'port', topic: 'Sammansatta ord', zone: 3 },
  // Zon 4: Ljusets Tempel sammansatta ord
  { prompt: 'Bygg ett sammansatt ord!  SOL + ___  (en flygande vakt i templet)', choices: ['ängel', 'sko', 'kaka', 'stol'], answer: 'ängel', topic: 'Sammansatta ord', zone: 4 },
  { prompt: 'Bygg ett sammansatt ord!  SKUGG + ___  (din mäktigaste form i Zon 4)', choices: ['furste', 'penna', 'soppa', 'boll'], answer: 'furste', topic: 'Sammansatta ord', zone: 4 },
  { prompt: 'Bygg ett sammansatt ord!  TEMPEL + ___  (en gyllene krigare med solsköld)', choices: ['riddare', 'glass', 'kudde', 'cykel'], answer: 'riddare', topic: 'Sammansatta ord', zone: 4 },
  { prompt: 'Bygg ett sammansatt ord!  LJUS + ___  (slutbossen i hela äventyret)', choices: ['guden', 'mössa', 'gaffel', 'säng'], answer: 'guden', topic: 'Sammansatta ord', zone: 4 }
];

export function generateSwedishQuestion(
  settings: AdultSettings,
  usedPrompts: string[],
  zone: ZoneId = 1
): Question {
  const pools: SwedishItem[] = [];
  let textTopicCount = 0;
  if (settings.svReading) {
    pools.push(...SV_READING);
    textTopicCount++;
  }
  if (settings.svSpelling) {
    pools.push(...SV_SPELLING);
    textTopicCount++;
  }
  if (settings.svOpposites) {
    pools.push(...SV_OPPOSITES);
    textTopicCount++;
  }

  if (settings.svMirrorLetters) {
    const mirrorChance = textTopicCount === 0 ? 1 : 1 / (textTopicCount + 1);
    if (randFloat() < mirrorChance) {
      return generateMirrorLetterQuestion(usedPrompts);
    }
  }

  const list = pools.length ? pools : SV_READING;

  let fresh = list.filter(it => !usedPrompts.includes(it.prompt));
  if (fresh.length === 0) {
    usedPrompts.length = 0;
    fresh = list;
  }

  // In Zone 2, 3 and 4, prefer fresh zone-themed Swedish questions ~55% of the time when available
  const zoneFresh = zone > 1 ? fresh.filter(it => it.zone === zone) : [];
  const item = zoneFresh.length > 0 && randFloat() < 0.55 ? pickOne(zoneFresh) : pickOne(fresh);
  usedPrompts.push(item.prompt);

  return {
    subject: 'svenska',
    topic: item.topic,
    prompt: item.prompt,
    answer: item.answer,
    choices: shuffle(item.choices)
  };
}

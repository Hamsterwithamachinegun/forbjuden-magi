import type { AdultSettings, Difficulty, Question, ZoneId } from '../types';
import { pickOne, randFloat, randInt, shuffle } from './rng';

function makeMathChoices(ans: number, spread = 4): string[] {
  const set = new Set<number>([ans]);
  const smartOffsets = shuffle([-1, 1, -2, 2, -spread, spread, 10, -10]);
  for (const d of smartOffsets) {
    if (set.size >= 4) break;
    const cand = ans + d;
    if (cand >= 0 && cand !== ans && Math.abs(d) <= Math.max(spread, 2)) {
      set.add(cand);
    }
  }
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const delta = randInt(1, Math.max(spread, 3)) * (randFloat() < 0.5 ? -1 : 1);
    const cand = ans + delta;
    if (cand >= 0 && cand !== ans) set.add(cand);
  }
  while (set.size < 4) set.add(ans + set.size + 1);
  return shuffle(Array.from(set).map(String));
}

function svgClock(hour12: number, minute: number): string {
  const hAngle = ((hour12 % 12) + minute / 60) * 30;
  const mAngle = minute * 6;
  const minuteDots = Array.from({ length: 60 }, (_, m) => {
    if (m % 5 === 0) return '';
    const ang = ((m * 6 - 90) * Math.PI) / 180;
    const x = 50 + Math.cos(ang) * 43;
    const y = 50 + Math.sin(ang) * 43;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="0.8" fill="currentColor" opacity="0.45"/>`;
  }).join('');

  const ticks = Array.from({ length: 12 }, (_, i) => {
    const ang = ((i * 30 - 90) * Math.PI) / 180;
    const isCardinal = i % 3 === 0;
    const x1 = 50 + Math.cos(ang) * (isCardinal ? 39 : 40.5);
    const y1 = 50 + Math.sin(ang) * (isCardinal ? 39 : 40.5);
    const x2 = 50 + Math.cos(ang) * 45;
    const y2 = 50 + Math.sin(ang) * 45;
    const lx = 50 + Math.cos(ang) * 32.5;
    const ly = 50 + Math.sin(ang) * 32.5 + 3.2;
    const num = i === 0 ? 12 : i;
    return `
      <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="currentColor" stroke-width="${isCardinal ? 2.4 : 1.5}" stroke-linecap="round"/>
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="${isCardinal ? 9.5 : 7.8}" font-weight="${isCardinal ? 900 : 700}" fill="currentColor" opacity="${isCardinal ? 1 : 0.85}">${num}</text>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 100 100" width="122" height="122" class="clock-svg">
      <circle cx="50" cy="50" r="47" fill="var(--surface)" stroke="currentColor" stroke-width="2.8"/>
      ${minuteDots}
      ${ticks}
      <line x1="50" y1="50" x2="50" y2="26" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" transform="rotate(${hAngle} 50 50)"/>
      <line x1="50" y1="50" x2="50" y2="14" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round" transform="rotate(${mAngle} 50 50)"/>
      <circle cx="50" cy="50" r="3.4" fill="#ef4444"/>
    </svg>
  `;
}

function formatSwedishClock(hour12: number, minute: number): string {
  const nextH = hour12 === 12 ? 1 : hour12 + 1;
  switch (minute) {
    case 0:
      return `klockan ${hour12}`;
    case 5:
      return `fem över ${hour12}`;
    case 10:
      return `tio över ${hour12}`;
    case 15:
      return `kvart över ${hour12}`;
    case 20:
      return `tjugo över ${hour12}`;
    case 30:
      return `halv ${nextH}`;
    case 40:
      return `tjugo i ${nextH}`;
    case 45:
      return `kvart i ${nextH}`;
    case 50:
      return `tio i ${nextH}`;
    case 55:
      return `fem i ${nextH}`;
    default:
      return `klockan ${hour12}`;
  }
}

function buildClockHintHtml(minute: number): string {
  let text =
    'Röda visaren på <strong>12</strong> = hel timme. Röda visaren på <strong>6</strong> = <strong>halv</strong> nästa timme!';
  if (minute > 0 && minute < 30) {
    text =
      'Röda minutvisaren är på <strong>höger sida = ÖVER</strong>! (1 = fem över, 2 = tio över, 3 = kvart över, 4 = tjugo över)';
  } else if (minute > 30) {
    text =
      'Röda minutvisaren är på <strong>vänster sida = I nästa timme</strong>! (8 = tjugo i, 9 = kvart i, 10 = tio i, 11 = fem i)';
  }
  return `<div class="ten-frame-hint" style="margin-top:8px;"><div class="xs" style="font-weight:800;color:#fde68a;">Klocktips: ${text}</div></div>`;
}

function storyAdd(a: number, b: number, zone: ZoneId): string {
  const z4 = [
    `I Ljusets Tempel vaktar ${a} Tempelriddare vid trappan och ${b} Solänglar svävar ovanför. Hur många fiender är det totalt?`,
    `Skuggfursten hittar ${a} guldmynt vid solaltaret och ${b} mynt i skattkammaren. Hur många mynt blir det ihop?`,
    `Dina röda runor över templet laddar ${a} gnistor och suger in ${b} till. Hur många gnistor är det nu?`,
    `Smugglaren i tempelvalvet gömmer ${a} lila Evighetsbrygder och tar fram ${b} flaskor till. Hur många flaskor är det?`
  ];
  const z3 = [
    `Framför Utpostens port står ${a} Ljussoldater och sedan marscherar ${b} Royal Guards fram. Hur många fiender är det totalt?`,
    `Runherren hittar ${a} guldmynt i vakttornet och ${b} mynt i vapenförrådet. Hur många mynt blir det ihop?`,
    `Din röda runklinga laddar ${a} gnistor och suger in ${b} till från muren. Hur många gnistor har den nu?`,
    `Smugglaren i Utposten gömmer ${a} lila mästarbrygder och tar fram ${b} flaskor till. Hur många flaskor är det?`
  ];
  const z2 = [
    `I Giftträsket kryper ${a} Slime Blobs upp ur leran och sedan ${b} till. Hur många slem är det totalt?`,
    `Du fiskar upp ${a} guldmynt ur träsket och hittar ${b} mynt i Slemgrottan. Hur många mynt blir det ihop?`,
    `Skuggmästarens röda kristallstav laddar ${a} gnistor och suger in ${b} till. Hur många gnistor har den nu?`,
    `Smugglaren i träsket kokar ${a} lila brygder och häller upp ${b} flaskor till. Hur många flaskor är det?`
  ];
  const z1 = [
    `Du laddar ${a} röda gnistor och samlar ${b} till. Hur många gnistor har du nu?`,
    `Du hittar ${a} guldmynt i en säck och ${b} mynt under en sten. Hur många mynt är det?`,
    `Din första runa gör ${a} skada och nästa gör ${b} skada. Hur mycket skada blir det ihop?`,
    `Smugglaren har ${a} lila brygder framme och tar fram ${b} till. Hur många brygder finns det?`,
    `Först kommer ${a} vildsvin ur skogen, sedan ${b} till. Hur många vildsvin är det totalt?`,
    `Du tänder ${a} röda runor på porten och ${b} på muren. Hur många runor lyser nu?`
  ];
  if (zone === 4 && randFloat() < 0.65) return pickOne(z4);
  if (zone === 3 && randFloat() < 0.65) return pickOne(z3);
  if (zone === 2 && randFloat() < 0.65) return pickOne(z2);
  return pickOne(z1);
}

function storySub(a: number, b: number, zone: ZoneId): string {
  const z4 = [
    `Ljusguden har ${a} liv kvar. Din Mörkrets Dom gör ${b} skada! Hur mycket liv har Ljusguden kvar?`,
    `I Ljusets Tempel lyser ${a} gyllene facklor. Skuggfursten släcker ${b} med ett vingslag. Hur många lyser kvar?`,
    `Tempelriddaren har ${a} sköldpoäng. Din Demonflamma slår bort ${b}. Hur mycket sköld har han kvar?`,
    `Du bär ${a} guldmynt i tempelvalvet och köper ett mäktigt kort för ${b} mynt. Hur många mynt har du kvar?`
  ];
  const z3 = [
    `Shadow Control Team har ${a} liv. Din Skugg-apokalyps gör ${b} skada. Hur mycket liv har bossen kvar?`,
    `På borgmuren vaktar ${a} Ljussoldater. ${b} av dem springer till porten. Hur många är kvar på muren?`,
    `Royal Guard har ${a} sköldpoäng. Din Run-krossare slår bort ${b}. Hur mycket sköld har han kvar?`,
    `Du bär ${a} guldmynt i Utposten och köper ett mäktigt kort för ${b} mynt. Hur många mynt har du kvar?`
  ];
  const z2 = [
    `Giant Slime Blob har ${a} liv. Din Slem-brännare gör ${b} skada. Hur mycket liv har slemmet kvar?`,
    `I träskpölen bubblar ${a} gröna bubblor. ${b} bubblor spricker med ett plask. Hur många är kvar?`,
    `Du bär ${a} guldmynt genom dimman och ger ${b} mynt till träsksmugglaren. Hur många mynt har du kvar?`,
    `Giftig Slime har ${a} sköldpoäng. Din Blodmåne-blixt slår bort ${b}. Hur mycket sköld har den kvar?`
  ];
  const z1 = [
    `Galten har ${a} liv. Din röda magi gör ${b} skada. Hur mycket liv har galten kvar?`,
    `Du bär på ${a} guldmynt och köper ett kort för ${b} mynt. Hur många mynt har du kvar?`,
    `Smugglaren har ${a} lila brygder, men säljer ${b} stycken. Hur många flaskor är kvar?`,
    `Det står ${a} ljusvakter vid bron. ${b} av dem går hem. Hur många vakter är kvar?`,
    `Du har ${a} sköldpoäng. Fienden slår för ${b} skada. Hur mycket sköld har du kvar?`,
    `I kistan låg ${a} ädelstenar. Du tappar ${b} på vägen. Hur många har du kvar?`
  ];
  if (zone === 4 && randFloat() < 0.65) return pickOne(z4);
  if (zone === 3 && randFloat() < 0.65) return pickOne(z3);
  if (zone === 2 && randFloat() < 0.65) return pickOne(z2);
  return pickOne(z1);
}

function storyMissingAdd(a: number, sum: number, zone: ZoneId): string {
  const z4 = [
    `Ljusets Tempels sista port kräver ${sum} röda runor. Du har redan ${a}. Hur många runor fattas?`,
    `Kortet Skuggvingar kostar ${sum} guld i tempelvalvet. Du har ${a} guld. Hur mycket guld saknas?`
  ];
  const z3 = [
    `Utpostens järnport kräver ${sum} röda runor för att sprängas. Du har redan ${a}. Hur många runor fattas?`,
    `Kortet Mörk Fästning kostar ${sum} guld. Du har ${a} guld i börsen. Hur mycket guld saknas?`
  ];
  const z2 = [
    `Slemgrottans port kräver ${sum} röda gnistor. Du har redan ${a}. Hur många gnistor fattas?`,
    `En Lila Superbrygd kostar ${sum} guld. Du har ${a} guld i börsen. Hur mycket guld saknas?`
  ];
  const z1 = [
    `Runporten kräver ${sum} magipoäng. Du har redan ${a}. Hur många poäng fattas?`,
    `Ett nytt kort kostar ${sum} guld. Du har ${a} guld i börsen. Hur mycket guld saknas?`,
    `Staven behöver ${sum} röda gnistor för full kraft. Du har ${a}. Hur många till behövs?`
  ];
  if (zone === 4 && randFloat() < 0.6) return pickOne(z4);
  if (zone === 3 && randFloat() < 0.6) return pickOne(z3);
  if (zone === 2 && randFloat() < 0.6) return pickOne(z2);
  return pickOne(z1);
}

function storyMul(a: number, b: number, zone: ZoneId): string {
  const z4 = [
    `I Ljusets Tempel står ${a} gyllene pelare med ${b} solfacklor på varje. Hur många facklor är det totalt?`,
    `Skuggfursten skickar ${a} svävande runor som gör ${b} skada varje gång. Hur mycket skada blir det ihop?`,
    `Det flyger in ${a} Solänglar med ${b} gyllene fjädrar på varje vinge. Hur många fjädrar är det?`
  ];
  const z3 = [
    `Det marscherar ${a} rader med ${b} Ljussoldater i varje rad. Hur många soldater är det totalt?`,
    `På ${a} vapenställ i Utposten hänger ${b} gyllene sköldar på varje. Hur många sköldar är det?`,
    `Runherren kastar ${a} röda blixtar som gör ${b} skada varje gång. Hur mycket skada blir det totalt?`
  ];
  const z2 = [
    `Det kommer ${a} Slime Blobs ur dimman och varje bär på ${b} guldmynt. Hur många guldmynt blir det?`,
    `På ${a} murkna plankor hänger ${b} gröna lyktor på varje. Hur många lyktor lyser i träsket?`,
    `Din röda kristallstav skickar ${a} blixtar med ${b} skada på varje. Hur mycket skada blir det totalt?`
  ];
  const z1 = [
    `Smugglaren har ${a} hyllor med ${b} lila brygder på varje hylla. Hur många brygder är det?`,
    `Du öppnar ${a} små kistor med ${b} guldmynt i varje. Hur många guldmynt får du?`,
    `Din röda blixt träffar ${a} gånger och gör ${b} skada varje gång. Hur mycket skada blir det?`,
    `Det kommer ${a} vildsvin med ${b} vassa tänder var. Hur många tänder är det totalt?`,
    `På kartan finns ${a} läger med ${b} vakter i varje läger. Hur många vakter är det ihop?`
  ];
  if (zone === 4 && randFloat() < 0.65) return pickOne(z4);
  if (zone === 3 && randFloat() < 0.65) return pickOne(z3);
  if (zone === 2 && randFloat() < 0.65) return pickOne(z2);
  return pickOne(z1);
}

function storyDiv(total: number, groups: number, zone: ZoneId): string {
  const z4 = [
    `Du hittar ${total} guldmynt i templets skattkammare och delar dem lika i ${groups} kistor. Hur många mynt i varje kista?`,
    `Skuggfursten delar ${total} röda gnistor lika på ${groups} svävande runor. Hur många gnistor på varje runa?`
  ];
  const z3 = [
    `Du plundrar ${total} guldmynt i Utposten och delar dem lika i ${groups} skattkistor. Hur många mynt i varje kista?`,
    `Runherren fördelar ${total} röda gnistor lika på ${groups} runkort. Hur många gnistor på varje kort?`
  ];
  const z2 = [
    `Du hittar ${total} guldmynt i träsket och delar dem lika i ${groups} skinnpåsar. Hur många mynt i varje påse?`,
    `Skuggmästaren delar ${total} lila droppar lika i ${groups} glasflaskor. Hur många droppar i varje flaska?`
  ];
  const z1 = [
    `Du delar ${total} guldmynt lika i ${groups} påsar. Hur många mynt ligger i varje påse?`,
    `Smugglaren packar ${total} lila brygder lika i ${groups} lådor. Hur många i varje låda?`,
    `Du har ${total} röda runor och lägger dem lika på ${groups} kort. Hur många runor på varje kort?`
  ];
  if (zone === 4 && randFloat() < 0.6) return pickOne(z4);
  if (zone === 3 && randFloat() < 0.6) return pickOne(z3);
  if (zone === 2 && randFloat() < 0.6) return pickOne(z2);
  return pickOne(z1);
}

type ClockTier = 'basic' | 'ten_twenty' | 'five';

function prevHour12(h: number): number {
  return h === 1 ? 12 : h - 1;
}

function nextHour12(h: number): number {
  return h === 12 ? 1 : h + 1;
}

function generateClockQuestion(tier: ClockTier, allowStory: boolean, zone: ZoneId): Question {
  const hour = randInt(1, 12);
  const minutePool: readonly number[] =
    tier === 'ten_twenty' ? [10, 20, 40, 50] : tier === 'five' ? [5, 55] : [0, 30, 15, 45];
  const minute = pickOne(minutePool);
  const ans = formatSwedishClock(hour, minute);
  const set = new Set<string>([ans]);

  // Smart pedagogical distractors so the player must read both hands and "i" vs "över"
  const smartCandidates: string[] = [];
  if (tier === 'ten_twenty') {
    const mirrorMin = 60 - minute; // 10 <-> 50, 20 <-> 40
    const altMin = minute === 10 ? 20 : minute === 20 ? 10 : minute === 40 ? 50 : 40;
    const displayedH = minute > 30 ? nextHour12(hour) : hour;
    // Mirror side around the same named hour (e.g. "tio i 3" vs "tio över 3")
    smartCandidates.push(formatSwedishClock(minute > 30 ? displayedH : prevHour12(hour), mirrorMin));
    // Classic wrong-hour trap on "i" / "över" (e.g. "tio i 2" instead of "tio i 3")
    smartCandidates.push(formatSwedishClock(minute > 30 ? prevHour12(hour) : nextHour12(hour), minute));
    // Adjacent 10/20 minute step
    smartCandidates.push(formatSwedishClock(hour, altMin));
    smartCandidates.push(formatSwedishClock(hour, mirrorMin));
  } else if (tier === 'five') {
    const mirrorMin = minute === 5 ? 55 : 5;
    const nearTen = minute === 5 ? 10 : 50;
    const displayedH = minute === 55 ? nextHour12(hour) : hour;
    // Mirror "fem i X" vs "fem över X" around the same hour
    smartCandidates.push(formatSwedishClock(minute === 55 ? displayedH : prevHour12(hour), mirrorMin));
    // Classic wrong-hour trap ("fem i 2" instead of "fem i 3", or "fem över 4" instead of "fem över 3")
    smartCandidates.push(formatSwedishClock(minute === 55 ? prevHour12(hour) : nextHour12(hour), minute));
    // Confusing 5-minute mark with 10-minute mark
    smartCandidates.push(formatSwedishClock(hour, nearTen));
    smartCandidates.push(formatSwedishClock(hour, mirrorMin));
  }

  for (const cand of shuffle(smartCandidates)) {
    if (set.size >= 4) break;
    set.add(cand);
  }

  const fallbackMins = tier === 'five' ? [5, 55, 10, 50] : minutePool;
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const fh = randFloat() < 0.55 ? hour : randInt(1, 12);
    const fm = pickOne(fallbackMins);
    set.add(formatSwedishClock(fh, fm));
  }

  const prompt = allowStory
    ? pickOne(
        zone === 4
          ? [
              'Solänglarna byter vakt i Ljusets Tempel när klockan visar så här. Vad är klockan?',
              'Ljusgudens solklocka ringer vid den här tiden. Vad är klockan?',
              'Templets stora guldport låses upp när klockan visar detta. Vad är klockan?',
              'Titta på urtavlan! Hur mycket är klockan nu?'
            ]
          : zone === 3
            ? [
                'Royal Guard byter vakt vid Utpostens port när klockan visar så här. Vad är klockan?',
                'Shadow Control Team startar sin patrull vid den här tiden. Vad är klockan?',
                'Fästningens stora järnport låses när klockan visar detta. Vad är klockan?',
                'Titta på urtavlan! Hur mycket är klockan nu?'
              ]
            : zone === 2
              ? [
                  'Dimman lättar i Giftträsket när klockan visar så här. Vad är klockan?',
                  'Träskvakten byter vakt vid den här tiden. Vad är klockan?',
                  'Slemgrottans port öppnas exakt när klockan visar detta. Vad är klockan?',
                  'Titta på urtavlan! Hur mycket är klockan nu?'
                ]
              : [
                  'Ljusvakterna byter vakt när klockan ser ut så här. Vad är klockan?',
                  'Smugglaren öppnar sitt tält vid den här tiden. Vad är klockan?',
                  'Runporten slutar glöda när klockan visar detta. Vad är klockan?',
                  'Titta på urtavlan! Hur mycket är klockan nu?'
                ]
      )
    : 'Vad är klockan?';

  const topic =
    tier === 'ten_twenty' ? 'Klockan (10/20)' : tier === 'five' ? 'Klockan (5 i/över)' : 'Klockan';

  return {
    subject: 'matte',
    topic,
    prompt,
    visualHtml: svgClock(hour, minute),
    hintHtml: buildClockHintHtml(minute),
    answer: ans,
    choices: shuffle(Array.from(set)),
    key: `clk:${tier}:${hour}:${minute}`
  };
}

function generateClockOrDoubleQuestion(allowStory: boolean, zone: ZoneId): Question {
  if (randFloat() < 0.55) {
    return generateClockQuestion('basic', allowStory, zone);
  }

  const isDouble = randFloat() < 0.5;
  if (isDouble) {
    const n = randInt(2, 15);
    const ans = n * 2;
    const prompt = allowStory
      ? pickOne([
          `Din röda runa gör DUBBELT så mycket skada! Vad är dubbelt av ${n}?`,
          zone === 4
            ? `Två Tempelriddare har ${n} sköldpoäng var. Hur mycket sköld har de tillsammans?`
            : zone === 3
              ? `Två Royal Guards har ${n} sköldpoäng var. Hur mycket sköld har de tillsammans?`
              : zone === 2
                ? `Två Slime Blobs har ${n} liv var. Hur mycket liv har de tillsammans?`
                : `Två vildsvin har ${n} liv var. Hur mycket liv har de tillsammans?`,
          `Du hittar två lika stora högar med ${n} guldmynt i varje. Hur många mynt blir det?`
        ])
      : `Vad är dubbelt av ${n}?`;
    return {
      subject: 'matte',
      topic: 'Dubbelt & Hälften',
      prompt,
      answer: String(ans),
      choices: makeMathChoices(ans, 4),
      key: `dbl:${n}`
    };
  }

  const half = randInt(2, 15);
  const total = half * 2;
  const prompt = allowStory
    ? pickOne([
        `Du har ${total} guldmynt och delar dem i HÄLFTEN med smugglaren. Hur många får du?`,
        zone === 4
          ? `Ljusguden hade ${total} liv men tappade hälften av din Blodstorm! Hur mycket liv är kvar?`
          : zone === 3
            ? `Shadow Control Team hade ${total} liv men tappade hälften av din Blodstorm. Hur mycket liv är kvar?`
            : zone === 2
              ? `Giant Slime Blob hade ${total} liv men tappade hälften av en röd blixt. Hur mycket liv är kvar?`
              : `Galten hade ${total} liv men tappade hälften av en röd blixt. Hur mycket liv är kvar?`,
        `Du häller upp hälften av ${total} lila droppar i en flaska. Hur många droppar blir det?`
      ])
    : `Vad är hälften av ${total}?`;
  return {
    subject: 'matte',
    topic: 'Dubbelt & Hälften',
    prompt,
    answer: String(half),
    choices: makeMathChoices(half, 4),
    key: `hlf:${total}`
  };
}

type SlotKind = 'empty' | 'red' | 'gold' | 'amber' | 'removed' | 'target';

function renderSingleTenFrame(slots: SlotKind[], label: string): string {
  const cells = slots
    .map(kind => {
      if (kind === 'empty') return '<span class="rf-slot"></span>';
      if (kind === 'removed') return '<span class="rf-slot"><span class="rf-dot removed">×</span></span>';
      if (kind === 'target') return '<span class="rf-slot"><span class="rf-dot target">?</span></span>';
      return `<span class="rf-slot"><span class="rf-dot ${kind}"></span></span>`;
    })
    .join('');
  return `
    <div class="ten-frame-wrap">
      <div class="ten-frame" aria-label="${label}">${cells}</div>
      <span class="ten-frame-label">${label}</span>
    </div>
  `;
}

/**
 * Builds a visual "Runtavla" (1 or 2 ten-frames of glowing runestones) + a concise
 * Swedish mental-math strategy tip (Tiokamrater / Hoppa via 10) without spoiling the answer.
 */
export function buildTenFrameHint(mode: 'add' | 'sub' | 'missing', a: number, bOrSum: number): string {
  const slots: SlotKind[] = Array(20).fill('empty');
  let needTwo = false;
  let tip = '';

  if (mode === 'add') {
    const b = bOrSum;
    const total = Math.min(20, a + b);
    needTwo = total > 10;
    for (let i = 0; i < Math.min(a, 20); i++) slots[i] = 'red';

    if (a < 10 && total > 10) {
      const toTen = 10 - a;
      const overflow = total - 10;
      for (let i = a; i < 10; i++) slots[i] = 'gold';
      for (let i = 10; i < total; i++) slots[i] = 'amber';
      tip = `Hoppa via 10! Fyll första 10-rutan (${a} + ${toTen} = 10), och lägg till ${overflow} i andra rutan.`;
    } else {
      for (let i = a; i < total; i++) slots[i] = 'gold';
      if (total === 10) {
        tip = `Tiokamrater! De ${a} röda och ${b} gyllene fyller precis en hel 10-ruta.`;
      } else if (a >= 10) {
        tip = `Första 10-rutan är redan full (10)! Lägg bara ihop ${a - 10} + ${b} i andra rutan.`;
      } else {
        tip = `Översta raden är alltid 5 stenar. Se hur många som lyser utan att räkna en och en!`;
      }
    }
  } else if (mode === 'sub') {
    const b = bOrSum;
    const stay = Math.max(0, a - b);
    needTwo = a > 10;
    for (let i = 0; i < Math.min(stay, 20); i++) slots[i] = 'red';
    for (let i = stay; i < Math.min(a, 20); i++) slots[i] = 'removed';

    if (a === 20 && b <= 10) {
      tip = `Tiokamrat från 20! Ta bort ${b} i andra 10-rutan -> då är 1 hel 10-ruta + ${b}:ans tiokamrat kvar!`;
    } else if (a === 10) {
      tip = `Tiokamrat! Hela 10-rutan är 10. När ${b} slocknar ser du direkt hur många som lyser kvar.`;
    } else if (a > 10 && stay < 10) {
      const toTen = a - 10;
      const rest = b - toTen;
      tip = `Hoppa ner till 10 först! Ta bort ${toTen} i andra rutan (ner till 10), sen ${rest} till i första rutan.`;
    } else if (a > 10) {
      tip = `Första 10-rutan är helt orörd (10)! Ta bara bort ${b} från de ${a - 10} i andra rutan.`;
    } else {
      tip = `Översta raden är 5 stenar. Se direkt hur många röda som lyser kvar!`;
    }
  } else {
    const sum = Math.min(20, bOrSum);
    needTwo = sum > 10;
    for (let i = 0; i < Math.min(a, sum); i++) slots[i] = 'red';
    for (let i = a; i < sum; i++) slots[i] = 'target';

    if (sum === 10) {
      tip = `Tiokamrat! Hela rutan är 10. Hur många guldplatser (?) fattas för att fylla rutan?`;
    } else if (a < 10 && sum > 10) {
      tip = `Hoppa via 10! Först ${10 - a} platser upp till 10, och sedan ${sum - 10} till i andra rutan.`;
    } else {
      tip = `Titta på de markerade guldplatserna (?) som fattas upp till ${sum}!`;
    }
  }

  const framesHtml = needTwo
    ? renderSingleTenFrame(slots.slice(0, 10), '10-ruta 1') + renderSingleTenFrame(slots.slice(10, 20), '10-ruta 2')
    : renderSingleTenFrame(slots.slice(0, 10), '10-ruta');

  return `
    <div class="runtavla-box anim-pop">
      <div class="runtavla-title">🪨 Runtavla (tänk i 5:or och 10:or i stället för fingrar!)</div>
      <div class="ten-frames-row">${framesHtml}</div>
      <div class="runtavla-tip">💡 ${tip}</div>
    </div>
  `;
}

function generateTenFriendsQuestion(difficulty: Difficulty, useStory: boolean, zone: ZoneId): Question {
  const roll = randFloat();

  // 1. Tiokamrater up to 10: a + ? = 10 or 10 - a = ?
  if (difficulty === 'easy' || roll < 0.28) {
    const a = randInt(1, 9);
    const ans = 10 - a;
    if (randFloat() < 0.55) {
      return {
        subject: 'matte',
        topic: 'Tiokamrater',
        prompt: useStory ? storyMissingAdd(a, 10, zone) : `${a} + ? = 10`,
        answer: String(ans),
        choices: makeMathChoices(ans, 3),
        hintHtml: buildTenFrameHint('missing', a, 10),
        key: `tf10m:${a}`
      };
    }
    return {
      subject: 'matte',
      topic: 'Tiokamrater',
      prompt: useStory ? storySub(10, a, zone) : `10 - ${a} = ?`,
      answer: String(ans),
      choices: makeMathChoices(ans, 3),
      hintHtml: buildTenFrameHint('sub', 10, a),
      key: `tf10s:${a}`
    };
  }

  // 2. Tiokamrat från 20: 20 - b = ? (directly trains 20 - 7 = 13 without finger counting!)
  if (roll < 0.56) {
    const b = randInt(2, 9);
    const ans = 20 - b;
    return {
      subject: 'matte',
      topic: 'Tiokamrat från 20',
      prompt: useStory ? storySub(20, b, zone) : `20 - ${b} = ?`,
      answer: String(ans),
      choices: makeMathChoices(ans, 4),
      hintHtml: buildTenFrameHint('sub', 20, b),
      key: `tf20:${b}`
    };
  }

  // 3. Plus över 10 (Hoppa via 10, e.g. 8 + 5, 7 + 6, 9 + 4)
  if (roll < 0.78) {
    const a = randInt(6, 9);
    const b = randInt(11 - a, 9);
    const ans = a + b;
    return {
      subject: 'matte',
      topic: 'Hoppa via 10 (+)',
      prompt: useStory ? storyAdd(a, b, zone) : `${a} + ${b} = ?`,
      answer: String(ans),
      choices: makeMathChoices(ans, 4),
      hintHtml: buildTenFrameHint('add', a, b),
      key: `tfp:${a}+${b}`
    };
  }

  // 4. Minus över 10 (Hoppa ner till 10, e.g. 14 - 6, 13 - 5, 15 - 8)
  const a = randInt(11, 18);
  const minB = a - 9;
  const maxB = Math.min(9, a - 2);
  const b = randInt(minB, Math.max(minB, maxB));
  const ans = a - b;
  return {
    subject: 'matte',
    topic: 'Hoppa via 10 (-)',
    prompt: useStory ? storySub(a, b, zone) : `${a} - ${b} = ?`,
    answer: String(ans),
    choices: makeMathChoices(ans, 4),
    hintHtml: buildTenFrameHint('sub', a, b),
    key: `tfm:${a}-${b}`
  };
}

export function generateMathQuestion(
  settings: AdultSettings,
  difficulty: Difficulty = 'normal',
  allowStory = true,
  recentKeys: string[] = [],
  zone: ZoneId = 1
): Question {
  const pools: string[] = [];
  if (settings.mathTenFriends) pools.push('tenFriends');
  if (settings.mathAdd20) pools.push('add20');
  if (settings.mathClockDouble) pools.push('clockDouble');
  if (settings.mathClockTenTwenty) pools.push('clockTenTwenty');
  if (settings.mathClockFive) pools.push('clockFive');
  if (settings.mathAdd100) pools.push('add100');
  if (settings.mathMul5) pools.push('mul5');
  if (settings.mathMul10) pools.push('mul10');
  if (pools.length === 0) pools.push('add20');

  const useStory = allowStory && settings.mathStories && randFloat() < 0.52;

  for (let attempt = 0; attempt < 12; attempt++) {
    let pick = pickOne(pools);
    if (difficulty === 'hard' && pools.length > 1 && randFloat() < 0.55) {
      pick = pickOne(pools.slice(-Math.min(2, pools.length)));
    } else if (difficulty === 'easy' && pools.length > 1 && randFloat() < 0.55) {
      pick = pickOne(pools.slice(0, Math.min(2, pools.length)));
    }

    let q: Question | null = null;

    if (pick === 'tenFriends') {
      q = generateTenFriendsQuestion(difficulty, useStory, zone);
    } else if (pick === 'clockDouble') {
      q = generateClockOrDoubleQuestion(useStory, zone);
    } else if (pick === 'clockTenTwenty') {
      q = generateClockQuestion('ten_twenty', useStory, zone);
    } else if (pick === 'clockFive') {
      q = generateClockQuestion('five', useStory, zone);
    } else if (pick === 'add20') {
      const roll = randFloat();
      if (roll < 0.42) {
        const a = difficulty === 'easy' ? randInt(0, 9) : randInt(2, 14);
        const b = difficulty === 'easy' ? randInt(1, 10 - Math.min(a, 9)) : randInt(1, 20 - a);
        const ans = a + b;
        q = {
          subject: 'matte',
          topic: 'Plus/Minus 0-20',
          prompt: useStory ? storyAdd(a, b, zone) : `${a} + ${b} = ?`,
          answer: String(ans),
          choices: makeMathChoices(ans, 4),
          hintHtml: buildTenFrameHint('add', a, b),
          key: `a20:${a}+${b}`
        };
      } else if (roll < 0.8) {
        const a = difficulty === 'easy' ? randInt(3, 10) : randInt(7, 20);
        const b = randInt(1, a);
        const ans = a - b;
        q = {
          subject: 'matte',
          topic: 'Plus/Minus 0-20',
          prompt: useStory ? storySub(a, b, zone) : `${a} - ${b} = ?`,
          answer: String(ans),
          choices: makeMathChoices(ans, 4),
          hintHtml: buildTenFrameHint('sub', a, b),
          key: `s20:${a}-${b}`
        };
      } else {
        const sum = difficulty === 'easy' ? 10 : randInt(9, 20);
        const a = randInt(1, sum - 1);
        const ans = sum - a;
        q = {
          subject: 'matte',
          topic: 'Okänd term',
          prompt: useStory ? storyMissingAdd(a, sum, zone) : `? + ${a} = ${sum}`,
          answer: String(ans),
          choices: makeMathChoices(ans, 4),
          hintHtml: buildTenFrameHint('missing', a, sum),
          key: `m20:${a}:${sum}`
        };
      }
    } else if (pick === 'add100') {
      const isSub = randFloat() < 0.46;
      if (!isSub) {
        const a = randInt(11, 78);
        const b = randInt(4, 99 - a);
        const ans = a + b;
        q = {
          subject: 'matte',
          topic: 'Plus/Minus 0-100',
          prompt: useStory ? storyAdd(a, b, zone) : `${a} + ${b} = ?`,
          answer: String(ans),
          choices: makeMathChoices(ans, 10),
          key: `a100:${a}+${b}`
        };
      } else {
        const a = randInt(22, 99);
        const b = randInt(5, a - 3);
        const ans = a - b;
        q = {
          subject: 'matte',
          topic: 'Plus/Minus 0-100',
          prompt: useStory ? storySub(a, b, zone) : `${a} - ${b} = ?`,
          answer: String(ans),
          choices: makeMathChoices(ans, 10),
          key: `s100:${a}-${b}`
        };
      }
    } else if (pick === 'mul5') {
      const isDiv = randFloat() < 0.28;
      const a = randInt(2, 5);
      const b = randInt(1, 10);
      if (!isDiv) {
        const ans = a * b;
        q = {
          subject: 'matte',
          topic: 'Gånger 2-5',
          prompt: useStory ? storyMul(a, b, zone) : `${a} × ${b} = ?`,
          answer: String(ans),
          choices: makeMathChoices(ans, 6),
          key: `m5:${a}x${b}`
        };
      } else {
        const total = a * b;
        q = {
          subject: 'matte',
          topic: 'Division 2-5',
          prompt: useStory ? storyDiv(total, a, zone) : `${total} ÷ ${a} = ?`,
          answer: String(b),
          choices: makeMathChoices(b, 4),
          key: `d5:${total}/${a}`
        };
      }
    } else {
      const isDiv = randFloat() < 0.25;
      const a = randInt(6, 10);
      const b = randInt(2, 10);
      if (!isDiv) {
        const ans = a * b;
        q = {
          subject: 'matte',
          topic: 'Gånger 6-10',
          prompt: useStory ? storyMul(a, b, zone) : `${a} × ${b} = ?`,
          answer: String(ans),
          choices: makeMathChoices(ans, 10),
          key: `m10:${a}x${b}`
        };
      } else {
        const total = a * b;
        q = {
          subject: 'matte',
          topic: 'Division 6-10',
          prompt: useStory ? storyDiv(total, a, zone) : `${total} ÷ ${a} = ?`,
          answer: String(b),
          choices: makeMathChoices(b, 4),
          key: `d10:${total}/${a}`
        };
      }
    }

    if (q && q.key && (!recentKeys.includes(q.key) || attempt === 11)) {
      recentKeys.push(q.key);
      if (recentKeys.length > 20) recentKeys.shift();
      return q;
    }
  }

  return {
    subject: 'matte',
    topic: 'Matte',
    prompt: '7 + 5 = ?',
    answer: '12',
    choices: shuffle(['12', '11', '13', '14'])
  };
}

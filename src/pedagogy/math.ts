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
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const ang = ((i * 30 - 90) * Math.PI) / 180;
    const x1 = 50 + Math.cos(ang) * 39;
    const y1 = 50 + Math.sin(ang) * 39;
    const x2 = 50 + Math.cos(ang) * 44;
    const y2 = 50 + Math.sin(ang) * 44;
    const lx = 50 + Math.cos(ang) * 31;
    const ly = 50 + Math.sin(ang) * 31 + 3.5;
    const num = i === 0 ? 12 : i;
    return `
      <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="currentColor" stroke-width="${i % 3 === 0 ? 2.4 : 1.3}" stroke-linecap="round"/>
      ${i % 3 === 0 ? `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">${num}</text>` : ''}
    `;
  }).join('');

  return `
    <svg viewBox="0 0 100 100" width="96" height="96" class="clock-svg">
      <circle cx="50" cy="50" r="46" fill="var(--surface)" stroke="currentColor" stroke-width="3"/>
      ${ticks}
      <line x1="50" y1="50" x2="50" y2="25" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" transform="rotate(${hAngle} 50 50)"/>
      <line x1="50" y1="50" x2="50" y2="15" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round" transform="rotate(${mAngle} 50 50)"/>
      <circle cx="50" cy="50" r="3.5" fill="#ef4444"/>
    </svg>
  `;
}

function formatSwedishClock(hour12: number, minute: number): string {
  const nextH = hour12 === 12 ? 1 : hour12 + 1;
  if (minute === 0) return `klockan ${hour12}`;
  if (minute === 30) return `halv ${nextH}`;
  if (minute === 15) return `kvart över ${hour12}`;
  return `kvart i ${nextH}`;
}

function storyAdd(a: number, b: number, zone: ZoneId): string {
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
  if (zone === 3 && randFloat() < 0.65) return pickOne(z3);
  if (zone === 2 && randFloat() < 0.65) return pickOne(z2);
  return pickOne(z1);
}

function storySub(a: number, b: number, zone: ZoneId): string {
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
  if (zone === 3 && randFloat() < 0.65) return pickOne(z3);
  if (zone === 2 && randFloat() < 0.65) return pickOne(z2);
  return pickOne(z1);
}

function storyMissingAdd(a: number, sum: number, zone: ZoneId): string {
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
  if (zone === 3 && randFloat() < 0.6) return pickOne(z3);
  if (zone === 2 && randFloat() < 0.6) return pickOne(z2);
  return pickOne(z1);
}

function storyMul(a: number, b: number, zone: ZoneId): string {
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
  if (zone === 3 && randFloat() < 0.65) return pickOne(z3);
  if (zone === 2 && randFloat() < 0.65) return pickOne(z2);
  return pickOne(z1);
}

function storyDiv(total: number, groups: number, zone: ZoneId): string {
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
  if (zone === 3 && randFloat() < 0.6) return pickOne(z3);
  if (zone === 2 && randFloat() < 0.6) return pickOne(z2);
  return pickOne(z1);
}

function generateClockOrDoubleQuestion(allowStory: boolean, zone: ZoneId): Question {
  if (randFloat() < 0.55) {
    const hour = randInt(1, 12);
    const minute = pickOne([0, 30, 15, 45] as const);
    const ans = formatSwedishClock(hour, minute);
    const set = new Set<string>([ans]);
    let guard = 0;
    while (set.size < 4 && guard < 30) {
      guard++;
      const fh = randFloat() < 0.5 ? hour : randInt(1, 12);
      const fm = pickOne([0, 30, 15, 45] as const);
      set.add(formatSwedishClock(fh, fm));
    }
    const prompt = allowStory
      ? pickOne(
          zone === 3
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
    return {
      subject: 'matte',
      topic: 'Klockan',
      prompt,
      visualHtml: svgClock(hour, minute),
      answer: ans,
      choices: shuffle(Array.from(set)),
      key: `clk:${hour}:${minute}`
    };
  }

  const isDouble = randFloat() < 0.5;
  if (isDouble) {
    const n = randInt(2, 15);
    const ans = n * 2;
    const prompt = allowStory
      ? pickOne([
          `Din röda runa gör DUBBELT så mycket skada! Vad är dubbelt av ${n}?`,
          zone === 3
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
        zone === 3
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

export function generateMathQuestion(
  settings: AdultSettings,
  difficulty: Difficulty = 'normal',
  allowStory = true,
  recentKeys: string[] = [],
  zone: ZoneId = 1
): Question {
  const pools: string[] = [];
  if (settings.mathAdd20) pools.push('add20');
  if (settings.mathAdd100) pools.push('add100');
  if (settings.mathMul5) pools.push('mul5');
  if (settings.mathMul10) pools.push('mul10');
  if (settings.mathClockDouble) pools.push('clockDouble');
  if (pools.length === 0) pools.push('add20');

  const useStory = allowStory && settings.mathStories && randFloat() < 0.52;

  for (let attempt = 0; attempt < 12; attempt++) {
    let pick = pickOne(pools);
    if (difficulty === 'hard' && pools.length > 1 && randFloat() < 0.65) {
      pick = pools[pools.length - 1];
    } else if (difficulty === 'easy' && pools.length > 1 && randFloat() < 0.65) {
      pick = pools[0];
    }

    let q: Question | null = null;

    if (pick === 'clockDouble') {
      q = generateClockOrDoubleQuestion(useStory, zone);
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

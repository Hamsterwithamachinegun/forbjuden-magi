export class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx && AudioCtx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.6);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType = 'triangle',
    vol = 0.12,
    delay = 0,
    endFreq?: number
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  private noiseBurst(
    dur: number,
    filterType: BiquadFilterType,
    startFreq: number,
    endFreq: number,
    vol = 0.18,
    delay = 0
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    filter.Q.setValueAtTime(1.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  click(): void {
    this.tone(540, 0.055, 'triangle', 0.08, 0, 620);
  }

  /** Punchy forbidden-magic spell hit when the player answers right! */
  hit(isCombo = false): void {
    // 1. Deep sub-bass impact thump
    this.tone(165, 0.19, 'sine', 0.24, 0, 38);
    // 2. Crisp fiery magic crackle/whoosh
    this.noiseBurst(0.16, 'bandpass', 1900, 360, 0.22, 0);
    // 3. Arcane crimson snap & satisfying chime confirm
    this.tone(420, 0.14, 'sawtooth', 0.11, 0, 140);
    this.tone(660, 0.11, 'triangle', 0.11, 0.03, 880);
    if (isCombo) {
      // Extra critical-hit sparkle on combos!
      this.tone(880, 0.14, 'triangle', 0.12, 0.07, 1320);
      this.tone(1320, 0.18, 'sine', 0.1, 0.11);
    }
  }

  /** Heavier dull thud when the enemy hits the hero */
  enemyHit(): void {
    this.tone(125, 0.22, 'sawtooth', 0.16, 0, 42);
    this.noiseBurst(0.14, 'lowpass', 720, 140, 0.2, 0);
  }

  shield(): void {
    this.tone(392, 0.12, 'sine', 0.13, 0, 523);
    this.tone(659, 0.18, 'triangle', 0.13, 0.05, 784);
    this.noiseBurst(0.09, 'highpass', 2400, 1200, 0.06, 0.02);
  }

  heal(): void {
    this.tone(523, 0.14, 'sine', 0.11);
    this.tone(659, 0.14, 'sine', 0.11, 0.08);
    this.tone(784, 0.22, 'sine', 0.13, 0.16);
    this.tone(1046, 0.24, 'triangle', 0.08, 0.22);
  }

  wrong(): void {
    this.tone(220, 0.15, 'sawtooth', 0.11, 0, 195);
    this.tone(165, 0.24, 'sawtooth', 0.11, 0.11, 130);
  }

  coin(): void {
    this.tone(987, 0.08, 'sine', 0.11);
    this.tone(1318, 0.2, 'sine', 0.12, 0.07);
  }

  rune(): void {
    [440, 554, 659, 880].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.11, i * 0.08));
  }

  /** Rising musical chime for each lit stone in Run-ormen! */
  runeStep(stepIdx: number): void {
    const scale = [392, 440, 493.88, 587.33, 659.25, 783.99, 880, 987.77];
    const base = scale[Math.min(scale.length - 1, Math.max(0, stepIdx))];
    this.tone(base, 0.16, 'triangle', 0.14, 0, base * 1.03);
    this.tone(base * 1.5, 0.14, 'sine', 0.07, 0.03);
  }

  /** Dramatic monster collapse + triumphant fantasy fanfare! */
  monsterDefeated(): void {
    // 1. Monster collapse boom + poof
    this.tone(140, 0.28, 'sine', 0.24, 0, 32);
    this.noiseBurst(0.26, 'lowpass', 1200, 180, 0.22, 0.02);
    // 2. Heroic victory arpeggio (D major chord + high sparkle)
    const notes = [293.66, 369.99, 440, 587.33];
    notes.forEach((f, i) => {
      const t = 0.16 + i * 0.085;
      this.tone(f, 0.28, 'triangle', 0.13, t);
      this.tone(f * 2, 0.2, 'sine', 0.05, t + 0.01);
    });
    // Final resonant chord swell
    this.tone(587.33, 0.45, 'triangle', 0.11, 0.44);
    this.tone(880, 0.48, 'sine', 0.08, 0.46);
  }

  /** Epic boss defeat explosion + grand victory fanfare! */
  bossDefeated(): void {
    this.tone(120, 0.4, 'sine', 0.26, 0, 28);
    this.noiseBurst(0.42, 'lowpass', 1600, 140, 0.26, 0);
    const melody = [293.66, 369.99, 440, 587.33, 440, 587.33, 739.99, 880];
    melody.forEach((f, i) => {
      const t = 0.22 + i * 0.095;
      this.tone(f, 0.34, 'triangle', 0.14, t);
      this.tone(f * 0.5, 0.32, 'sine', 0.09, t);
    });
  }

  levelUp(): void {
    [392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => {
      this.tone(f, 0.3, 'triangle', 0.13, i * 0.09);
      this.tone(f * 1.5, 0.22, 'sine', 0.05, i * 0.09 + 0.02);
    });
  }

  bossWarn(): void {
    this.tone(150, 0.26, 'sawtooth', 0.15, 0, 120);
    this.tone(115, 0.36, 'sawtooth', 0.16, 0.22, 85);
    this.noiseBurst(0.24, 'lowpass', 500, 180, 0.12, 0.18);
  }

  /** Metallic parry clang + bright counter-strike hit for Perfect Block! */
  perfectBlock(): void {
    this.tone(1046, 0.16, 'triangle', 0.16, 0, 1568);
    this.tone(784, 0.22, 'sine', 0.14, 0.02, 1175);
    this.noiseBurst(0.11, 'highpass', 3200, 1400, 0.12, 0);
    // Punchy counter-hit boom right after the parry clang
    this.tone(190, 0.18, 'sine', 0.22, 0.09, 48);
    this.tone(587, 0.18, 'triangle', 0.13, 0.11, 880);
  }

  /** Massive forbidden-red Blodstorm Ultimate blast! */
  ultimate(): void {
    // Rising dark arcane charge
    this.tone(110, 0.22, 'sawtooth', 0.13, 0, 440);
    this.tone(220, 0.22, 'triangle', 0.11, 0.02, 660);
    // Thunderous impact explosion
    this.tone(150, 0.44, 'sine', 0.28, 0.16, 28);
    this.noiseBurst(0.42, 'bandpass', 2400, 220, 0.28, 0.15);
    this.tone(330, 0.3, 'sawtooth', 0.14, 0.17, 110);
    // Heroic crimson power chord ring-out
    this.tone(587.33, 0.38, 'triangle', 0.12, 0.22);
    this.tone(880, 0.44, 'sine', 0.1, 0.26);
  }

  /** Rapid PANG-PANG-PANG + mega KROSS finisher for Bestkämpen! */
  ultimateBerserker(): void {
    // Low beast battle-roar
    this.tone(115, 0.24, 'sawtooth', 0.15, 0, 72);
    // 3 rapid punch impacts (PANG - PANG - PANG!)
    [0.05, 0.22, 0.39].forEach((t, idx) => {
      const pitch = 175 + idx * 24;
      this.tone(pitch, 0.13, 'sine', 0.26, t, 42);
      this.noiseBurst(0.11, 'bandpass', 1700 + idx * 250, 280, 0.24, t);
      this.tone(310 + idx * 40, 0.08, 'square', 0.09, t, 120);
    });
    // Huge KROSS finisher smash + shield shatter ring
    this.tone(155, 0.44, 'sine', 0.3, 0.57, 26);
    this.noiseBurst(0.36, 'lowpass', 2200, 160, 0.3, 0.56);
    this.tone(520, 0.22, 'sawtooth', 0.12, 0.58, 110);
    this.tone(784, 0.28, 'triangle', 0.1, 0.62, 587);
  }

  /** Bone-rattling 3-skeleton charge + toxic green rot explosion for Pestnekromantikern! */
  ultimateNecro(): void {
    // Spooky rising necromantic summon hum
    this.tone(146.83, 0.32, 'triangle', 0.13, 0, 293.66);
    this.tone(220, 0.3, 'sine', 0.1, 0.03, 349.23);
    // Rapid bone-clatter skeleton rush (klapp-klapp-klapp-klapp!)
    [0.08, 0.17, 0.26, 0.35, 0.44].forEach((t, idx) => {
      this.tone(760 + (idx % 3) * 140, 0.045, 'square', 0.08, t, 420);
      this.noiseBurst(0.045, 'highpass', 2600, 1200, 0.09, t);
    });
    // Bubbly emerald rot explosion on impact
    this.tone(130, 0.42, 'sine', 0.26, 0.42, 34);
    this.noiseBurst(0.38, 'bandpass', 1400, 260, 0.25, 0.41);
    this.tone(392, 0.22, 'sine', 0.11, 0.48, 523);
    this.tone(523.25, 0.32, 'triangle', 0.1, 0.56, 659.25);
  }

  /** Bright, playful 4-note golden fanfare when unlocking a pedagogical achievement! */
  achievement(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      const t = idx * 0.085;
      this.tone(f, idx === 3 ? 0.38 : 0.14, 'triangle', 0.15, t);
      this.tone(f * 1.5, idx === 3 ? 0.28 : 0.09, 'sine', 0.06, t + 0.015);
    });
  }

  /** Mystical carved-stone rune lock-in chime that rises with each rune slot (1..5) and rune pitch! */
  runeCollect(slotCount: number, baseFreq = 392): void {
    const mult = 1 + Math.max(0, Math.min(4, slotCount - 1)) * 0.11;
    const f1 = baseFreq * mult;
    this.tone(f1 * 0.5, 0.2, 'sine', 0.16, 0, f1 * 0.75);
    this.tone(f1, 0.24, 'triangle', 0.15, 0.03, f1 * 1.02);
    this.tone(f1 * 1.5, 0.3, 'sine', 0.11, 0.1);
    if (slotCount >= 5) {
      // Extra arcane chord burst when completing the 5-rune circle!
      this.tone(f1 * 2, 0.42, 'triangle', 0.14, 0.18);
      this.noiseBurst(0.22, 'bandpass', 1800, 600, 0.14, 0.14);
    }
  }

  /** Blinding solar ascension fanfare when Ljusguden enters Form 2: SUPERNOVA! */
  bossTransform(): void {
    // Deep heavenly rumble + rising solar sweep
    this.tone(92.5, 0.55, 'sawtooth', 0.18, 0, 185);
    this.tone(185, 0.5, 'triangle', 0.15, 0.08, 554.37);
    this.noiseBurst(0.45, 'bandpass', 900, 3200, 0.22, 0.12);
    // Radiant golden supernova chord explosion
    const chord = [293.66, 440, 587.33, 880, 1174.66];
    chord.forEach((f, i) => {
      this.tone(f, 0.62, i < 2 ? 'sawtooth' : 'triangle', 0.12, 0.34 + i * 0.03);
    });
    this.noiseBurst(0.42, 'highpass', 2400, 900, 0.2, 0.34);
  }
}

export const SFX = new SoundEngine();

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export function speakSv(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'sv-SE';
    u.rate = 0.94;
    window.speechSynthesis.speak(u);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

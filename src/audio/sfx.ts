export class SoundEngine {
  private ctx: AudioContext | null = null;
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

  private tone(freq: number, dur: number, type: OscillatorType = 'triangle', vol = 0.12, delay = 0): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  click(): void { this.tone(520, 0.06, 'triangle', 0.08); }

  hit(): void {
    this.tone(180, 0.12, 'sawtooth', 0.14);
    this.tone(95, 0.18, 'square', 0.11, 0.04);
  }

  shield(): void {
    this.tone(420, 0.12, 'sine', 0.12);
    this.tone(640, 0.16, 'triangle', 0.12, 0.06);
  }

  heal(): void {
    this.tone(523, 0.12, 'sine', 0.1);
    this.tone(659, 0.12, 'sine', 0.1, 0.08);
    this.tone(784, 0.2, 'sine', 0.12, 0.16);
  }

  wrong(): void {
    this.tone(220, 0.14, 'sawtooth', 0.11);
    this.tone(165, 0.22, 'sawtooth', 0.11, 0.1);
  }

  coin(): void {
    this.tone(987, 0.08, 'sine', 0.1);
    this.tone(1318, 0.18, 'sine', 0.11, 0.07);
  }

  rune(): void {
    [440, 554, 659, 880].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.11, i * 0.08));
  }

  levelUp(): void {
    [392, 493, 587, 784, 987].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.13, i * 0.09));
  }

  bossWarn(): void {
    this.tone(140, 0.25, 'sawtooth', 0.15);
    this.tone(110, 0.35, 'sawtooth', 0.15, 0.22);
  }
}

export const SFX = new SoundEngine();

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

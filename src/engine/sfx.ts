// Sound effects made in code with the Web Audio API, so there are no audio files to load.
import type { GameEvent } from './rules';

const VOLUME = 0.35;

export interface Sfx {
  /** Browsers only allow sound after a click or key press, so call this from start(). */
  unlock(): void;
  play(event: GameEvent): void;
  /** One keyboard click. `focus` runs from 0 to 1 and raises the pitch. */
  type(focus: number): void;
  /** The pulse of the last minute. `urgency` runs from 0 to 1. */
  beat(urgency: number): void;
  /** One thump of the party next door. */
  party(): void;
  thunder(): void;
  toggleMute(): void;
  isMuted(): boolean;
  /** Holds every sound where it is during a pause. */
  freeze(on: boolean): void;
  destroy(): void;
}

export function createSfx(): Sfx {
  let ctx: AudioContext | null = null;
  let out: GainNode | null = null;
  let noise: AudioBuffer | null = null;
  let muted = false;

  /** A note that slides from one pitch to another and fades out. */
  function tone(type: OscillatorType, from: number, to: number, start: number, length: number, volume: number) {
    if (!ctx || !out) return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }

  /** A burst of filtered noise, for clicks and crackles. */
  function hiss(frequency: number, start: number, length: number, volume: number) {
    if (!ctx || !out || !noise) return;
    const t = ctx.currentTime + start;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    source.connect(filter).connect(gain).connect(out);
    source.start(t, Math.random() * 0.5, length + 0.02);
  }

  const notes = (pitches: number[], step: number, length: number, type: OscillatorType = 'triangle') =>
    pitches.forEach((p, i) => tone(type, p, p, i * step, length, 0.4));

  const sounds: Record<GameEvent, () => void> = {
    warning: () => {
      tone('sawtooth', 220, 208, 0, 0.18, 0.2);
      tone('sawtooth', 220, 196, 0.24, 0.3, 0.2);
    },
    strike: () => {
      tone('square', 320, 45, 0, 0.55, 0.35);
      hiss(900, 0, 0.35, 0.7);
    },
    dodge: () => notes([523, 784, 1047], 0.07, 0.18),
    fixed: () => notes([392, 523, 659], 0.09, 0.25),
    submit: () => notes([523, 659, 784], 0.1, 0.25),
    print: () => [0, 0.35, 0.7, 1.05].forEach((t) => hiss(1200, t, 0.25, 0.4)),
    staple: () => {
      hiss(2600, 0, 0.05, 0.9);
      tone('square', 160, 90, 0, 0.08, 0.35);
    },
    cook: () => hiss(3200, 0, 0.3, 0.35),
    eat: () => notes([330, 392, 494, 659], 0.08, 0.2),
    laundry: () => hiss(700, 0, 0.25, 0.5),
    wash: () => notes([587, 784, 988], 0.12, 0.2, 'sine'),
    sleep: () => tone('sine', 330, 165, 0, 0.7, 0.3),
    wake: () => notes([392, 587], 0.1, 0.2, 'sine'),
    take: () => tone('sine', 520, 700, 0, 0.08, 0.35),
    meow: () => tone('triangle', 620, 380, 0, 0.45, 0.35),
    scrub: () => hiss(2200, 0, 0.14, 0.45),
    open: () => tone('sine', 420, 620, 0, 0.09, 0.3),
    save: () => notes([880, 1175], 0.06, 0.12, 'sine'),
    charge: () => tone('sine', 180, 520, 0, 0.4, 0.4),
    pickup: () => notes([659, 988], 0.08, 0.22, 'square'),
    dead: () => tone('triangle', 440, 60, 0, 0.9, 0.5),
    golden: () => notes([1319, 1760], 0.05, 0.1, 'sine'),
    golden_hit: () => notes([784, 1047, 1319, 1568], 0.05, 0.16),
    golden_miss: () => tone('triangle', 260, 150, 0, 0.25, 0.3),
    brew: () => [0, 0.4, 0.8].forEach((t) => hiss(500, t, 0.35, 0.35)),
    sip: () => {
      hiss(1500, 0, 0.25, 0.3);
      notes([523, 659, 880], 0.07, 0.15);
    },
    blink: () => tone('sine', 300, 520, 0, 0.08, 0.25),
    doze: () => tone('sine', 280, 90, 0, 1.1, 0.35),
    bonk: () => {
      tone('sine', 210, 70, 0, 0.16, 0.9);
      hiss(300, 0, 0.07, 0.9);
      notes([1568, 1319, 1568, 1319], 0.09, 0.08, 'sine');
    },
    startle: () => {
      tone('sawtooth', 520, 1250, 0, 0.16, 0.22);
      tone('sawtooth', 1250, 480, 0.16, 0.3, 0.2);
    },
    slam: () => {
      hiss(320, 0, 0.16, 1);
      tone('square', 120, 45, 0, 0.16, 0.5);
    },
    knock: () => [0, 0.2, 0.4].forEach((t) => {
      tone('sine', 190, 90, t, 0.1, 0.9);
      hiss(420, t, 0.06, 0.8);
    }),
    slap: () => {
      hiss(1900, 0, 0.09, 1);
      hiss(700, 0.02, 0.14, 0.7);
      tone('square', 300, 120, 0, 0.09, 0.3);
    },
    answer: () => hiss(600, 0, 0.35, 0.35),
    snack: () => notes([440, 554, 659], 0.1, 0.25, 'sine'),
    borrowed: () => notes([330, 262], 0.14, 0.25, 'square'),
    ignored: () => tone('triangle', 300, 180, 0, 0.5, 0.35),
    rage: () => {
      tone('sawtooth', 90, 45, 0, 0.9, 0.5);
      hiss(250, 0, 0.8, 0.9);
    },
    rage_over: () => notes([523, 659, 784, 1047], 0.08, 0.3, 'square'),
    win: () => notes([523, 659, 784, 1047, 1319], 0.12, 0.4),
    lose: () => notes([392, 370, 349, 262], 0.22, 0.5, 'sawtooth'),
  };

  return {
    unlock() {
      if (!ctx) {
        ctx = new AudioContext();
        out = ctx.createGain();
        out.gain.value = muted ? 0 : VOLUME;
        out.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      void ctx.resume();
    },
    play: (event) => sounds[event](),
    type: (focus) => hiss(1800 + 1600 * focus + Math.random() * 500, 0, 0.035, 0.5),
    beat(urgency) {
      tone('sine', 95, 48, 0, 0.16, 0.5 + 0.4 * urgency);
      tone('triangle', 440 + 220 * urgency, 440 + 220 * urgency, 0, 0.06, 0.06 + 0.12 * urgency);
    },
    party: () => tone('sine', 80, 46, 0, 0.14, 0.22),
    thunder() {
      hiss(110, 0, 1.6, 0.9);
      tone('sine', 60, 32, 0.05, 1.4, 0.35);
    },
    isMuted: () => muted,
    freeze: (on) => void (on ? ctx?.suspend() : ctx?.resume()),
    toggleMute() {
      muted = !muted;
      if (out) out.gain.value = muted ? 0 : VOLUME;
    },
    destroy() {
      void ctx?.close();
      ctx = out = null;
    },
  };
}

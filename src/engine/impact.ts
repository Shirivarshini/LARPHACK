// Big moments: shaking, sparks, flying pages, stamps and slow motion. Only for show, the rules never see them.
import { murphyShape } from './murphyShape';
import '../styles/impact.css';

const SLOW = 0.25; // of normal speed
const SLOW_SECONDS = 0.5;

export interface Point {
  x: number;
  y: number;
}

export interface Impact {
  /** Each point is in CSS pixels, or null when it is out of sight. */
  powerCut(breaker: Point | null): void;
  fileCrash(laptop: Point): void;
  dodge(): void;
  slam(): void;
  /** Stars round his head. */
  bonk(head: Point): void;
  /** A shake for the hand meeting the cheek. */
  slap(): void;
  /** Holds every effect where it is during a pause. */
  freeze(on: boolean): void;
  /** Two disasters are coming. */
  rage(): void;
  /** The whole screen sways, for too much coffee. */
  wobble(on: boolean): void;
  /** Murphy's shadow crossing a close-up, where his shadow on the wall can't be seen. */
  shadow(seconds: number): void;
  /** How fast the game should run right now. */
  speed(now: number): number;
  clear(): void;
  destroy(): void;
}

export const prefersCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createImpact(canvas: HTMLCanvasElement): Impact {
  const stage = canvas.parentElement!;
  const layer = document.createElement('div');
  layer.className = 'impact';
  layer.setAttribute('aria-hidden', 'true');
  stage.append(layer);
  let slowUntil = 0;
  let shaking: Animation | null = null;
  let swaying: Animation | null = null;

  /** Adds something for one animation, then takes it away. */
  function show(className: string, frames: Keyframe[], options: KeyframeAnimationOptions, at?: Point) {
    const element = document.createElement('div');
    element.className = className;
    if (at) Object.assign(element.style, { left: `${at.x}px`, top: `${at.y}px` });
    layer.append(element);
    const animation = element.animate(frames, { fill: 'both', ...options });
    animation.onfinish = () => element.remove();
    return element;
  }

  function shake(pixels: number, ms: number) {
    if (prefersCalm()) return;
    const steps = 9;
    const frames = Array.from({ length: steps + 1 }, (_, i) => {
      const size = i === steps ? 0 : pixels * (1 - i / steps);
      const angle = i * 2.4;
      return { transform: `translate(${Math.cos(angle) * size}px, ${Math.sin(angle) * size}px)` };
    });
    shaking?.cancel();
    shaking = stage.animate(frames, { duration: ms, easing: 'linear' });
  }

  /** Throws pieces out from a point. They slow down sideways and fall. */
  function burst(className: string, from: Point, count: number, reach: number, fall: number, ms: number) {
    if (prefersCalm()) return;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.6;
      const far = reach * (0.45 + Math.random() * 0.55);
      const x = Math.cos(angle) * far;
      const y = Math.sin(angle) * far * 0.7 - reach * 0.35;
      const spin = (Math.random() - 0.5) * 900;
      show(
        className,
        [
          { transform: 'translate(-50%, -50%) scale(0.3)', opacity: 1, easing: 'cubic-bezier(0.1, 0.7, 0.4, 1)' },
          { transform: `translate(${x}px, ${y}px) rotate(${spin * 0.6}deg)`, opacity: 1, offset: 0.4, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
          { transform: `translate(${x * 1.3}px, ${y + fall}px) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: ms * (0.75 + Math.random() * 0.4) },
        from,
      );
    }
  }

  /** A word with stars circling under it. */
  function stars(text: string, at: Point) {
    const calm = prefersCalm();
    shake(4, 180);
    const word = show('impact-bonk', [{ opacity: 0, scale: calm ? 1 : 0.4 }, { opacity: 1, scale: 1, offset: 0.15 }, { opacity: 1, scale: 1, offset: 0.7 }, { opacity: 0, scale: 1 }], { duration: 800 }, at);
    word.textContent = text;
    for (let i = 0; i < 5; i++) {
      const spot = (turn: number) => {
        const angle = (i / 5 + turn) * Math.PI * 2;
        return `translate(-50%, -50%) translate(${Math.cos(angle) * 30}px, ${Math.sin(angle) * 10}px)`;
      };
      const frames = Array.from({ length: 13 }, (_, k) => ({ transform: spot(calm ? 0 : k / 9), opacity: k === 12 ? 0 : 1 }));
      show('impact-star', frames, { duration: 1100 }, at);
    }
  }

  return {
    powerCut(breaker) {
      shake(11, 480);
      if (breaker) burst('impact-spark', breaker, 26, 120, 150, 850);
    },
    fileCrash(laptop) {
      shake(5, 260);
      burst('impact-page', laptop, 16, Math.min(420, stage.clientWidth * 0.38), 380, 1500);
    },
    dodge() {
      const calm = prefersCalm();
      if (!calm) slowUntil = performance.now() + SLOW_SECONDS * 1000;
      const stamp = show(
        'impact-stamp',
        calm
          ? [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]
          : [
              { opacity: 0, scale: 2.6, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
              { opacity: 1, scale: 0.94, offset: 0.14 },
              { opacity: 1, scale: 1, offset: 0.2 },
              { opacity: 1, scale: 1, offset: 0.78 },
              { opacity: 0, scale: 1.04 },
            ],
        { duration: 1300 },
      );
      stamp.textContent = 'DODGED!';
    },
    slam: () => shake(7, 240),
    slap: () => shake(9, 200), // the door close-up draws the word
    freeze(on) {
      for (const animation of [...layer.getAnimations({ subtree: true }), ...(shaking ? [shaking] : []), ...(swaying ? [swaying] : [])]) {
        if (animation.playState !== (on ? 'running' : 'paused')) continue;
        if (on) animation.pause();
        else animation.play();
      }
    },
    bonk: (head) => stars('Bonk!', head),
    rage() {
      shake(6, 700);
      const stamp = show('impact-stamp', [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500 });
      stamp.textContent = 'RAGE!';
    },
    wobble(on) {
      if (!on || prefersCalm()) {
        swaying?.cancel();
        swaying = null;
      } else if (!swaying) {
        // On `translate` and `rotate`, so a shake can happen on top.
        swaying = stage.animate(
          [
            { translate: '0 0', rotate: '0deg' },
            { translate: '7px -4px', rotate: '0.7deg' },
            { translate: '-3px 5px', rotate: '-0.4deg' },
            { translate: '-8px -2px', rotate: '-0.8deg' },
            { translate: '0 0', rotate: '0deg' },
          ],
          { duration: 1900, iterations: Infinity, easing: 'ease-in-out' },
        );
      }
    },
    shadow(seconds) {
      const element = show(
        'impact-shadow',
        prefersCalm()
          ? [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }]
          : [
              { opacity: 0, transform: 'translateX(28vw)' },
              { opacity: 1, offset: 0.25 },
              { opacity: 1, offset: 0.75 },
              { opacity: 0, transform: 'translateX(-28vw)' },
            ],
        { duration: seconds * 1000 },
      );
      element.innerHTML = `<svg viewBox="0 0 100 140"><path d="${murphyShape}" /></svg>`;
    },
    speed: (now) => (now < slowUntil ? SLOW : 1),
    clear() {
      slowUntil = 0;
      shaking?.cancel();
      swaying?.cancel();
      swaying = null;
      layer.replaceChildren();
    },
    destroy() {
      shaking?.cancel();
      swaying?.cancel();
      layer.remove();
    },
  };
}

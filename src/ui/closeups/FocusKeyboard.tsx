import { useEffect, useRef, useState } from 'react';
import '../../styles/closeup-focus.css';

interface KeySpec {
  id: number;
  kind: 'normal' | 'wide' | 'space';
  dist: number;
}

const ROW_LAYOUTS: ReadonlyArray<ReadonlyArray<'normal' | 'wide' | 'space'>> = [
  ['wide', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'wide'],
  ['wide', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'normal', 'wide'],
  ['wide', 'normal', 'normal', 'space', 'normal', 'normal', 'wide'],
];

const KEY_WEIGHT: Record<'normal' | 'wide' | 'space', number> = {
  normal: 1,
  wide: 1.55,
  space: 5.5,
};

const KEY_ROWS: ReadonlyArray<ReadonlyArray<KeySpec>> = (() => {
  let id = 0;
  return ROW_LAYOUTS.map((row, rowIndex) => {
    const total = row.reduce((sum, kind) => sum + KEY_WEIGHT[kind], 0);
    let cursor = 0;
    return row.map((kind) => {
      const w = KEY_WEIGHT[kind];
      const center = (cursor + w / 2) / total;
      cursor += w;
      const dx = Math.abs(center - 0.5) * 2;
      const dy = Math.abs(rowIndex - 1) * 0.16;
      const dist = Math.min(1, Math.hypot(dx, dy));
      return { id: id++, kind, dist };
    });
  });
})();

const TOTAL_KEYS = KEY_ROWS.reduce((sum, row) => sum + row.length, 0);
const PAGE_IDS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export function FocusBadge() {
  return (
    <span className="focus-badge" role="status">
      <svg
        className="focus-badge-icon"
        viewBox="0 0 16 16"
        width="13"
        height="13"
        aria-hidden="true"
      >
        <path
          d="M9 1.5L3.5 9h4L7 14.5L12.5 7h-4L9 1.5z"
          fill="currentColor"
        />
      </svg>
      <span>Full focus: 2x speed</span>
    </span>
  );
}

export function FocusPages({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="focus-pages" aria-hidden="true">
      {PAGE_IDS.map((n) => (
        <span key={n} className={`focus-page focus-page-${n}`}>
          <svg className="focus-page-lines" viewBox="0 0 28 36">
            <path d="M19 0v7h9" fill="none" stroke="#c8c1b0" strokeWidth="1.5" />
            <path
              d="M5 12h16M5 17h18M5 22h15M5 27h11"
              stroke="#6b6e78"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}

export function FocusKeyboard({ focus, active }: { focus: number; active: boolean }) {
  const effectiveFocus = active ? Math.max(0, Math.min(1, focus)) : 0;
  const fullFocus = effectiveFocus >= 0.98;

  const [rising, setRising] = useState(false);
  const [tapping, setTapping] = useState<readonly number[]>([]);
  const prevFocusRef = useRef(effectiveFocus);
  const decayTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const prev = prevFocusRef.current;
    prevFocusRef.current = effectiveFocus;

    if (effectiveFocus > prev + 0.0001) {
      setRising(true);
      if (decayTimerRef.current !== null) {
        window.clearTimeout(decayTimerRef.current);
      }
      decayTimerRef.current = window.setTimeout(() => {
        setRising(false);
        decayTimerRef.current = null;
      }, 220);
    } else if (effectiveFocus <= 0) {
      setRising(false);
      if (decayTimerRef.current !== null) {
        window.clearTimeout(decayTimerRef.current);
        decayTimerRef.current = null;
      }
    }
  }, [effectiveFocus]);

  useEffect(() => {
    return () => {
      if (decayTimerRef.current !== null) {
        window.clearTimeout(decayTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!rising) {
      setTapping([]);
      return;
    }

    const pickKeys = () => {
      const first = Math.floor(Math.random() * TOTAL_KEYS);
      const second = Math.random() > 0.45 ? Math.floor(Math.random() * TOTAL_KEYS) : -1;
      setTapping(second >= 0 && second !== first ? [first, second] : [first]);
    };

    pickKeys();
    const id = window.setInterval(pickKeys, 90);
    return () => window.clearInterval(id);
  }, [rising]);

  return (
    <div
      className={fullFocus ? 'laptop-deck focus-deck focus-deck-full' : 'laptop-deck focus-deck'}
      aria-hidden="true"
    >
      <div className="laptop-hinge" />
      <div className="laptop-deck-body focus-deck-body">
        <div className="focus-keys">
          {KEY_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="focus-row">
              {row.map((key) => {
                const intensity = fullFocus
                  ? 1
                  : effectiveFocus <= 0
                    ? 0
                    : Math.max(0, Math.min(1, (effectiveFocus - key.dist * 0.85) / 0.22));
                const isTapped = tapping.includes(key.id);
                const sizeClass =
                  key.kind === 'space'
                    ? ' focus-key-space'
                    : key.kind === 'wide'
                      ? ' focus-key-wide'
                      : '';
                const tapClass = isTapped ? ' focus-key-tap' : '';

                return (
                  <span key={key.id} className={`focus-key${sizeClass}${tapClass}`}>
                    {intensity > 0 && (
                      <span className="focus-key-glow" style={{ opacity: intensity }} />
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="laptop-base-lip">
        <span className="laptop-notch" />
      </div>
    </div>
  );
}

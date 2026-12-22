import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import type { GameActions, GameState } from '../../types/game';
import '../../styles/closeup-focus.css';

interface GoldenKeyProps {
  golden: GameState['golden'];
  work: number;
  normalWriting: boolean;
  actions: GameActions;
}

type Outcome = {
  kind: 'hit' | 'miss';
  key: string;
  id: number;
};

const RING_RADIUS = 66;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const SPARK_IDS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export function GoldenKey({ golden, work, normalWriting, actions }: GoldenKeyProps) {
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const prevRef = useRef<{ golden: GameState['golden']; work: number }>({ golden, work });
  const seqRef = useRef(0);
  const lastPointerDownRef = useRef(0);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = { golden, work };

    if (golden !== null) {
      lastPointerDownRef.current = 0;
      setOutcome(null);
      return;
    }

    if (prev.golden !== null) {
      const gained = work - prev.work;
      if (gained >= 2) {
        seqRef.current += 1;
        setOutcome({ kind: 'hit', key: prev.golden.key, id: seqRef.current });
      } else if (normalWriting) {
        seqRef.current += 1;
        setOutcome({ kind: 'miss', key: prev.golden.key, id: seqRef.current });
      } else {
        setOutcome(null);
      }
    }
  }, [golden, work, normalWriting]);

  useEffect(() => {
    if (!outcome) return;
    const ms = outcome.kind === 'hit' ? 720 : 800;
    const timer = window.setTimeout(() => setOutcome(null), ms);
    return () => window.clearTimeout(timer);
  }, [outcome]);

  if (golden !== null) {
    const left = Math.max(0, Math.min(1, golden.left));
    const dashOffset = RING_CIRCUMFERENCE * (1 - left);
    const urgent = left < 0.35;

    const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      lastPointerDownRef.current = Date.now();
      actions.act('golden');
    };

    const handleClick = () => {
      if (Date.now() - lastPointerDownRef.current < 500) {
        lastPointerDownRef.current = 0;
        return;
      }
      actions.act('golden');
    };

    return (
      <div className="golden-wrap">
        <div className="golden-ring-wrap">
          <svg className="golden-ring" viewBox="0 0 144 144" aria-hidden="true">
            <circle className="golden-ring-track" cx="72" cy="72" r={RING_RADIUS} />
            <circle
              className={urgent ? 'golden-ring-fill golden-ring-urgent' : 'golden-ring-fill'}
              cx="72"
              cy="72"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <button
            type="button"
            className="golden-key"
            aria-label={`Golden sentence: press ${golden.key}`}
            onPointerDown={handlePointerDown}
            onClick={handleClick}
          >
            <span className="golden-key-top">
              <span className="golden-key-letter">{golden.key}</span>
            </span>
          </button>
        </div>
        <span className="golden-hint">Hit it!</span>
      </div>
    );
  }

  if (outcome?.kind === 'hit') {
    return (
      <div key={outcome.id} className="golden-wrap" role="status" aria-live="polite">
        <div className="golden-result golden-hit">
          <div className="golden-sparks" aria-hidden="true">
            {SPARK_IDS.map((n) => (
              <span key={n} className={`golden-spark golden-spark-${n}`} />
            ))}
          </div>
          <span className="golden-hit-text">+3%</span>
        </div>
      </div>
    );
  }

  if (outcome?.kind === 'miss') {
    return (
      <div key={outcome.id} className="golden-wrap" role="status" aria-live="polite">
        <div className="golden-result golden-miss">
          <div className="golden-miss-key" aria-hidden="true">
            <span className="golden-miss-top">
              <span className="golden-miss-letter">{outcome.key}</span>
            </span>
            <svg className="golden-miss-crack" viewBox="0 0 122 122">
              <path
                d="M74 6L58 36L69 54L46 84L57 116M58 36L36 48M69 54L92 66"
                fill="none"
                stroke="#2c313b"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="golden-miss-text">Focus lost</span>
        </div>
      </div>
    );
  }

  return null;
}

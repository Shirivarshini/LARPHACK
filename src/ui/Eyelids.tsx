import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { GameActions, GameState } from '../types/game';
import '../styles/eyes.css';

interface EyelidsProps {
  state: Readonly<GameState>;
  actions: GameActions;
}

function lidCoverVh(level: number): number {
  if (level >= 1) return 56;
  return 50 * Math.pow(level, 1.55);
}

function LashEdge({ position }: { position: 'top' | 'bottom' }) {
  const isTop = position === 'top';
  return (
    <svg className="eyes-lashes" viewBox="0 0 1000 76" preserveAspectRatio="none" aria-hidden="true">
      {isTop ? (
        <g fill="#090c16">
          <path d="M0 0 H1000 V34 Q820 56 500 22 Q180 56 0 34 Z" />
        </g>
      ) : (
        <g fill="#090c16">
          <path d="M0 76 H1000 V42 Q820 20 500 54 Q180 20 0 42 Z" />
        </g>
      )}
    </svg>
  );
}

export function Eyelids({ state, actions }: EyelidsProps) {
  const level = Math.max(0, Math.min(1, state.eyelids));
  const prevRef = useRef(level);
  const [opening, setOpening] = useState(false);

  useLayoutEffect(() => {
    const dropped = prevRef.current - level >= 0.08;
    prevRef.current = level;
    if (!dropped) {
      setOpening(false);
      return;
    }
    setOpening(true);
    const id = window.setTimeout(() => setOpening(false), 180);
    return () => window.clearTimeout(id);
  }, [level]);

  if (level <= 0) return null;

  const asleep = level >= 1;
  const coverVh = lidCoverVh(level);
  const lidStyle = { '--eyes-cover': `${coverVh.toFixed(2)}vh` } as CSSProperties;
  const vignetteOpacity = Math.min(1, 0.2 + level * 0.85);
  const pulseSeconds = Math.max(0.42, 1.6 - level * 1.15);
  const showButton = level >= 0.05 && !asleep;

  const overlayClass = [
    'eyes-overlay',
    opening ? 'eyes-opening' : '',
    asleep ? 'eyes-asleep' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={overlayClass}>
      <div className="eyes-vignette" style={{ opacity: vignetteOpacity }} aria-hidden="true" />

      <div className="eyes-lid eyes-lid-top" style={lidStyle} aria-hidden="true">
        <div className="eyes-lid-inner">
          <LashEdge position="top" />
        </div>
      </div>

      <div className="eyes-lid eyes-lid-bottom" style={lidStyle} aria-hidden="true">
        <div className="eyes-lid-inner">
          <LashEdge position="bottom" />
        </div>
      </div>

      {showButton && (
        <button
          type="button"
          className="eyes-awake"
          style={{ '--eyes-pulse': `${pulseSeconds.toFixed(2)}s` } as CSSProperties}
          onClick={() => actions.act('blink')}
        >
          <kbd className="eyes-key">Space</kbd>
          <span>Stay awake</span>
        </button>
      )}

      {asleep && (
        <div className="eyes-sleep" role="status" aria-live="polite">
          <div className="eyes-zs" aria-hidden="true">
            <span className="eyes-z eyes-z-1">Z</span>
            <span className="eyes-z eyes-z-2">Z</span>
            <span className="eyes-z eyes-z-3">Z</span>
          </div>
          <p className="eyes-line">Five more minutes.</p>
        </div>
      )}
    </div>
  );
}

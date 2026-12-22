import { useLayoutEffect, useRef, useState } from 'react';
import '../styles/tension.css';

interface RageMeterProps {
  rage: number;
  raging: boolean;
}

function MurphyRageFace({ furious }: { furious: boolean }) {
  return (
    <svg className="rage-face" viewBox="0 0 36 36" aria-hidden="true">
      <path
        className="rage-head"
        d="M10 13 C7 9 6 5 8 2 C10.5 5 12.5 7 15 8.5 C17 7.8 19 7.8 21 8.5 C23.5 7 25.5 5 28 2 C30 5 29 9 26 13 C28 16 28.5 20.5 27 24.5 C25.2 29.2 21.8 32 18 32 C14.2 32 10.8 29.2 9 24.5 C7.5 20.5 8 16 10 13 Z"
      />
      <g fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        {furious ? (
          <>
            <path d="M11 14.2 16.5 17.5M25 14.2 19.5 17.5" />
            <path d="M12.2 25.4c2.4-2.8 9.2-2.8 11.6 0" />
            <path d="M14.5 24.5v1.6M18 23.8v2M21.5 24.5v1.6" strokeWidth="1.5" />
          </>
        ) : (
          <>
            <path d="M11.5 15.2 16 17.2M24.5 15.2 20 17.2" />
            <path d="M12.5 24c2.8 2.6 8.2 2.6 11-.4" />
          </>
        )}
      </g>
      <circle className="rage-eye" cx="14.2" cy="19.2" r={furious ? 2.1 : 1.7} />
      <circle className="rage-eye" cx="21.8" cy="19.2" r={furious ? 2.1 : 1.7} />
    </svg>
  );
}

function SmallFlames() {
  return (
    <span className="rage-flames" aria-hidden="true">
      <svg className="rage-flame rage-flame-1" viewBox="0 0 16 20">
        <path className="rage-flame-outer" d="M8 1C11 6 14 9 14 13a6 6 0 1 1-12 0c0-3 2-5.5 3.5-7.5C6 8 7.2 8.2 8 1Z" />
        <path className="rage-flame-inner" d="M8 8c1.6 2.4 3 4 3 6a3 3 0 1 1-6 0c0-1.8 1.4-3.6 3-6Z" />
      </svg>
      <svg className="rage-flame rage-flame-2" viewBox="0 0 16 20">
        <path className="rage-flame-outer" d="M8 1C11 6 14 9 14 13a6 6 0 1 1-12 0c0-3 2-5.5 3.5-7.5C6 8 7.2 8.2 8 1Z" />
        <path className="rage-flame-inner" d="M8 8c1.6 2.4 3 4 3 6a3 3 0 1 1-6 0c0-1.8 1.4-3.6 3-6Z" />
      </svg>
      <svg className="rage-flame rage-flame-3" viewBox="0 0 16 20">
        <path className="rage-flame-outer" d="M8 1C11 6 14 9 14 13a6 6 0 1 1-12 0c0-3 2-5.5 3.5-7.5C6 8 7.2 8.2 8 1Z" />
        <path className="rage-flame-inner" d="M8 8c1.6 2.4 3 4 3 6a3 3 0 1 1-6 0c0-1.8 1.4-3.6 3-6Z" />
      </svg>
    </span>
  );
}

export function RageMeter({ rage, raging }: RageMeterProps) {
  const clamped = Math.max(0, Math.min(1, rage));
  const prevRef = useRef(clamped);
  const bumpFlipRef = useRef(false);
  const [bump, setBump] = useState<'none' | 'a' | 'b'>('none');

  useLayoutEffect(() => {
    const rose = clamped > prevRef.current + 0.001;
    prevRef.current = clamped;
    if (!rose) return;
    bumpFlipRef.current = !bumpFlipRef.current;
    setBump(bumpFlipRef.current ? 'a' : 'b');
    const id = window.setTimeout(() => setBump('none'), 280);
    return () => window.clearTimeout(id);
  }, [clamped]);

  if (clamped <= 0 && !raging) return null;

  const fill = raging ? 1 : clamped;
  const full = !raging && fill >= 1;
  const furious = raging || fill >= 0.67;

  const caption = raging
    ? 'RAGE. Double points'
    : full
      ? 'Next one is double'
      : null;

  const classes = [
    'rage-meter',
    furious ? 'rage-high' : '',
    full ? 'rage-full' : '',
    raging ? 'rage-raging' : '',
    bump === 'a' ? 'rage-bump-a' : bump === 'b' ? 'rage-bump-b' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <div className="rage-row">
        <MurphyRageFace furious={furious} />
        <div
          className="rage-track"
          role="meter"
          aria-label="Murphy's rage"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(fill * 100)}
        >
          <span className="rage-bulb" aria-hidden="true" />
          <span className="rage-tube">
            <i className="rage-fill" style={{ width: `${Math.round(fill * 100)}%` }} />
            <span className="rage-ticks" aria-hidden="true" />
          </span>
        </div>
      </div>
      {caption && (
        <p className="rage-caption">
          {raging && <SmallFlames />}
          <span>{caption}</span>
        </p>
      )}
    </div>
  );
}

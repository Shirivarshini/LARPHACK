import type { CSSProperties } from 'react';
import '../styles/tension.css';

interface FinalMinuteProps {
  timeLeft: number;
  playing: boolean;
}

export function FinalMinute({ timeLeft, playing }: FinalMinuteProps) {
  if (!playing || timeLeft > 60) return null;

  const clamped = Math.max(0, Math.min(60, timeLeft));
  const progress = (60 - clamped) / 60;
  const strength = 0.22 + progress * 0.78;
  const fast = clamped <= 15;
  const count = clamped > 0 && clamped <= 10 ? Math.ceil(clamped) : null;

  const vignetteStyle = {
    '--final-strength': strength.toFixed(3),
  } as CSSProperties;

  return (
    <div className={fast ? 'final-overlay final-fast' : 'final-overlay'} aria-hidden="true">
      <div className="final-vignette" style={vignetteStyle} />
      {count !== null && (
        <span key={count} className="final-count">
          {count}
        </span>
      )}
    </div>
  );
}

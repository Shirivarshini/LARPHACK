import type { GameState } from '../types/game';
import '../styles/eyes.css';

function CoffeeCup() {
  return (
    <svg className="boost-cup" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M3.5 7h9.5v5.5a4 4 0 0 1-4 4H7.5a4 4 0 0 1-4-4V7z"
        fill="currentColor"
      />
      <path
        d="M13 8.5h1.8a2.2 2.2 0 0 1 0 4.4H13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M6.2 4.5c0-1 .8-1.4.8-2.2M9.5 4.5c0-1 .8-1.4.8-2.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BoostBadge({ coffee }: { coffee: GameState['coffee'] }) {
  if (coffee.wobbly) {
    return (
      <div className="boost-badge boost-wobbly" role="status">
        <div className="boost-row">
          <CoffeeCup />
          <span className="boost-label">Too much coffee</span>
        </div>
      </div>
    );
  }

  if (coffee.boost <= 0) return null;

  const pct = Math.max(0, Math.min(1, coffee.boost)) * 100;
  const label = coffee.cups >= 3 ? '2x writing' : '1.5x writing';

  return (
    <div className="boost-badge" role="status">
      <div className="boost-row">
        <CoffeeCup />
        <span className="boost-label">{label}</span>
      </div>
      <div
        className="boost-bar"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
      >
        <i className="boost-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

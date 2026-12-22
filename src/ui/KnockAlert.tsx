import type { GameState } from '../types/game';
import '../styles/surprise.css';

function clampPct(value: number): number {
  return Math.max(0, Math.min(1, value)) * 100;
}

function DoorIcon() {
  return (
    <svg className="notice-icon knock-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6" y="3" width="12" height="18" rx="1.8" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="15" cy="12.5" r="1.3" fill="currentColor" />
      <path d="M 3 8 L 3 12 M 21 8 L 21 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function KnockAlert({ state }: { state: Readonly<GameState> }) {
  const showKnock = state.knock !== null && state.openStation !== 'door';
  const showDistracted = state.knock === null && state.distracted > 0;
  const showCharger = state.chargerTaken > 0;

  if (!showKnock && !showDistracted && !showCharger) return null;

  return (
    <>
      {showKnock && state.knock && (
        <div className="notice knock-notice" role="status">
          <DoorIcon />
          <div className="notice-body">
            <p className="notice-app">
              <span>Front door</span> <span>now</span>
            </p>
            <p className="notice-title">Someone is at the door</p>
            <p>Answer it in the bedroom.</p>
            <div className="knock-bar" aria-hidden="true">
              <i className="knock-bar-fill" style={{ width: `${clampPct(state.knock.left)}%` }} />
            </div>
          </div>
        </div>
      )}

      {showDistracted && (
        <div className="knock-pill knock-distracted" role="status">
          <span className="knock-pill-text">Still thinking about that knock</span>
          <div className="knock-bar" aria-hidden="true">
            <i className="knock-bar-fill" style={{ width: `${clampPct(state.distracted)}%` }} />
          </div>
        </div>
      )}

      {showCharger && (
        <div className="knock-pill knock-charger" role="status">
          <span className="knock-pill-text">Charger is out on loan</span>
          <div className="knock-bar" aria-hidden="true">
            <i className="knock-bar-fill" style={{ width: `${clampPct(state.chargerTaken)}%` }} />
          </div>
        </div>
      )}
    </>
  );
}

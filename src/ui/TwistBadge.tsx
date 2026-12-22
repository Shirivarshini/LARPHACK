import type { TwistId } from '../types/game';
import '../styles/surprise.css';

const TWIST_COPY: Record<TwistId, { title: string; subline: string }> = {
  storm: {
    title: 'Thunderstorm',
    subline: 'More power cuts',
  },
  party: {
    title: "Flatmate's party",
    subline: 'Hard to sleep',
  },
};

function TwistIcon({ twist }: { twist: TwistId }) {
  if (twist === 'storm') {
    return (
      <svg className="twist-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M 6.5 15.5 H 17.5 A 3.5 3.5 0 0 0 18 8.6 A 5.2 5.2 0 0 0 7.9 7.2 A 4 4 0 0 0 6.5 15.5 Z"
          fill="currentColor"
          opacity="0.28"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M 12.8 11.5 L 9.8 16.5 H 12.4 L 11.2 21.5 L 15.5 15.3 H 12.8 Z" fill="var(--amber)" />
      </svg>
    );
  }

  return (
    <svg className="twist-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="3.5" width="11" height="17" rx="2.2" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="9.5" cy="8" r="1.4" fill="currentColor" />
      <circle cx="9.5" cy="14.2" r="3" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <path d="M 18 8.8 A 4.8 4.8 0 0 1 18 15.2" fill="none" stroke="var(--amber)" strokeWidth="2" strokeLinecap="round" />
      <path d="M 20.5 6.4 A 8 8 0 0 1 20.5 17.6" fill="none" stroke="var(--amber)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function TwistBadge({ twist }: { twist: TwistId | null }) {
  if (!twist) return null;

  const { title, subline } = TWIST_COPY[twist];

  return (
    <div className={`twist-badge twist-${twist}`} role="note" aria-label={`Tonight: ${title}. ${subline}`}>
      <TwistIcon twist={twist} />
      <div className="twist-copy">
        <span className="twist-title">{title}</span>
        <span className="twist-subline">{subline}</span>
      </div>
    </div>
  );
}

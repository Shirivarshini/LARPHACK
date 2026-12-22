import { useEffect, useRef } from 'react';
import type { Night, Totals, TwistId } from '../types/game';
import { readBest } from './score';
import '../styles/nights.css';

interface Props {
  nights: readonly Night[];
  totals: Totals;
  bestStreak: number;
  highlight?: number | null;
  onClose: () => void;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const TWIST_NAME: Record<TwistId, string> = {
  storm: 'Thunderstorm',
  party: "Flatmate's party",
};

function formatDate(ms: number): string {
  const date = new Date(ms);
  const day = date.getDate();
  const month = MONTHS[date.getMonth()];
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month}, ${hours}:${mins}`;
}

function TwistChip({ twist }: { twist: TwistId }) {
  return (
    <span className="nights-twist">
      {twist === 'storm' ? (
        <svg className="nights-twist-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M6.5 15.5H17.5a3.5 3.5 0 0 0 .5-6.9 5.2 5.2 0 0 0-10.1-1.4 4 4 0 0 0-1.4 8.3Z"
            fill="currentColor"
            opacity="0.28"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M12.8 11.5 9.8 16.5h2.6l-1.2 5 4.3-6.2h-2.7z" fill="var(--amber)" />
        </svg>
      ) : (
        <svg className="nights-twist-icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect
            x="4"
            y="3.5"
            width="11"
            height="17"
            rx="2.2"
            fill="currentColor"
            opacity="0.22"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="9.5" cy="8" r="1.4" fill="currentColor" />
          <circle cx="9.5" cy="14.2" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M18 8.8a4.8 4.8 0 0 1 0 6.4" fill="none" stroke="var(--amber)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
      <span>{TWIST_NAME[twist]}</span>
    </span>
  );
}

export function BestNights({ nights, totals, bestStreak, highlight, onClose }: Props) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();

    const onCaptureKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'Enter' && !sheetRef.current?.contains(e.target as Node)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const onBubbleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.stopPropagation();
      }
    };

    window.addEventListener('keydown', onCaptureKey, true);
    document.addEventListener('keydown', onBubbleKey);
    return () => {
      window.removeEventListener('keydown', onCaptureKey, true);
      document.removeEventListener('keydown', onBubbleKey);
    };
  }, [onClose]);

  const rows = nights.slice(0, 10);
  const legacyBest = readBest();
  const topScore = rows[0]?.score ?? 0;
  const showLegacy = legacyBest > topScore;

  const tallies: readonly [string, number][] = [
    ['Nights played', totals.played],
    ['Nights survived', totals.survived],
    ['Best streak', bestStreak],
    ['Disasters dodged', totals.dodged],
    ['People slapped', totals.slapped],
    ['Dishes cooked', totals.cooked],
  ];

  return (
    <div
      className="screen nights-screen"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={sheetRef}
        className="sheet nights-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nights-title"
      >
        <div className="nights-head">
          <div>
            <p className="stamp nights-kicker">Top 10</p>
            <h2 id="nights-title" className="nights-title">
              Best nights
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="quiet nights-close"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        {(rows.length > 0 || showLegacy) && (
          <ol className="nights-list">
            {showLegacy && (
              <li className="nights-row nights-row-legacy">
                <span className="nights-rank nights-rank-legacy" aria-hidden="true">
                  &mdash;
                </span>
                <span className="nights-score">{legacyBest}</span>
                <span className="nights-legacy-label">Before the list</span>
              </li>
            )}
            {rows.map((night, index) => {
              const place = index + 1;
              const isTonight = highlight != null && night.date === highlight;
              const rowClass = [
                'nights-row',
                place === 1 ? 'nights-row-first' : '',
                isTonight ? 'nights-row-tonight' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <li key={`${night.date}-${index}`} className={rowClass}>
                  <span className="nights-rank" aria-label={`Place ${place}`}>
                    {place}
                  </span>
                  <span className="nights-score">{night.score}</span>
                  <span
                    className={`nights-grade nights-grade-${night.grade.toLowerCase()}`}
                    aria-label={`Grade ${night.grade}`}
                  >
                    {night.grade}
                  </span>
                  <span className="nights-meta">
                    <span className="nights-date">{formatDate(night.date)}</span>
                    {isTonight && <span className="nights-tonight-tag">Tonight</span>}
                  </span>
                  {night.twist ? <TwistChip twist={night.twist} /> : <span />}
                </li>
              );
            })}
          </ol>
        )}

        {rows.length === 0 && (
          <p className="nights-empty">No nights yet. Go and miss a deadline.</p>
        )}

        <section aria-labelledby="nights-totals-heading">
          <h3 id="nights-totals-heading" className="nights-totals-head">
            All nights
          </h3>
          <div className="nights-tally-grid">
            {tallies.map(([label, value]) => (
              <div key={label} className="nights-tally">
                <span className="nights-tally-value">{value}</span>
                <span className="nights-tally-label">{label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import '../../styles/closeup-breaker.css';

interface SwitchSpec {
  id: string;
  label: string;
  target?: boolean;
}

const SWITCHES: readonly SwitchSpec[] = [
  { id: 'fan', label: 'Fan' },
  { id: 'lights', label: 'Lights' },
  { id: 'room-power', label: 'Room power', target: true },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'geyser', label: 'Geyser' },
  { id: 'mystery', label: 'Mystery' },
];

function WarningTriangle() {
  return (
    <svg
      className="breaker-warning-svg"
      viewBox="0 0 64 58"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M32 4 L60 52 Q62 55 58 55 L6 55 Q2 55 4 52 Z"
        fill="var(--amber)"
        stroke="var(--ink)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M35 17 L24 34 L32 34 L29 48 L41 30 L33 30 Z"
        fill="var(--ink)"
      />
    </svg>
  );
}

function Screw({ position }: { position: string }) {
  return (
    <svg
      className={`breaker-screw breaker-screw-${position}`}
      viewBox="0 0 20 20"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10" cy="10" r="8.5" fill="#7d8694" stroke="#262c36" strokeWidth="1.5" />
      <line x1="4.5" y1="13" x2="15.5" y2="7" stroke="#262c36" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Breaker({ state, actions }: CloseUpProps) {
  const tripped = state.disaster === 'power_cut';
  const [wiggle, setWiggle] = useState<{ id: string; tick: number } | null>(null);

  useEffect(() => {
    if (!wiggle) return;
    const timer = window.setTimeout(() => setWiggle(null), 320);
    return () => window.clearTimeout(timer);
  }, [wiggle]);

  const handlePress = (sw: SwitchSpec) => {
    if (tripped && sw.target) {
      actions.act('flip_breaker');
      return;
    }
    setWiggle((prev) => ({ id: sw.id, tick: (prev?.tick ?? 0) + 1 }));
  };

  return (
    <CloseUp title="Breaker box" backdrop="wall" onClose={actions.close}>
      <div className={`breaker-scene${tripped ? ' breaker-scene-dim' : ''}`}>
        <div className="breaker-stage-wrap">
          <div className="breaker-assembly">
            <div className="breaker-door" aria-hidden="true">
              <div className="breaker-door-inner">
                <span className="breaker-door-latch" />
                <div className="breaker-door-chart">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
              <span className="breaker-hinge breaker-hinge-top" />
              <span className="breaker-hinge breaker-hinge-bottom" />
            </div>

            <div className="breaker-box">
              <Screw position="tl" />
              <Screw position="tr" />
              <Screw position="bl" />
              <Screw position="br" />

              <div className="breaker-header">
                <div className="breaker-badge">
                  <WarningTriangle />
                  <div className="breaker-plate-text">
                    <span className="breaker-plate-title">MAIN PANEL</span>
                    <span className="breaker-plate-sub">230V AC</span>
                  </div>
                </div>
                <span className="breaker-serial">BOX 04</span>
              </div>

              <div className="breaker-bay">
                <div className="breaker-grid" role="group" aria-label="Circuit switches">
                  {SWITCHES.map((sw) => {
                    const isDown = tripped && Boolean(sw.target);
                    const isWiggling = wiggle?.id === sw.id;
                    const wiggleClass = isWiggling
                      ? wiggle.tick % 2 === 0
                        ? 'breaker-switch-wiggle-a'
                        : 'breaker-switch-wiggle-b'
                      : '';
                    const label = isDown
                      ? `${sw.label}, tripped off. Flip back up`
                      : `${sw.label}, on`;

                    return (
                      <div
                        key={sw.id}
                        className={`breaker-slot${isDown ? ' breaker-slot-tripped' : ''}`}
                      >
                        <span
                          className={`breaker-lamp${isDown ? ' breaker-lamp-red' : ' breaker-lamp-green'}`}
                          aria-hidden="true"
                        />
                        <button
                          type="button"
                          className={[
                            'breaker-switch',
                            isDown ? 'breaker-switch-down' : 'breaker-switch-up',
                            wiggleClass,
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          aria-label={label}
                          aria-pressed={!isDown}
                          onClick={() => handlePress(sw)}
                        >
                          <span className="breaker-mark breaker-mark-on" aria-hidden="true">
                            I
                          </span>
                          <span className="breaker-toggle" aria-hidden="true">
                            <span className="breaker-toggle-grip" />
                          </span>
                          <span className="breaker-mark breaker-mark-off" aria-hidden="true">
                            O
                          </span>
                        </button>
                        <span className={`breaker-label breaker-label-${sw.id}`}>
                          {sw.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        <p
          className={`breaker-caption${tripped ? ' breaker-caption-alert' : ''}`}
          role="status"
        >
          {tripped ? 'Room power tripped. Flip it back up.' : 'All switches are on.'}
        </p>
      </div>
    </CloseUp>
  );
}

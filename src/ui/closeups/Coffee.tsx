import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import '../../styles/closeup-coffee.css';

const MAX_CUPS = 3;

function getStatusLine(step: 'empty' | 'brewing' | 'ready', cups: number, powerOn: boolean): string {
  if (step === 'empty' && cups >= MAX_CUPS) return 'No more coffee tonight.';
  if (step === 'ready') {
    return cups === 2 ? 'Third cup. You will regret this.' : 'Drink it.';
  }
  if (!powerOn) return 'No power, no coffee.';
  if (step === 'brewing') return 'Brewing.';
  if (cups === 0) return 'Make a cup. Just one.';
  if (cups === 1) return 'Another?';
  return 'This is a bad idea.';
}

function TonightCard({ cups, ominous }: { cups: number; ominous: boolean }) {
  return (
    <aside className={`coffee-card ${ominous ? 'coffee-card-ominous' : ''}`} aria-label={`Coffee tonight: ${cups} of ${MAX_CUPS} cups`}>
      <span className="coffee-tape" aria-hidden="true" />
      <p className="coffee-card-title">Tonight</p>
      <ul className="coffee-card-cups">
        {[0, 1, 2].map((index) => {
          const filled = index < cups;
          const warning = index === 2 && cups === 2;
          return (
            <li
              key={index}
              className={`coffee-card-cup ${filled ? 'coffee-card-cup-filled' : ''} ${warning ? 'coffee-card-cup-warn' : ''}`}
            >
              <svg className="coffee-card-cup-svg" viewBox="0 0 36 32" aria-hidden="true">
                <path
                  d="M 24 10 C 31 10, 31 20, 24 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M 6 8 L 24 8 L 22 24 C 21.5 26.5, 19.5 28, 15 28 C 10.5 28, 8.5 26.5, 8 24 Z"
                  className="coffee-card-cup-body"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                {filled && (
                  <path
                    d="M 8 11 L 22 11 L 20.5 23.5 C 20 25, 18.5 26, 15 26 C 11.5 26, 10 25, 9.5 23.5 Z"
                    className="coffee-card-cup-fill"
                  />
                )}
              </svg>
            </li>
          );
        })}
      </ul>
      <p className="coffee-card-count">{cups} / {MAX_CUPS}</p>
    </aside>
  );
}

function PressureGauge({
  angle,
  lit,
  ominous,
  tremble,
}: {
  angle: number;
  lit: boolean;
  ominous: boolean;
  tremble: boolean;
}) {
  return (
    <div
      className={`coffee-gauge ${lit ? 'coffee-gauge-lit' : ''} ${ominous ? 'coffee-gauge-ominous' : ''}`}
      aria-hidden="true"
    >
      <svg className="coffee-gauge-svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="coffee-bezel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e4eaf3" />
            <stop offset="45%" stopColor="#93a0b5" />
            <stop offset="100%" stopColor="#465063" />
          </linearGradient>
        </defs>

        <circle cx="60" cy="60" r="56" fill="url(#coffee-bezel)" stroke="#14161a" strokeWidth="4" />
        <circle cx="60" cy="60" r="46" className="coffee-gauge-face" stroke="#14161a" strokeWidth="3" />

        <path
          d="M 27 82 A 40 40 0 1 1 93 82"
          fill="none"
          stroke="rgb(20 22 26 / 0.24)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 80 26 A 40 40 0 0 1 93 82"
          fill="none"
          stroke="#b3261e"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {[-125, -90, -55, -20, 15, 50, 85, 120].map((deg) => (
          <line
            key={deg}
            x1="60"
            y1="20"
            x2="60"
            y2="28"
            stroke="#14161a"
            strokeWidth={deg >= 50 ? '3' : '2.2'}
            strokeLinecap="round"
            transform={`rotate(${deg} 60 60)`}
          />
        ))}

        <text x="60" y="96" textAnchor="middle" className="coffee-gauge-label">
          BAR
        </text>

        <g transform={`rotate(${angle} 60 60)`} className="coffee-gauge-needle-arm">
          <g className={tremble ? 'coffee-needle-tremble' : ''}>
            <path d="M 57 66 L 60 22 L 63 66 Z" fill="#b3261e" stroke="#14161a" strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        </g>

        <circle cx="60" cy="60" r="7" fill="#2c3342" stroke="#14161a" strokeWidth="2.5" />
        <circle cx="58.5" cy="58.5" r="2" fill="#e2e8f2" />
      </svg>
    </div>
  );
}

function BrewButton({
  canBrew,
  brewing,
  ominous,
  onBrew,
}: {
  canBrew: boolean;
  brewing: boolean;
  ominous: boolean;
  onBrew: () => void;
}) {
  return (
    <button
      type="button"
      className={[
        'coffee-brew-btn',
        canBrew ? 'coffee-brew-active' : '',
        brewing ? 'coffee-brew-busy' : '',
        ominous && (canBrew || brewing) ? 'coffee-brew-ominous' : '',
      ].filter(Boolean).join(' ')}
      onClick={onBrew}
      disabled={!canBrew}
      aria-label={canBrew ? 'Brew coffee' : brewing ? 'Brewing coffee' : 'Brew button off'}
    >
      <span className="coffee-brew-bezel" aria-hidden="true">
        <span className="coffee-brew-cap">
          <svg className="coffee-brew-icon" viewBox="0 0 36 36">
            <path d="M 18 7 L 18 17" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
            <path
              d="M 11.5 11.5 A 10 10 0 1 0 24.5 11.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="coffee-brew-text">{brewing ? 'Brewing' : 'Brew'}</span>
        </span>
      </span>
    </button>
  );
}

function CoffeeMug({
  fillLevel,
  steaming,
  canDrink,
  ominous,
  onDrink,
}: {
  fillLevel: number;
  steaming: boolean;
  canDrink: boolean;
  ominous: boolean;
  onDrink: () => void;
}) {
  const clamped = Math.max(0, Math.min(1, fillLevel));
  const liquidTopY = 58 - clamped * 16;

  return (
    <button
      type="button"
      className={[
        'coffee-mug-btn',
        canDrink ? 'coffee-mug-active' : '',
        ominous && canDrink ? 'coffee-mug-ominous' : '',
      ].filter(Boolean).join(' ')}
      onClick={onDrink}
      disabled={!canDrink}
      aria-label={canDrink ? 'Drink coffee from the One more mug' : 'Cream mug labeled One more'}
    >
      {steaming && (
        <span className="coffee-steam" aria-hidden="true">
          <span className="coffee-steam-wisp coffee-steam-wisp-1" />
          <span className="coffee-steam-wisp coffee-steam-wisp-2" />
          <span className="coffee-steam-wisp coffee-steam-wisp-3" />
        </span>
      )}

      <svg className="coffee-mug-svg" viewBox="0 0 176 132" aria-hidden="true">
        <defs>
          <clipPath id="coffee-mug-opening">
            <ellipse cx="78" cy="40" rx="41" ry="11" />
          </clipPath>
          <linearGradient id="coffee-mug-body" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ded6c4" />
            <stop offset="28%" stopColor="#f8f4ea" />
            <stop offset="72%" stopColor="#efe8d6" />
            <stop offset="100%" stopColor="#cbc1ac" />
          </linearGradient>
        </defs>

        <ellipse cx="78" cy="118" rx="50" ry="9" fill="rgb(8 10 16 / 0.45)" />

        <path
          d="M 122 52 C 154 52, 154 98, 120 98"
          fill="none"
          stroke="#14161a"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          d="M 122 52 C 154 52, 154 98, 120 98"
          fill="none"
          stroke="#e8e1cf"
          strokeWidth="10"
          strokeLinecap="round"
        />

        <path
          d="M 32 40 L 36 106 C 36 118, 120 118, 120 106 L 124 40 Z"
          fill="url(#coffee-mug-body)"
          stroke="#14161a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        <path
          d="M 46 54 L 48 104"
          stroke="rgb(255 255 255 / 0.52)"
          strokeWidth="6"
          strokeLinecap="round"
        />

        <ellipse cx="78" cy="40" rx="46" ry="14" fill="#f3efe4" stroke="#14161a" strokeWidth="3.5" />
        <ellipse cx="78" cy="40" rx="41" ry="11" fill="#3a332d" />

        {clamped > 0 && (
          <g clipPath="url(#coffee-mug-opening)">
            <ellipse cx="78" cy={liquidTopY} rx="44" ry="15" fill="#2c170f" />
            <ellipse cx="78" cy={liquidTopY - 1} rx="39" ry="10" fill="#6b3a1f" />
            <ellipse cx="72" cy={liquidTopY - 2} rx="22" ry="4.5" fill="#a86a38" opacity="0.72" />
          </g>
        )}

        <text x="78" y="79" textAnchor="middle" className="coffee-mug-word">
          One
        </text>
        <text x="78" y="97" textAnchor="middle" className="coffee-mug-word">
          more
        </text>
      </svg>

      {canDrink && <span className="coffee-action-tag">Drink</span>}
    </button>
  );
}

function HeartNote() {
  return (
    <div className="coffee-note" role="note" aria-label="Note taped to machine: No more. Love, your heart.">
      <span className="coffee-note-tape coffee-note-tape-left" aria-hidden="true" />
      <span className="coffee-note-tape coffee-note-tape-right" aria-hidden="true" />
      <p className="coffee-note-line">No more.</p>
      <p className="coffee-note-sign">Love, your heart.</p>
    </div>
  );
}

export function Coffee({ state, actions }: CloseUpProps) {
  const { step, cups } = state.coffee;
  const progress = Math.max(0, Math.min(1, state.coffee.progress));
  const { powerOn } = state;

  const isFinished = step === 'empty' && cups >= MAX_CUPS;
  const isNoPower = !isFinished && step !== 'ready' && !powerOn;
  const isBrewing = step === 'brewing' && powerOn;
  const isReady = step === 'ready';
  const canBrew = step === 'empty' && cups < MAX_CUPS && powerOn;
  const canDrink = isReady;
  const ominous = cups === 2;
  const machineLit = !isFinished && !isNoPower && powerOn;

  const fillLevel = isReady ? 1 : step === 'brewing' ? progress : 0;

  let needleAngle = -125;
  if (isBrewing) {
    needleAngle = -115 + progress * 225;
  } else if (isReady) {
    needleAngle = ominous ? 102 : 70;
  } else if (canBrew) {
    needleAngle = ominous ? -10 : -85;
  }

  const trembleNeedle = ominous && !isNoPower && !isFinished;
  const statusLine = getStatusLine(step, cups, powerOn);

  const sceneClass = [
    'coffee-scene',
    `coffee-step-${step}`,
    isNoPower ? 'coffee-no-power' : '',
    isFinished ? 'coffee-finished' : '',
    ominous ? 'coffee-ominous' : '',
  ].filter(Boolean).join(' ');

  return (
    <CloseUp title="Coffee machine" backdrop="kitchen" onClose={actions.close}>
      <div className={sceneClass}>
        <div className="coffee-workspace">
          <div className="coffee-wall">
            <TonightCard cups={cups} ominous={ominous && !isNoPower} />
          </div>

          <div className="coffee-counter" aria-hidden="true" />

          <div className={`coffee-machine ${isBrewing ? 'coffee-machine-hum' : ''}`}>
            <div className="coffee-top-rail" aria-hidden="true">
              <span className="coffee-rail-bar" />
            </div>

            <div className="coffee-body">
              <div className="coffee-panel">
                <div className="coffee-panel-left">
                  <PressureGauge
                    angle={needleAngle}
                    lit={machineLit || isReady}
                    ominous={ominous && !isNoPower}
                    tremble={trembleNeedle}
                  />
                  <span
                    className={`coffee-power-led ${machineLit ? 'coffee-power-led-on' : ''} ${ominous && machineLit ? 'coffee-power-led-ominous' : ''}`}
                    aria-hidden="true"
                  />
                </div>

                <div className="coffee-panel-right">
                  <BrewButton
                    canBrew={canBrew}
                    brewing={isBrewing}
                    ominous={ominous}
                    onBrew={() => {
                      if (canBrew) actions.act('brew_coffee');
                    }}
                  />
                </div>
              </div>

              <div className="coffee-bay">
                <div className="coffee-grouphead" aria-hidden="true">
                  <svg className="coffee-spout-svg" viewBox="0 0 180 54">
                    <defs>
                      <linearGradient id="coffee-chrome" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#657084" />
                        <stop offset="30%" stopColor="#e2e8f2" />
                        <stop offset="62%" stopColor="#94a0b5" />
                        <stop offset="100%" stopColor="#465063" />
                      </linearGradient>
                    </defs>
                    <rect x="38" y="0" width="104" height="16" rx="4" fill="url(#coffee-chrome)" stroke="#14161a" strokeWidth="3" />
                    <path d="M 52 16 L 128 16 L 120 32 L 60 32 Z" fill="url(#coffee-chrome)" stroke="#14161a" strokeWidth="3" strokeLinejoin="round" />
                    <path d="M 80 32 L 76 46 L 84 46 L 87 32 Z" fill="#465063" stroke="#14161a" strokeWidth="2.5" strokeLinejoin="round" />
                    <path d="M 100 32 L 104 46 L 96 46 L 93 32 Z" fill="#465063" stroke="#14161a" strokeWidth="2.5" strokeLinejoin="round" />
                    <rect x="122" y="19" width="48" height="10" rx="5" fill="#1f2430" stroke="#14161a" strokeWidth="2.5" />
                  </svg>

                  {isBrewing && (
                    <span className="coffee-streams" aria-hidden="true">
                      <span className="coffee-stream" />
                      <span className="coffee-stream" />
                    </span>
                  )}
                </div>

                <div className="coffee-mug-slot">
                  <CoffeeMug
                    fillLevel={fillLevel}
                    steaming={isBrewing || isReady}
                    canDrink={canDrink}
                    ominous={ominous}
                    onDrink={() => {
                      if (canDrink) actions.act('drink_coffee');
                    }}
                  />
                </div>
              </div>

              <div className="coffee-tray" aria-hidden="true">
                <span className="coffee-tray-grate" />
              </div>

              {isFinished && <HeartNote />}
            </div>

            <div className="coffee-feet" aria-hidden="true">
              <span className="coffee-foot" />
              <span className="coffee-foot" />
            </div>
          </div>
        </div>

        <p className="coffee-status" aria-live="polite">
          {statusLine}
        </p>
      </div>
    </CloseUp>
  );
}

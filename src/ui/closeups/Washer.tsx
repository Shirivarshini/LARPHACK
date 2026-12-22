import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import '../../styles/closeup-washer.css';

type WasherPhase =
  | 'empty'
  | 'loaded'
  | 'soaped'
  | 'running'
  | 'no-power'
  | 'done'
  | 'finished';

type StepStatus = 'idle' | 'current' | 'done';

const CARE_STEPS = ['Load', 'Soap', 'Start', 'Collect'] as const;

const STATUS_LINES: Record<WasherPhase, string> = {
  empty: 'Put the clothes in.',
  loaded: 'Add the soap.',
  soaped: 'Start the wash.',
  running: 'Washing. Go and do something else.',
  'no-power': 'No power. The wash is paused.',
  done: 'Clean clothes. Take them out.',
  finished: 'Laundry is done.',
};

function getPhase(state: CloseUpProps['state']): WasherPhase {
  const laundryDone = state.tasks.some((task) => task.id === 'laundry' && task.done);
  const { step } = state.washing;

  if (step === 'empty') {
    return laundryDone ? 'finished' : 'empty';
  }
  if (step === 'running') {
    return state.powerOn ? 'running' : 'no-power';
  }
  return step;
}

function getStepStatus(index: number, phase: WasherPhase): StepStatus {
  if (phase === 'finished') return 'done';

  const currentMap: Record<Exclude<WasherPhase, 'finished'>, number> = {
    empty: 0,
    loaded: 1,
    soaped: 2,
    running: 2,
    'no-power': 2,
    done: 3,
  };
  const current = currentMap[phase];
  if (index < current) return 'done';
  if (index === current) return 'current';
  return 'idle';
}

function getDisplayText(phase: WasherPhase, pct: number): string {
  switch (phase) {
    case 'empty':
      return 'OPEN';
    case 'loaded':
      return 'SOAP';
    case 'soaped':
      return 'RDY';
    case 'running':
      return `${pct}%`;
    case 'done':
      return 'Done';
    case 'no-power':
    case 'finished':
      return '';
  }
}

function CareLabelCard({ phase }: { phase: WasherPhase }) {
  return (
    <aside className="washer-card" aria-label="Laundry care steps">
      <span className="washer-card-stitch" aria-hidden="true" />
      <div className="washer-card-head">
        <p className="washer-card-title">Care label</p>
        <svg className="washer-card-symbol" viewBox="0 0 28 20" aria-hidden="true">
          <path d="M3 5 L6 17 L22 17 L25 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M5 9 Q9 6 14 9 T23 9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
      <ol className="washer-card-list">
        {CARE_STEPS.map((step, index) => {
          const status = getStepStatus(index, phase);
          return (
            <li key={step} className={`washer-step washer-step-${status}`}>
              <span className="washer-step-box" aria-hidden="true">
                {status === 'done' && (
                  <svg className="washer-step-tick" viewBox="0 0 16 16">
                    <path d="M3 8.5L6.5 12L13.5 4.5" />
                  </svg>
                )}
              </span>
              <span className="washer-step-text">{step}</span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

function LaundryBasketButton({
  phase,
  onClick,
}: {
  phase: WasherPhase;
  onClick: () => void;
}) {
  const active = phase === 'empty';
  const heaped = phase === 'empty';
  const folded = phase === 'finished';

  const label = active
    ? 'Laundry basket with dirty clothes — put clothes in the washer'
    : folded
      ? 'Laundry basket with neat folded clothes'
      : 'Empty laundry basket';

  return (
    <button
      type="button"
      className={`washer-obj-btn washer-basket-btn ${active ? 'washer-active' : ''}`}
      onClick={onClick}
      disabled={!active}
      aria-label={label}
    >
      <svg className="washer-basket-svg" viewBox="0 0 176 176" aria-hidden="true">
        <defs>
          <linearGradient id="washer-basket-teal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1c686e" />
            <stop offset="28%" stopColor="#359aa0" />
            <stop offset="70%" stopColor="#267d83" />
            <stop offset="100%" stopColor="#165056" />
          </linearGradient>
          <linearGradient id="washer-basket-rim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4bb4ba" />
            <stop offset="100%" stopColor="#1f6f75" />
          </linearGradient>
        </defs>

        {/* Basket interior back */}
        <ellipse cx="88" cy="70" rx="68" ry="15" fill="#10363b" stroke="#14161a" strokeWidth="3.2" />

        {/* Heaped dirty orange & cream clothes */}
        {heaped && (
          <g>
            <path
              d="M 28 69 C 24 46, 50 32, 74 40 C 86 24, 118 24, 128 42 C 146 38, 154 54, 148 69 Z"
              fill="#e47c34"
              stroke="#14161a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M 46 69 C 44 48, 66 38, 86 48 C 102 36, 130 44, 134 69 Z"
              fill="#f3efe4"
              stroke="#14161a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M 62 69 C 68 54, 92 50, 112 58 C 122 62, 126 66, 128 69 Z"
              fill="#f09a43"
              stroke="#14161a"
              strokeWidth="2.8"
            />
            <path
              d="M 38 66 C 46 56, 62 56, 72 64"
              fill="none"
              stroke="#14161a"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M 90 50 C 100 44, 112 46, 118 54"
              fill="none"
              stroke="#d4c9b2"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Neat folded pile when laundry is finished */}
        {folded && (
          <g>
            <rect x="42" y="53" width="92" height="17" rx="7" fill="#e47c34" stroke="#14161a" strokeWidth="3" />
            <rect x="46" y="38" width="84" height="17" rx="7" fill="#f3efe4" stroke="#14161a" strokeWidth="3" />
            <rect x="52" y="24" width="72" height="16" rx="7" fill="#f29d48" stroke="#14161a" strokeWidth="3" />
            <path d="M 60 32 L 116 32" stroke="#ffd28a" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 56 46 L 120 46" stroke="#dcd3be" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {/* Basket body */}
        <path
          d="M 22 72 L 36 154 C 38 163, 138 163, 140 154 L 154 72 Z"
          fill="url(#washer-basket-teal)"
          stroke="#14161a"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Woven vent cutouts */}
        <g fill="#0e3136" stroke="#14161a" strokeWidth="2">
          <rect x="40" y="92" width="24" height="10" rx="5" />
          <rect x="76" y="92" width="24" height="10" rx="5" />
          <rect x="112" y="92" width="24" height="10" rx="5" />
          <rect x="45" y="114" width="22" height="10" rx="5" />
          <rect x="77" y="114" width="22" height="10" rx="5" />
          <rect x="109" y="114" width="22" height="10" rx="5" />
          <rect x="50" y="136" width="20" height="9" rx="4.5" />
          <rect x="78" y="136" width="20" height="9" rx="4.5" />
          <rect x="106" y="136" width="20" height="9" rx="4.5" />
        </g>

        {/* Thick top rim & side handles */}
        <rect x="16" y="64" width="144" height="15" rx="7.5" fill="url(#washer-basket-rim)" stroke="#14161a" strokeWidth="3.2" />
        <rect x="26" y="68" width="18" height="6" rx="3" fill="#10363b" />
        <rect x="132" y="68" width="18" height="6" rx="3" fill="#10363b" />
      </svg>
      {active && <span className="washer-action-tag">Put in</span>}
    </button>
  );
}

function DetergentButton({
  active,
  onClick,
}: {
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`washer-obj-btn washer-soap-btn ${active ? 'washer-active' : ''}`}
      onClick={onClick}
      disabled={!active}
      aria-label={active ? 'Add Soap (probably) detergent to the washer' : 'Detergent bottle labelled Soap (probably)'}
    >
      <span className="washer-soap-wrap" aria-hidden="true">
        <svg className="washer-soap-svg" viewBox="0 0 148 164">
          <defs>
            <linearGradient id="washer-soap-jug" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d7752a" />
              <stop offset="30%" stopColor="#f39d45" />
              <stop offset="76%" stopColor="#de802f" />
              <stop offset="100%" stopColor="#ad591c" />
            </linearGradient>
          </defs>
          {/* Cap */}
          <rect x="44" y="8" width="34" height="18" rx="5" fill="#23314c" stroke="#14161a" strokeWidth="3" />
          <line x1="53" y1="12" x2="53" y2="22" stroke="#455b82" strokeWidth="2" strokeLinecap="round" />
          <line x1="61" y1="12" x2="61" y2="22" stroke="#455b82" strokeWidth="2" strokeLinecap="round" />
          <line x1="69" y1="12" x2="69" y2="22" stroke="#455b82" strokeWidth="2" strokeLinecap="round" />
          {/* Neck */}
          <rect x="49" y="25" width="24" height="12" fill="#f3efe4" stroke="#14161a" strokeWidth="3" />
          {/* Bottle body with integrated side handle */}
          <path
            d="M 40 36 L 112 36 C 128 36, 136 48, 136 66 L 136 138 C 136 150, 126 156, 114 156 L 24 156 C 14 156, 10 148, 10 138 L 10 62 C 10 46, 24 36, 40 36 Z"
            fill="url(#washer-soap-jug)"
            stroke="#14161a"
            strokeWidth="3.2"
          />
          {/* Cutout inside handle */}
          <rect x="111" y="54" width="13" height="48" rx="6.5" fill="#182032" stroke="#14161a" strokeWidth="3" />
          {/* Highlight */}
          <path d="M 22 58 L 22 140" stroke="rgb(255 255 255 / 0.28)" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <span className="washer-soap-label">
          <span className="washer-soap-stripe" />
          <span className="washer-soap-title">Soap</span>
          <span className="washer-soap-sub">(probably)</span>
        </span>
      </span>
      {active && <span className="washer-action-tag">Add soap</span>}
    </button>
  );
}

function WashingMachine({
  phase,
  progress,
  onStartClick,
  onDoorClick,
}: {
  phase: WasherPhase;
  progress: number;
  onStartClick: () => void;
  onDoorClick: () => void;
}) {
  const pct = Math.round(progress * 100);
  const startActive = phase === 'soaped';
  const doorActive = phase === 'done';
  const doorOpen = phase === 'empty';
  const hasClothes =
    phase === 'loaded' ||
    phase === 'soaped' ||
    phase === 'running' ||
    phase === 'no-power' ||
    phase === 'done';
  const hasSoap = phase === 'soaped' || phase === 'running' || phase === 'no-power';
  const hasWater = phase === 'running' || phase === 'no-power';
  const isTumbling = phase === 'running';
  const showProgress = phase === 'running' || phase === 'no-power';
  const displayDark = phase === 'no-power' || phase === 'finished';
  const displayText = getDisplayText(phase, pct);

  const ringRadius = 112;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progress);

  return (
    <div className={`washer-machine washer-machine-${phase}`}>
      {/* Top control panel */}
      <div className="washer-panel">
        <div className={`washer-drawer ${hasSoap ? 'washer-drawer-soaped' : ''}`} aria-hidden="true">
          <span className="washer-drawer-recess" />
          <span className="washer-drawer-dot" />
        </div>

        <div className={`washer-display ${displayDark ? 'washer-display-dark' : ''}`}>
          <span className={`washer-led ${displayDark ? 'washer-led-off' : ''}`} aria-hidden="true" />
          <span className="washer-display-text">
            {displayText}
          </span>
        </div>

        <div className="washer-start-bay">
          <button
            type="button"
            className={`washer-obj-btn washer-start-btn ${startActive ? 'washer-active' : ''} ${phase === 'running' ? 'washer-start-running' : ''}`}
            onClick={onStartClick}
            disabled={!startActive}
            aria-label={startActive ? 'Start the wash' : 'Start button'}
          >
            <span className="washer-start-cap" aria-hidden="true">
              <svg className="washer-start-icon" viewBox="0 0 24 24">
                <polygon points="8,5 20,12 8,19" />
              </svg>
            </span>
            {startActive && <span className="washer-action-tag">Start</span>}
          </button>
        </div>
      </div>

      {/* Main body + big round glass door */}
      <div className="washer-body">
        <div className="washer-door-wrap">
          {showProgress && (
            <div
              className="washer-progress-overlay"
              role="progressbar"
              aria-label={phase === 'no-power' ? 'Wash progress (paused)' : 'Wash progress'}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              <svg className="washer-progress-ring" viewBox="0 0 248 248" aria-hidden="true">
                <circle cx="124" cy="124" r={ringRadius} className="washer-ring-track" />
                <circle
                  cx="124"
                  cy="124"
                  r={ringRadius}
                  className={`washer-ring-fill ${phase === 'no-power' ? 'washer-ring-paused' : ''}`}
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
            </div>
          )}

          <button
            type="button"
            className={`washer-obj-btn washer-door-btn ${doorActive ? 'washer-active' : ''}`}
            onClick={onDoorClick}
            disabled={!doorActive}
            aria-label={
              doorActive
                ? 'Take clean clothes out of the washing machine'
                : doorOpen
                  ? 'Open washing machine door'
                  : 'Washing machine glass door'
            }
          >
            <svg className="washer-door-svg" viewBox="0 0 248 248" aria-hidden="true">
              <defs>
                <clipPath id="washer-drum-clip">
                  <circle cx="124" cy="124" r="76" />
                </clipPath>
                <radialGradient id="washer-drum-bg" cx="45%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#354058" />
                  <stop offset="68%" stopColor="#1e2536" />
                  <stop offset="100%" stopColor="#121724" />
                </radialGradient>
                <linearGradient id="washer-bezel-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#eef0f4" />
                  <stop offset="48%" stopColor="#b8c0cf" />
                  <stop offset="100%" stopColor="#6c768a" />
                </linearGradient>
                <linearGradient id="washer-water-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgb(98 194 224 / 0.72)" />
                  <stop offset="100%" stopColor="rgb(32 108 148 / 0.88)" />
                </linearGradient>
              </defs>

              {/* Outer door housing ring */}
              <circle cx="124" cy="124" r="102" fill="url(#washer-bezel-grad)" stroke="#14161a" strokeWidth="4" />
              <circle cx="124" cy="124" r="84" fill="#2b3345" stroke="#14161a" strokeWidth="3.2" />

              {/* Drum interior */}
              <circle cx="124" cy="124" r="76" fill="url(#washer-drum-bg)" />

              {/* Perforated drum back detail */}
              <g fill="rgb(243 239 228 / 0.12)" clipPath="url(#washer-drum-clip)">
                <circle cx="96" cy="96" r="4" />
                <circle cx="124" cy="90" r="4" />
                <circle cx="152" cy="96" r="4" />
                <circle cx="90" cy="124" r="4" />
                <circle cx="124" cy="124" r="12" fill="rgb(243 239 228 / 0.08)" />
                <circle cx="158" cy="124" r="4" />
                <circle cx="96" cy="152" r="4" />
                <circle cx="124" cy="158" r="4" />
                <circle cx="152" cy="152" r="4" />
              </g>

              {/* Clothes + water + foam inside drum */}
              <g clipPath="url(#washer-drum-clip)">
                {hasClothes && (
                  <g className={isTumbling ? 'washer-tumble' : ''}>
                    <path
                      d="M 52 146 C 58 118, 92 110, 118 124 C 138 112, 174 118, 194 146 L 194 204 L 52 204 Z"
                      fill="#e47c34"
                      stroke="#14161a"
                      strokeWidth="3"
                    />
                    <path
                      d="M 62 158 C 76 130, 108 126, 132 142 C 150 130, 178 138, 188 164 L 188 206 L 62 206 Z"
                      fill="#f3efe4"
                      stroke="#14161a"
                      strokeWidth="3"
                    />
                    <path
                      d="M 80 166 C 98 144, 132 142, 158 158 C 170 165, 176 176, 178 190 L 76 190 Z"
                      fill="#f09a43"
                      stroke="#14161a"
                      strokeWidth="2.8"
                    />
                    {phase === 'soaped' && (
                      <g fill="rgb(235 248 255 / 0.9)" stroke="#7cc2de" strokeWidth="1.5">
                        <circle cx="98" cy="126" r="8" />
                        <circle cx="112" cy="122" r="10" />
                        <circle cx="128" cy="126" r="7" />
                        <circle cx="142" cy="130" r="6" />
                      </g>
                    )}
                  </g>
                )}

                {hasWater && (
                  <g>
                    <path
                      className={isTumbling ? 'washer-water-wave' : ''}
                      d="M 38 126 Q 74 114, 110 126 T 182 126 T 230 126 L 230 212 L 38 212 Z"
                      fill="url(#washer-water-grad)"
                    />
                    <g className={isTumbling ? 'washer-foam-group' : ''}>
                      <circle cx="80" cy="124" r="9" fill="rgb(243 239 228 / 0.88)" />
                      <circle cx="98" cy="119" r="12" fill="rgb(243 239 228 / 0.92)" />
                      <circle cx="118" cy="124" r="10" fill="rgb(243 239 228 / 0.88)" />
                      <circle cx="138" cy="118" r="11" fill="rgb(243 239 228 / 0.92)" />
                      <circle cx="158" cy="124" r="9" fill="rgb(243 239 228 / 0.88)" />
                      <circle cx="106" cy="106" r="5" fill="rgb(243 239 228 / 0.72)" />
                      <circle cx="146" cy="104" r="4.5" fill="rgb(243 239 228 / 0.72)" />
                    </g>
                  </g>
                )}

                {/* Glass reflection when shut */}
                {!doorOpen && (
                  <>
                    <path
                      d="M 74 88 C 90 66, 120 58, 146 66"
                      fill="none"
                      stroke="rgb(255 255 255 / 0.34)"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <circle cx="160" cy="76" r="4.5" fill="rgb(255 255 255 / 0.3)" />
                  </>
                )}
              </g>

              {/* Shut door handle on right */}
              {!doorOpen && (
                <rect
                  x="200"
                  y="104"
                  width="18"
                  height="40"
                  rx="8"
                  fill="#495368"
                  stroke="#14161a"
                  strokeWidth="3"
                />
              )}

              {/* Open door swung to the left */}
              {doorOpen && (
                <g>
                  <rect x="20" y="106" width="12" height="36" rx="4" fill="#495368" stroke="#14161a" strokeWidth="2.5" />
                  <ellipse
                    cx="44"
                    cy="124"
                    rx="28"
                    ry="92"
                    fill="rgb(198 214 235 / 0.28)"
                    stroke="#dce2ec"
                    strokeWidth="12"
                  />
                  <ellipse
                    cx="44"
                    cy="124"
                    rx="28"
                    ry="92"
                    fill="none"
                    stroke="#14161a"
                    strokeWidth="3.2"
                  />
                  <path
                    d="M 38 66 C 32 88, 32 140, 38 170"
                    fill="none"
                    stroke="rgb(255 255 255 / 0.45)"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </svg>
            {doorActive && <span className="washer-action-tag washer-door-tag">Take out</span>}
          </button>
        </div>

        {/* Lower kickplate with filter hatch */}
        <div className="washer-kickplate" aria-hidden="true">
          <span className="washer-filter-hatch" />
        </div>
      </div>

      <div className="washer-feet" aria-hidden="true">
        <span className="washer-foot" />
        <span className="washer-foot" />
      </div>
    </div>
  );
}

export function Washer({ state, actions }: CloseUpProps) {
  const phase = getPhase(state);
  const progress = Math.max(0, Math.min(1, state.washing.progress));

  return (
    <CloseUp title="Washing machine" backdrop="laundry" onClose={actions.close}>
      <div className={`washer-scene washer-phase-${phase}`}>
        <div className="washer-workspace">
          <div className="washer-col-left">
            <LaundryBasketButton
              phase={phase}
              onClick={() => {
                if (phase === 'empty') actions.act('load');
              }}
            />
          </div>

          <div className="washer-col-center">
            <WashingMachine
              phase={phase}
              progress={progress}
              onStartClick={() => {
                if (phase === 'soaped') actions.act('start_wash');
              }}
              onDoorClick={() => {
                if (phase === 'done') actions.act('collect');
              }}
            />
          </div>

          <div className="washer-col-right">
            <CareLabelCard phase={phase} />
            <DetergentButton
              active={phase === 'loaded'}
              onClick={() => {
                if (phase === 'loaded') actions.act('add_soap');
              }}
            />
          </div>

          <div className="washer-floor" aria-hidden="true" />
        </div>

        <p className="washer-status" aria-live="polite">
          {STATUS_LINES[phase]}
        </p>
      </div>
    </CloseUp>
  );
}

import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import '../../styles/closeup-stove.css';

type StovePhase = 'empty' | 'water' | 'heating' | 'boiled' | 'noodles' | 'ready';
type StepStatus = 'idle' | 'current' | 'done';

const RECIPE_STEPS = ['Water', 'Heat', 'Noodles', 'Eat'] as const;

const STATUS_LINES: Record<StovePhase, string> = {
  empty: 'Pour water into the pot.',
  water: 'Turn on the stove.',
  heating: 'Heating up. You can walk away.',
  boiled: 'Boiling! Add everything to the pot.',
  noodles: 'Cooking. Almost dinner.',
  ready: 'Dinner is ready.',
};

function getPhase(cooking: CloseUpProps['state']['cooking']): StovePhase {
  if (cooking.step === 'boiling') {
    return cooking.progress >= 1 ? 'boiled' : 'heating';
  }
  return cooking.step;
}

function getStepStatus(index: number, phase: StovePhase): StepStatus {
  const currentMap: Record<StovePhase, number> = {
    empty: 0,
    water: 1,
    heating: 1,
    boiled: 2,
    noodles: 2,
    ready: 3,
  };
  const current = currentMap[phase];
  if (index < current) return 'done';
  if (index === current) return 'current';
  return 'idle';
}

function SteelPot({ phase, progress }: { phase: StovePhase; progress: number }) {
  const hasWater = phase === 'water' || phase === 'heating' || phase === 'boiled' || phase === 'noodles';
  const hasBubbles = phase === 'heating' || phase === 'boiled' || phase === 'noodles';
  const hasNoodles = phase === 'noodles';
  const hasSteam = phase === 'boiled' || phase === 'noodles';
  const bubbleScale = phase === 'heating' ? 0.35 + progress * 0.65 : 1;

  return (
    <div className={`stove-pot stove-pot-${phase}`} aria-hidden="true">
      {hasSteam && (
        <div className="stove-steam stove-steam-pot">
          <span className="stove-steam-wisp stove-steam-wisp-1" />
          <span className="stove-steam-wisp stove-steam-wisp-2" />
          <span className="stove-steam-wisp stove-steam-wisp-3" />
        </div>
      )}

      <svg className="stove-pot-svg" viewBox="0 0 220 148">
        <defs>
          <linearGradient id="stove-pot-steel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6c7689" />
            <stop offset="22%" stopColor="#cdd5e3" />
            <stop offset="48%" stopColor="#949fb3" />
            <stop offset="78%" stopColor="#5c6578" />
            <stop offset="100%" stopColor="#3c4352" />
          </linearGradient>
          <linearGradient id="stove-pot-rim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#dde4f0" />
            <stop offset="100%" stopColor="#778196" />
          </linearGradient>
          <linearGradient id="stove-water-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8ed4f5" />
            <stop offset="100%" stopColor="#3a89b8" />
          </linearGradient>
        </defs>

        {/* Left and right handles */}
        <path
          className="stove-pot-handle"
          d="M 32 58 C 10 58, 10 86, 34 86"
          fill="none"
          stroke="#1c202b"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 32 58 C 13 58, 13 84, 34 84"
          fill="none"
          stroke="#464f63"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          className="stove-pot-handle"
          d="M 188 58 C 210 58, 210 86, 186 86"
          fill="none"
          stroke="#1c202b"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 188 58 C 207 58, 207 84, 186 84"
          fill="none"
          stroke="#464f63"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Pot body */}
        <path
          d="M 34 44 L 38 118 C 38 134, 182 134, 182 118 L 186 44 Z"
          fill="url(#stove-pot-steel)"
          stroke="#14161a"
          strokeWidth="3.5"
        />
        <path
          d="M 52 56 L 54 114"
          stroke="rgb(255 255 255 / 0.32)"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Pot rim & interior */}
        <ellipse cx="110" cy="44" rx="77" ry="22" fill="url(#stove-pot-rim)" stroke="#14161a" strokeWidth="3.5" />
        <ellipse cx="110" cy="45" rx="68" ry="17" fill="#232938" />

        {/* Water surface */}
        {hasWater && (
          <g className="stove-pot-water">
            <ellipse cx="110" cy="48" rx="64" ry="14" fill="url(#stove-water-grad)" />
            <path
              d="M 64 46 Q 92 40 120 45 T 156 46"
              fill="none"
              stroke="rgb(243 239 228 / 0.45)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Noodles inside pot */}
        {hasNoodles && (
          <g className="stove-pot-noodles" strokeLinecap="round" fill="none">
            <path d="M 62 48 Q 76 38 90 48 T 118 47 T 146 49" stroke="#f5b93b" strokeWidth="5.5" />
            <path d="M 70 53 Q 88 43 106 52 T 140 52" stroke="#ffd978" strokeWidth="5" />
            <path d="M 80 43 Q 98 35 116 44 T 152 44" stroke="#e59e24" strokeWidth="4.5" />
            <path d="M 66 51 Q 84 46 102 54 T 134 54" stroke="#ffe599" strokeWidth="3.5" />
          </g>
        )}

        {/* Boiling bubbles scaled with progress */}
        {hasBubbles && (
          <g className={`stove-bubbles ${phase === 'boiled' ? 'stove-bubbles-full' : ''}`}>
            <circle cx="80" cy="48" r={3 + 3.5 * bubbleScale} className="stove-bubble stove-bubble-1" />
            <circle cx="102" cy="45" r={3.5 + 4 * bubbleScale} className="stove-bubble stove-bubble-2" />
            <circle cx="126" cy="50" r={3 + 3.5 * bubbleScale} className="stove-bubble stove-bubble-3" />
            <circle cx="144" cy="46" r={2.5 + 3 * bubbleScale} className="stove-bubble stove-bubble-4" />
            <circle cx="112" cy="53" r={2.5 + 3 * bubbleScale} className="stove-bubble stove-bubble-5" />
          </g>
        )}
      </svg>
    </div>
  );
}

function ProgressMeter({ phase, progress }: { phase: StovePhase; progress: number }) {
  const show = phase === 'heating' || phase === 'noodles';
  if (!show) return null;

  const pct = Math.round(progress * 100);
  const label = phase === 'heating' ? 'Heating' : 'Cooking';

  return (
    <div
      className="stove-progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className="stove-progress-head">
        <span className="stove-progress-label">{label}</span>
        <span className="stove-progress-pct">{pct}%</span>
      </div>
      <div className="stove-progress-track">
        <span className="stove-progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function GasStove({
  phase,
  progress,
  onKnobClick,
}: {
  phase: StovePhase;
  progress: number;
  onKnobClick: () => void;
}) {
  const flameOn = phase === 'heating' || phase === 'boiled' || phase === 'noodles';
  const knobActive = phase === 'water';

  return (
    <div className="stove-unit">
      <div className="stove-top-deck">
        {/* Left burner + steel pot */}
        <div className="stove-burner-zone stove-burner-left">
          <SteelPot phase={phase} progress={progress} />

          {flameOn && (
            <div className="stove-flames" aria-hidden="true">
              <span className="stove-flame stove-flame-1" />
              <span className="stove-flame stove-flame-2" />
              <span className="stove-flame stove-flame-3" />
              <span className="stove-flame stove-flame-4" />
              <span className="stove-flame stove-flame-5" />
              <span className="stove-flame stove-flame-6" />
              <span className="stove-flame stove-flame-7" />
            </div>
          )}

          <div className="stove-grate" aria-hidden="true">
            <span className="stove-burner-ring" />
          </div>
        </div>

        {/* Right burner (empty, establishes two-burner Indian gas stove) */}
        <div className="stove-burner-zone stove-burner-right">
          <ProgressMeter phase={phase} progress={progress} />
          <div className="stove-grate stove-grate-small" aria-hidden="true">
            <span className="stove-burner-ring stove-burner-ring-small" />
          </div>
        </div>
      </div>

      {/* Front stainless-steel fascia with big interactive left knob */}
      <div className="stove-fascia">
        <div className="stove-knob-bay">
          <button
            type="button"
            className={`stove-obj-btn stove-knob-btn ${knobActive ? 'stove-active' : ''} ${flameOn ? 'stove-knob-on' : ''}`}
            onClick={onKnobClick}
            disabled={!knobActive}
            aria-label={knobActive ? 'Turn on the stove' : flameOn ? 'Left burner knob (on)' : 'Left burner knob (off)'}
          >
            <span className="stove-knob-dial" aria-hidden="true">
              <span className="stove-knob-bar" />
            </span>
            {knobActive && <span className="stove-action-tag">Turn on</span>}
          </button>
        </div>

        <div className="stove-brand-plate" aria-hidden="true">
          <span className="stove-brand-screw" />
          <span className="stove-brand-text">GAS-2B</span>
          <span className="stove-brand-screw" />
        </div>

        <div className="stove-knob-bay stove-knob-bay-right" aria-hidden="true">
          <span className="stove-knob-dial stove-knob-dial-idle">
            <span className="stove-knob-bar" />
          </span>
        </div>
      </div>

      <div className="stove-feet" aria-hidden="true">
        <span className="stove-foot" />
        <span className="stove-foot" />
      </div>
    </div>
  );
}

function RecipeCard({ phase }: { phase: StovePhase }) {
  return (
    <aside className="stove-recipe" aria-label="Noodle recipe steps">
      <span className="stove-tape" aria-hidden="true" />
      <p className="stove-recipe-title">Midnight noodles</p>
      <ol className="stove-recipe-list">
        {RECIPE_STEPS.map((step, index) => {
          const status = getStepStatus(index, phase);
          return (
            <li key={step} className={`stove-step stove-step-${status}`}>
              <span className="stove-step-box" aria-hidden="true">
                {status === 'done' && (
                  <svg className="stove-step-tick" viewBox="0 0 16 16">
                    <path d="M3 8.5L6.5 12L13.5 4.5" />
                  </svg>
                )}
              </span>
              <span className="stove-step-text">{step}</span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

function WaterJugButton({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`stove-obj-btn stove-item-btn stove-jug-btn ${active ? 'stove-active' : ''}`}
      onClick={onClick}
      disabled={!active}
      aria-label={active ? 'Pour water into the pot' : 'Steel water jug'}
    >
      <svg className="stove-item-svg stove-jug-svg" viewBox="0 0 110 120" aria-hidden="true">
        <defs>
          <linearGradient id="stove-jug-steel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6a7588" />
            <stop offset="28%" stopColor="#d4dce8" />
            <stop offset="56%" stopColor="#94a0b5" />
            <stop offset="86%" stopColor="#586275" />
            <stop offset="100%" stopColor="#3e4656" />
          </linearGradient>
        </defs>
        {/* Handle */}
        <path
          d="M 74 36 C 98 38, 98 86, 72 90"
          fill="none"
          stroke="#8a96ab"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M 74 36 C 96 38, 96 86, 72 90"
          fill="none"
          stroke="#14161a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Body with spout */}
        <path
          d="M 24 28 L 12 24 L 22 44 L 20 98 C 20 108, 76 108, 76 98 L 74 28 Z"
          fill="url(#stove-jug-steel)"
          stroke="#14161a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Top lid / rim */}
        <ellipse cx="49" cy="28" rx="25" ry="7" fill="#c7d1e0" stroke="#14161a" strokeWidth="3" />
        <ellipse cx="49" cy="28" rx="16" ry="4" fill="#6dc1eb" />
        {/* Shine */}
        <path d="M 35 44 L 34 92" stroke="rgb(255 255 255 / 0.36)" strokeWidth="5" strokeLinecap="round" />
      </svg>
      {active && <span className="stove-action-tag">Pour water</span>}
    </button>
  );
}

function NoodlePacketButton({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`stove-obj-btn stove-item-btn stove-packet-btn ${active ? 'stove-active' : ''}`}
      onClick={onClick}
      disabled={!active}
      aria-label={active ? 'Add 2-minute noodles (allegedly) to the pot' : '2-minute noodles (allegedly) packet'}
    >
      <span className="stove-packet" aria-hidden="true">
        <span className="stove-packet-crimp stove-packet-crimp-top" />
        <span className="stove-packet-body">
          <span className="stove-packet-stripe" />
          <span className="stove-packet-title">2-minute noodles</span>
          <span className="stove-packet-sub">(allegedly)</span>
          <svg className="stove-packet-icon" viewBox="0 0 60 22">
            <path d="M 8 10 Q 18 4 28 10 T 48 10" fill="none" stroke="#b3261e" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 10 16 Q 22 10 34 16 T 52 15" fill="none" stroke="#14161a" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </span>
        <span className="stove-packet-crimp stove-packet-crimp-bottom" />
      </span>
      {active && <span className="stove-action-tag">Add noodles</span>}
    </button>
  );
}

function NoodleBowlButton({ active, filled, onClick }: { active: boolean; filled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`stove-obj-btn stove-item-btn stove-bowl-btn ${active ? 'stove-active' : ''} ${filled ? 'stove-bowl-filled' : ''}`}
      onClick={onClick}
      disabled={!active}
      aria-label={active ? 'Eat the bowl of noodles' : 'Empty noodle bowl'}
    >
      {filled && (
        <span className="stove-steam stove-steam-bowl" aria-hidden="true">
          <span className="stove-steam-wisp stove-steam-wisp-1" />
          <span className="stove-steam-wisp stove-steam-wisp-2" />
          <span className="stove-steam-wisp stove-steam-wisp-3" />
        </span>
      )}

      <svg className="stove-item-svg stove-bowl-svg" viewBox="0 0 120 96" aria-hidden="true">
        <defs>
          <linearGradient id="stove-bowl-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f3efe4" />
            <stop offset="65%" stopColor="#d8cfbc" />
            <stop offset="100%" stopColor="#b0a58e" />
          </linearGradient>
        </defs>

        {/* Bowl rim back */}
        <ellipse cx="60" cy="40" rx="48" ry="14" fill="#2d3342" stroke="#14161a" strokeWidth="3" />

        {/* Steaming noodles pile when ready */}
        {filled && (
          <g>
            <ellipse cx="60" cy="41" rx="42" ry="13" fill="#e59e24" />
            <path d="M 24 41 Q 36 26 50 38 T 76 36 T 96 40" fill="none" stroke="#ffd978" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M 30 45 Q 46 32 62 43 T 90 42" fill="none" stroke="#f5b93b" strokeWidth="5" strokeLinecap="round" />
            <path d="M 38 35 Q 54 24 72 34 T 88 36" fill="none" stroke="#ffe7a3" strokeWidth="4" strokeLinecap="round" />
            {/* Tiny green garnish flecks */}
            <circle cx="48" cy="36" r="2.6" fill="#2d9a55" />
            <circle cx="67" cy="34" r="2.4" fill="#2d9a55" />
            <circle cx="76" cy="40" r="2.2" fill="#2d9a55" />
          </g>
        )}

        {/* Bowl outer body */}
        <path
          d="M 12 40 C 12 78, 34 86, 60 86 C 86 86, 108 78, 108 40 C 96 52, 24 52, 12 40 Z"
          fill="url(#stove-bowl-body)"
          stroke="#14161a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Decorative warm terracotta band */}
        <path
          d="M 19 56 Q 60 66 101 56"
          fill="none"
          stroke="#b3261e"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Foot */}
        <rect x="42" y="83" width="36" height="6" rx="3" fill="#b0a58e" stroke="#14161a" strokeWidth="2.5" />
      </svg>
      {active && <span className="stove-action-tag">Eat</span>}
    </button>
  );
}

export function Stove({ state, actions }: CloseUpProps) {
  const phase = getPhase(state.cooking);
  const { noodles, egg, veggies } = state.groceries;
  const hasFood = noodles && egg && veggies;
  const progress = Math.max(0, Math.min(1, state.cooking.progress));

  return (
    <CloseUp title="Stove" backdrop="kitchen" onClose={actions.close}>
      <div className={`stove-scene stove-phase-${phase}`}>
        <div className="stove-workspace">
          <div className="stove-main">
            <GasStove
              phase={phase}
              progress={progress}
              onKnobClick={() => {
                if (phase === 'water') actions.act('stove_on');
              }}
            />
          </div>

          <div className="stove-side">
            <RecipeCard phase={phase} />

            <div className="stove-items">
              <WaterJugButton
                active={phase === 'empty'}
                onClick={() => {
                  if (phase === 'empty') actions.act('add_water');
                }}
              />
              <NoodlePacketButton
                active={phase === 'boiled' && hasFood}
                onClick={() => {
                  if (phase === 'boiled' && hasFood) actions.act('add_noodles');
                }}
              />
              <NoodleBowlButton
                active={phase === 'ready'}
                filled={phase === 'ready'}
                onClick={() => {
                  if (phase === 'ready') actions.act('eat');
                }}
              />
            </div>
          </div>

          <div className="stove-counter" aria-hidden="true" />
        </div>

        <p className="stove-status" aria-live="polite">
          {phase === 'boiled' && !hasFood ? 'Boiling! Get the ingredients from the fridge.' : STATUS_LINES[phase]}
        </p>
      </div>
    </CloseUp>
  );
}

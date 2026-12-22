import { useEffect, useState } from 'react';
import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import type { GameState } from '../../types/game';
import '../../styles/closeup-sink.css';

type DishStep = GameState['dishes']['step'];
type CardStatus = 'idle' | 'current' | 'done';

const WASH_STEPS = ['Soak', 'Scrub', 'Dry'] as const;

const STATUS_LINES: Record<DishStep, string> = {
  none: 'Nothing to wash yet.',
  dirty: 'Put the dishes in the sink.',
  in_sink: 'Scrub! Keep clicking.',
  clean: 'Spotless.',
};

function getCardStatus(index: number, step: DishStep): CardStatus {
  if (step === 'none') return 'idle';
  if (step === 'dirty') return index === 0 ? 'current' : 'idle';
  if (step === 'in_sink') {
    if (index === 0) return 'done';
    if (index === 1) return 'current';
    return 'idle';
  }
  return 'done';
}

function StepCard({ step }: { step: DishStep }) {
  return (
    <aside className="sink-card" aria-label="Dishwashing steps">
      <span className="sink-tape" aria-hidden="true" />
      <p className="sink-card-title">Wash up</p>
      <ol className="sink-card-list">
        {WASH_STEPS.map((label, index) => {
          const status = getCardStatus(index, step);
          return (
            <li key={label} className={`sink-step sink-step-${status}`}>
              <span className="sink-step-box" aria-hidden="true">
                {status === 'done' && (
                  <svg className="sink-step-tick" viewBox="0 0 16 16">
                    <path d="M3 8.5L6.5 12L13.5 4.5" />
                  </svg>
                )}
              </span>
              <span className="sink-step-text">{label}</span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

function ScrubProgress({ progress }: { progress: number }) {
  const pct = Math.round(progress * 100);
  return (
    <div
      className="sink-progress"
      role="progressbar"
      aria-label="Scrubbing progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className="sink-progress-head">
        <span>Scrub</span>
        <span className="sink-progress-pct">{pct}%</span>
      </div>
      <div className="sink-progress-track">
        <span className="sink-progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function TallTap({ running }: { running: boolean }) {
  return (
    <div className={`sink-tap ${running ? 'sink-tap-on' : ''}`} aria-hidden="true">
      {running && <span className="sink-stream" />}
      <svg className="sink-tap-svg" viewBox="0 0 160 150">
        <defs>
          <linearGradient id="sink-chrome" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6c768a" />
            <stop offset="30%" stopColor="#e2e8f2" />
            <stop offset="58%" stopColor="#9aa6ba" />
            <stop offset="100%" stopColor="#4c5568" />
          </linearGradient>
        </defs>

        {/* Base plate */}
        <rect x="26" y="114" width="64" height="20" rx="10" fill="url(#sink-chrome)" stroke="#14161a" strokeWidth="3" />
        {/* Stem */}
        <rect x="38" y="70" width="20" height="48" rx="6" fill="url(#sink-chrome)" stroke="#14161a" strokeWidth="3" />
        {/* Gooseneck arch centered over basin at x=80 */}
        <path
          d="M 48 74 L 48 34 C 48 12, 80 12, 80 34 L 80 50"
          fill="none"
          stroke="#14161a"
          strokeWidth="20"
          strokeLinecap="round"
        />
        <path
          d="M 48 74 L 48 34 C 48 12, 80 12, 80 34 L 80 50"
          fill="none"
          stroke="url(#sink-chrome)"
          strokeWidth="13"
          strokeLinecap="round"
        />
        {/* Spout aerator centered at x=80 */}
        <rect x="70" y="48" width="20" height="10" rx="4" fill="#596378" stroke="#14161a" strokeWidth="2.5" />
        {/* Side lever handle */}
        <g className="sink-tap-lever">
          <circle cx="34" cy="100" r="9" fill="url(#sink-chrome)" stroke="#14161a" strokeWidth="2.5" />
          <path d="M 30 100 L 4 92" stroke="#14161a" strokeWidth="9" strokeLinecap="round" />
          <path d="M 30 100 L 4 92" stroke="#d5dde9" strokeWidth="4" strokeLinecap="round" />
        </g>
        {/* Subtle chrome highlight */}
        <path d="M 44 72 L 44 34 C 44 20, 62 18, 70 22" fill="none" stroke="rgb(255 255 255 / 0.55)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function DirtyStackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="sink-obj-btn sink-stack-btn sink-active"
      onClick={onClick}
      aria-label="Put the dirty dishes in the sink"
    >
      <svg className="sink-stack-svg" viewBox="0 0 180 144" aria-hidden="true">
        <defs>
          <linearGradient id="sink-pot-steel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#667084" />
            <stop offset="28%" stopColor="#cfd7e6" />
            <stop offset="56%" stopColor="#919db2" />
            <stop offset="100%" stopColor="#464f61" />
          </linearGradient>
        </defs>

        {/* Fork sticking out of the pot */}
        <g transform="translate(116 14) rotate(22)">
          <rect x="6" y="24" width="6" height="58" rx="3" fill="#c7d1e0" stroke="#14161a" strokeWidth="2.5" />
          <path d="M 3 4 L 3 24 M 9 2 L 9 24 M 15 4 L 15 24" stroke="#14161a" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 3 4 L 3 23 M 9 2 L 9 23 M 15 4 L 15 23" stroke="#dce3ef" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="2" y="20" width="14" height="7" rx="3" fill="#c7d1e0" stroke="#14161a" strokeWidth="2" />
          <circle cx="9" cy="14" r="3.5" fill="#a53022" />
        </g>

        {/* Steel pot at the bottom of the stack */}
        <path d="M 24 84 C 8 84, 8 104, 26 104" fill="none" stroke="#1c202b" strokeWidth="8" strokeLinecap="round" />
        <path d="M 140 84 C 156 84, 156 104, 138 104" fill="none" stroke="#1c202b" strokeWidth="8" strokeLinecap="round" />
        <path
          d="M 26 70 L 30 124 C 30 136, 134 136, 134 124 L 138 70 Z"
          fill="url(#sink-pot-steel)"
          stroke="#14161a"
          strokeWidth="3"
        />
        <ellipse cx="82" cy="70" rx="56" ry="15" fill="#c8d1e0" stroke="#14161a" strokeWidth="3" />
        <ellipse cx="82" cy="70" rx="48" ry="11" fill="#2a3140" />

        {/* Sauce smears on pot */}
        <path d="M 46 92 Q 60 86 72 98 T 94 106" fill="none" stroke="#9e2a1c" strokeWidth="6" strokeLinecap="round" opacity="0.88" />
        <circle cx="110" cy="108" r="5" fill="#b33922" opacity="0.85" />
        <path d="M 62 114 Q 76 118 88 112" fill="none" stroke="#c25224" strokeWidth="4.5" strokeLinecap="round" opacity="0.82" />

        {/* Noodle bowl perched tilted on top */}
        <g transform="translate(0 -6) rotate(-7 82 54)">
          <ellipse cx="80" cy="46" rx="40" ry="11" fill="#3a332e" stroke="#14161a" strokeWidth="2.8" />
          <path
            d="M 40 46 C 40 76, 58 84, 80 84 C 102 84, 120 76, 120 46 C 108 55, 52 55, 40 46 Z"
            fill="#f3efe4"
            stroke="#14161a"
            strokeWidth="2.8"
          />
          <path d="M 46 60 Q 80 68 114 60" fill="none" stroke="#b3261e" strokeWidth="3.5" strokeLinecap="round" />
          {/* Sauce smears on bowl */}
          <path d="M 54 50 Q 68 62 84 54" fill="none" stroke="#a53022" strokeWidth="5.5" strokeLinecap="round" opacity="0.9" />
          <circle cx="96" cy="64" r="4.5" fill="#b84222" opacity="0.88" />
          <path d="M 64 46 Q 78 40 94 47" fill="none" stroke="#d47228" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
        </g>
      </svg>
      <span className="sink-action-tag">Put in sink</span>
    </button>
  );
}

function SpongeGraphic({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 110 76" aria-hidden="true">
      {/* Yellow cellulose body */}
      <path
        d="M 12 30 L 96 22 C 102 21, 105 25, 104 31 L 100 56 C 99 63, 94 67, 88 68 L 16 70 C 10 70, 6 66, 7 60 L 8 36 C 8 32, 10 30, 12 30 Z"
        fill="#f7c93e"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Darker yellow bottom edge */}
      <path
        d="M 10 56 L 98 52 L 96 62 C 95 66, 92 67, 88 68 L 16 70 C 11 70, 9 67, 9 63 Z"
        fill="#d9a11e"
      />
      {/* Green scouring pad on top */}
      <path
        d="M 10 24 L 92 14 C 98 13, 102 17, 102 22 L 101 29 C 101 32, 98 34, 94 34 L 12 40 C 8 40, 6 38, 6 34 L 7 28 C 7 25, 8 24, 10 24 Z"
        fill="#2b8a4e"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Scouring pad highlight */}
      <path d="M 18 25 L 86 18" stroke="#47b36d" strokeWidth="3" strokeLinecap="round" />
      {/* Sponge pores */}
      <circle cx="26" cy="50" r="3" fill="#c98e14" />
      <circle cx="44" cy="56" r="2.4" fill="#c98e14" />
      <circle cx="62" cy="48" r="3.2" fill="#c98e14" />
      <circle cx="78" cy="54" r="2.6" fill="#c98e14" />
      <circle cx="88" cy="43" r="2.2" fill="#c98e14" />
    </svg>
  );
}

function SinkBasin({
  step,
  progress,
  scrubCount,
  isScrubbing,
  onScrub,
}: {
  step: DishStep;
  progress: number;
  scrubCount: number;
  isScrubbing: boolean;
  onScrub: () => void;
}) {
  const inSink = step === 'in_sink';
  const dirtOpacity = Math.max(0, 1 - progress * 1.15);
  const foamLevel = Math.min(1, 0.25 + progress * 0.9);

  return (
    <div className="sink-basin-wrap">
      <div className="sink-basin-rim">
        <div className="sink-basin-inner">
          <div className="sink-drain" aria-hidden="true">
            <span className="sink-drain-holes" />
          </div>

          {inSink && (
            <div className="sink-water" aria-hidden="true">
              <span className="sink-water-ripple" />

              <svg className="sink-in-basin-svg" viewBox="0 0 360 170" preserveAspectRatio="xMidYMid meet">
                {/* Submerged pot on left side of basin */}
                <g transform="translate(52 44)">
                  <path
                    d="M 10 34 L 14 82 C 14 96, 114 96, 114 82 L 118 34 Z"
                    fill="#8f9cb2"
                    stroke="#14161a"
                    strokeWidth="3"
                  />
                  <ellipse cx="64" cy="34" rx="54" ry="14" fill="#c7d1e0" stroke="#14161a" strokeWidth="3" />
                  <ellipse cx="64" cy="34" rx="46" ry="10" fill="#4f99c2" />
                  {/* Fading sauce smears on pot */}
                  <g opacity={dirtOpacity}>
                    <path d="M 28 54 Q 46 46 66 58 T 96 64" fill="none" stroke="#9e2a1c" strokeWidth="6.5" strokeLinecap="round" />
                    <circle cx="84" cy="74" r="5.5" fill="#b84222" />
                  </g>
                </g>

                {/* Submerged bowl on right side of basin */}
                <g transform="translate(198 54)">
                  <ellipse cx="52" cy="24" rx="46" ry="13" fill="#5aa8d0" stroke="#14161a" strokeWidth="3" />
                  <path
                    d="M 6 24 C 6 62, 26 72, 52 72 C 78 72, 98 62, 98 24 C 84 35, 20 35, 6 24 Z"
                    fill="#f3efe4"
                    stroke="#14161a"
                    strokeWidth="3"
                  />
                  <path d="M 14 42 Q 52 50 90 42" fill="none" stroke="#b3261e" strokeWidth="4" strokeLinecap="round" />
                  {/* Fading sauce smears on bowl */}
                  <g opacity={dirtOpacity}>
                    <path d="M 24 30 Q 42 42 64 32" fill="none" stroke="#a53022" strokeWidth="5.5" strokeLinecap="round" />
                    <circle cx="72" cy="46" r="4.8" fill="#c25224" />
                  </g>
                </g>

                {/* Submerged fork leaning between pot and bowl */}
                <g transform="translate(174 36) rotate(14)">
                  <rect x="6" y="24" width="6" height="66" rx="3" fill="#d0d8e6" stroke="#14161a" strokeWidth="2.5" />
                  <path d="M 3 4 L 3 24 M 9 2 L 9 24 M 15 4 L 15 24" stroke="#14161a" strokeWidth="3" strokeLinecap="round" />
                  <rect x="2" y="20" width="14" height="7" rx="3" fill="#d0d8e6" stroke="#14161a" strokeWidth="2" />
                  <circle cx="9" cy="14" r="3.5" fill="#a53022" opacity={dirtOpacity} />
                </g>

                {/* Soap foam growing with progress */}
                <g opacity={foamLevel}>
                  <circle cx="78" cy="76" r={10 + progress * 8} className="sink-foam-bubble" />
                  <circle cx="104" cy="68" r={8 + progress * 9} className="sink-foam-bubble sink-foam-bubble-alt" />
                  <circle cx="136" cy="84" r={9 + progress * 8} className="sink-foam-bubble" />
                  <circle cx="222" cy="74" r={10 + progress * 8} className="sink-foam-bubble sink-foam-bubble-alt" />
                  <circle cx="256" cy="82" r={8 + progress * 9} className="sink-foam-bubble" />
                  <circle cx="282" cy="68" r={7 + progress * 7} className="sink-foam-bubble sink-foam-bubble-alt" />
                  {progress >= 0.25 && (
                    <>
                      <circle cx="164" cy="72" r={9 + progress * 7} className="sink-foam-bubble" />
                      <circle cx="192" cy="92" r={8 + progress * 8} className="sink-foam-bubble sink-foam-bubble-alt" />
                      <circle cx="118" cy="108" r={7 + progress * 7} className="sink-foam-bubble" />
                      <circle cx="242" cy="106" r={8 + progress * 6} className="sink-foam-bubble sink-foam-bubble-alt" />
                    </>
                  )}
                  {progress >= 0.5 && (
                    <>
                      <circle cx="64" cy="102" r={9 + progress * 6} className="sink-foam-bubble sink-foam-bubble-alt" />
                      <circle cx="152" cy="112" r={10 + progress * 6} className="sink-foam-bubble" />
                      <circle cx="212" cy="116" r={9 + progress * 6} className="sink-foam-bubble sink-foam-bubble-alt" />
                      <circle cx="294" cy="98" r={8 + progress * 6} className="sink-foam-bubble" />
                    </>
                  )}
                </g>
              </svg>

              {isScrubbing && (
                <div key={scrubCount} className="sink-scrub-motion">
                  <SpongeGraphic className="sink-scrub-motion-svg" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Yellow and green sponge sitting by the sink */}
      <button
        type="button"
        className={`sink-obj-btn sink-sponge-btn ${inSink ? 'sink-active' : ''} ${isScrubbing ? 'sink-sponge-scrubbing' : ''}`}
        onClick={onScrub}
        disabled={!inSink}
        aria-label={inSink ? 'Scrub the dishes with the sponge' : 'Kitchen sponge'}
      >
        <SpongeGraphic className="sink-sponge-svg" />
        {inSink && <span className="sink-action-tag">Scrub</span>}
      </button>
    </div>
  );
}

function DryingRack({ hasCleanDishes }: { hasCleanDishes: boolean }) {
  return (
    <div className="sink-rack" aria-hidden="true">
      <svg className="sink-rack-svg" viewBox="0 0 210 170">
        {/* Back wooden rail */}
        <rect x="20" y="72" width="170" height="12" rx="4" fill="#9c6b3b" stroke="#14161a" strokeWidth="3" />
        {/* Wooden rack slats */}
        <rect x="34" y="78" width="10" height="62" rx="3" fill="#b57d47" stroke="#14161a" strokeWidth="2.5" />
        <rect x="66" y="78" width="10" height="62" rx="3" fill="#b57d47" stroke="#14161a" strokeWidth="2.5" />
        <rect x="98" y="78" width="10" height="62" rx="3" fill="#b57d47" stroke="#14161a" strokeWidth="2.5" />
        <rect x="130" y="78" width="10" height="62" rx="3" fill="#b57d47" stroke="#14161a" strokeWidth="2.5" />
        <rect x="162" y="78" width="10" height="62" rx="3" fill="#b57d47" stroke="#14161a" strokeWidth="2.5" />

        {/* Clean dishes shining on the rack */}
        {hasCleanDishes && (
          <g>
            {/* Clean steel pot */}
            <g transform="translate(22 30)">
              <path
                d="M 10 26 L 14 78 C 14 90, 88 90, 88 78 L 92 26 Z"
                fill="#c7d2e4"
                stroke="#14161a"
                strokeWidth="3"
              />
              <path d="M 26 36 L 28 76" stroke="rgb(255 255 255 / 0.6)" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="51" cy="26" rx="41" ry="11" fill="#e2e8f2" stroke="#14161a" strokeWidth="3" />
            </g>

            {/* Clean ceramic bowl */}
            <g transform="translate(106 48)">
              <ellipse cx="38" cy="20" rx="34" ry="10" fill="#d9d1bf" stroke="#14161a" strokeWidth="2.8" />
              <path
                d="M 4 20 C 4 50, 20 58, 38 58 C 56 58, 72 50, 72 20 C 60 28, 16 28, 4 20 Z"
                fill="#f3efe4"
                stroke="#14161a"
                strokeWidth="2.8"
              />
              <path d="M 10 34 Q 38 41 66 34" fill="none" stroke="#b3261e" strokeWidth="3.5" strokeLinecap="round" />
            </g>

            {/* Clean fork resting upright */}
            <g transform="translate(166 24) rotate(10)">
              <rect x="6" y="22" width="5" height="64" rx="2.5" fill="#e2e8f2" stroke="#14161a" strokeWidth="2.5" />
              <path d="M 3 4 L 3 22 M 8.5 2 L 8.5 22 M 14 4 L 14 22" stroke="#14161a" strokeWidth="2.8" strokeLinecap="round" />
              <rect x="2" y="18" width="13" height="6" rx="2.5" fill="#e2e8f2" stroke="#14161a" strokeWidth="2" />
            </g>

            {/* Shine sparkles */}
            <path className="sink-sparkle" d="M 46 24 L 49 32 L 57 35 L 49 38 L 46 46 L 43 38 L 35 35 L 43 32 Z" />
            <path className="sink-sparkle sink-sparkle-2" d="M 148 30 L 150 36 L 156 38 L 150 40 L 148 46 L 146 40 L 140 38 L 146 36 Z" />
            <path className="sink-sparkle sink-sparkle-3" d="M 108 18 L 110 23 L 115 25 L 110 27 L 108 32 L 106 27 L 101 25 L 106 23 Z" />
          </g>
        )}

        {/* Front wooden frame and tray */}
        <path
          d="M 12 114 L 198 114 L 190 152 L 20 152 Z"
          fill="#c48a4f"
          stroke="#14161a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="16" y="114" width="178" height="12" rx="4" fill="#d69c60" stroke="#14161a" strokeWidth="3" />
        {/* Wooden side posts */}
        <rect x="18" y="66" width="12" height="86" rx="4" fill="#8f5d30" stroke="#14161a" strokeWidth="3" />
        <rect x="180" y="66" width="12" height="86" rx="4" fill="#8f5d30" stroke="#14161a" strokeWidth="3" />
      </svg>
    </div>
  );
}

export function Sink({ state, actions }: CloseUpProps) {
  const { step } = state.dishes;
  const progress = Math.max(0, Math.min(1, state.dishes.progress));
  const [scrubCount, setScrubCount] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);

  useEffect(() => {
    if (scrubCount === 0) return;
    setIsScrubbing(true);
    const timer = window.setTimeout(() => setIsScrubbing(false), 430);
    return () => window.clearTimeout(timer);
  }, [scrubCount]);

  const handlePutInSink = () => {
    if (step === 'dirty') {
      actions.act('put_in_sink');
    }
  };

  const handleScrub = () => {
    if (step === 'in_sink') {
      setScrubCount((count) => count + 1);
      actions.act('scrub');
    }
  };

  return (
    <CloseUp title="Sink" backdrop="kitchen" onClose={actions.close}>
      <div className={`sink-scene sink-step-${step}`}>
        <div className="sink-workspace">
          <div className="sink-wall">
            <div className="sink-wall-left">
              {step === 'in_sink' && <ScrubProgress progress={progress} />}
            </div>

            <TallTap running={step === 'in_sink'} />

            <div className="sink-wall-right">
              <StepCard step={step} />
            </div>
          </div>

          <div className="sink-counter">
            <div className="sink-left">
              {step === 'dirty' ? (
                <DirtyStackButton onClick={handlePutInSink} />
              ) : (
                <div className="sink-empty-spot" aria-hidden="true" />
              )}
            </div>

            <div className="sink-center">
              <SinkBasin
                step={step}
                progress={progress}
                scrubCount={scrubCount}
                isScrubbing={isScrubbing}
                onScrub={handleScrub}
              />
            </div>

            <div className="sink-right">
              <DryingRack hasCleanDishes={step === 'clean'} />
            </div>
          </div>
        </div>

        <p className="sink-status" aria-live="polite">
          {STATUS_LINES[step]}
        </p>
      </div>
    </CloseUp>
  );
}

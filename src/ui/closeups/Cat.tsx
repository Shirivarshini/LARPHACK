import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import type { GameState } from '../../types/game';
import '../../styles/closeup-cat.css';

type CatStep = GameState['cat']['step'];
type CardStatus = 'idle' | 'current' | 'done';

const FEED_STEPS = ['Open', 'Serve'] as const;

const STATUS_LINES: Record<CatStep, string> = {
  hungry: 'She has been waiting. She has been counting.',
  tin_open: 'Fill the bowl. Quickly.',
  fed: 'You may go now.',
};

function getCardStatus(index: number, step: CatStep): CardStatus {
  if (step === 'hungry') return index === 0 ? 'current' : 'idle';
  if (step === 'tin_open') return index === 0 ? 'done' : 'current';
  return 'done';
}

function StepCard({ step }: { step: CatStep }) {
  return (
    <aside className="cat-card" aria-label="Feeding steps">
      <span className="cat-tape" aria-hidden="true" />
      <p className="cat-card-title">Feed cat</p>
      <ol className="cat-card-list">
        {FEED_STEPS.map((label, index) => {
          const status = getCardStatus(index, step);
          return (
            <li key={label} className={`cat-step cat-step-${status}`}>
              <span className="cat-step-box" aria-hidden="true">
                {status === 'done' && (
                  <svg className="cat-step-tick" viewBox="0 0 16 16">
                    <path d="M3 8.5L6.5 12L13.5 4.5" />
                  </svg>
                )}
              </span>
              <span className="cat-step-text">{label}</span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

function GingerCat({ step }: { step: CatStep }) {
  const isHungry = step === 'hungry';
  const isTinOpen = step === 'tin_open';
  const isFed = step === 'fed';

  return (
    <div className={`cat-figure cat-mood-${step}`} aria-hidden="true">
      {isFed && (
        <div className="cat-hearts">
          <svg className="cat-heart cat-heart-1" viewBox="0 0 24 24">
            <path d="M12 20.5C12 20.5 3.5 14.8 3.5 8.8C3.5 5.9 5.8 3.8 8.4 3.8C10.1 3.8 11.4 4.7 12 6C12.6 4.7 13.9 3.8 15.6 3.8C18.2 3.8 20.5 5.9 20.5 8.8C20.5 14.8 12 20.5 12 20.5Z" />
          </svg>
          <svg className="cat-heart cat-heart-2" viewBox="0 0 24 24">
            <path d="M12 20.5C12 20.5 3.5 14.8 3.5 8.8C3.5 5.9 5.8 3.8 8.4 3.8C10.1 3.8 11.4 4.7 12 6C12.6 4.7 13.9 3.8 15.6 3.8C18.2 3.8 20.5 5.9 20.5 8.8C20.5 14.8 12 20.5 12 20.5Z" />
          </svg>
          <svg className="cat-heart cat-heart-3" viewBox="0 0 24 24">
            <path d="M12 20.5C12 20.5 3.5 14.8 3.5 8.8C3.5 5.9 5.8 3.8 8.4 3.8C10.1 3.8 11.4 4.7 12 6C12.6 4.7 13.9 3.8 15.6 3.8C18.2 3.8 20.5 5.9 20.5 8.8C20.5 14.8 12 20.5 12 20.5Z" />
          </svg>
        </div>
      )}

      <svg className="cat-svg" viewBox="0 0 320 300">
        <defs>
          <linearGradient id="cat-fur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef9645" />
            <stop offset="55%" stopColor="#df7a2a" />
            <stop offset="100%" stopColor="#c25e18" />
          </linearGradient>
          <linearGradient id="cat-head-fur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f3a051" />
            <stop offset="100%" stopColor="#dd7726" />
          </linearGradient>
          <radialGradient id="cat-eye-gold" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#ffe38a" />
            <stop offset="70%" stopColor="#f0ad2e" />
            <stop offset="100%" stopColor="#c47812" />
          </radialGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="164" cy="276" rx="94" ry="16" fill="rgb(8 10 16 / 0.42)" />

        {/* Flicking striped tail */}
        <g className="cat-tail">
          <path
            d="M 108 248 C 60 250, 30 226, 36 184 C 40 156, 62 148, 60 124"
            fill="none"
            stroke="#14161a"
            strokeWidth="26"
            strokeLinecap="round"
          />
          <path
            d="M 108 248 C 60 250, 30 226, 36 184 C 40 156, 62 148, 60 124"
            fill="none"
            stroke="#df7a2a"
            strokeWidth="19"
            strokeLinecap="round"
          />
          <path d="M 46 232 Q 52 224 58 230" fill="none" stroke="#9d3e0d" strokeWidth="6" strokeLinecap="round" />
          <path d="M 33 200 Q 41 196 46 202" fill="none" stroke="#9d3e0d" strokeWidth="6" strokeLinecap="round" />
          <path d="M 42 164 Q 50 164 53 170" fill="none" stroke="#9d3e0d" strokeWidth="6" strokeLinecap="round" />
          <circle cx="60" cy="124" r="9.5" fill="#f5e4c8" />
        </g>

        {/* Sitting body */}
        <path
          d="M 104 150 C 86 180, 82 238, 96 266 C 102 276, 226 276, 232 266 C 246 238, 242 180, 224 150 Z"
          fill="url(#cat-fur)"
          stroke="#14161a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Body side tabby stripes */}
        <path d="M 94 196 Q 112 190 122 200" fill="none" stroke="#9d3e0d" strokeWidth="7" strokeLinecap="round" />
        <path d="M 90 222 Q 110 218 120 226" fill="none" stroke="#9d3e0d" strokeWidth="7" strokeLinecap="round" />
        <path d="M 234 196 Q 216 190 206 200" fill="none" stroke="#9d3e0d" strokeWidth="7" strokeLinecap="round" />
        <path d="M 238 222 Q 218 218 208 226" fill="none" stroke="#9d3e0d" strokeWidth="7" strokeLinecap="round" />

        {/* Cream chest bib */}
        <path
          d="M 130 156 C 126 190, 134 238, 164 244 C 194 238, 202 190, 198 156 Z"
          fill="#f5e4c8"
        />
        <path
          d="M 142 166 Q 164 180 186 166"
          fill="none"
          stroke="#e5caa0"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Front legs and tucked paws */}
        <path
          d="M 132 198 L 128 264 C 128 274, 156 274, 156 264 L 156 212"
          fill="#e7893a"
          stroke="#14161a"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 196 198 L 200 264 C 200 274, 172 274, 172 264 L 172 212"
          fill="#e7893a"
          stroke="#14161a"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx="142" cy="268" rx="18" ry="11" fill="#f5e4c8" stroke="#14161a" strokeWidth="3.2" />
        <ellipse cx="186" cy="268" rx="18" ry="11" fill="#f5e4c8" stroke="#14161a" strokeWidth="3.2" />
        <path d="M 136 268 L 136 276 M 146 268 L 146 276" stroke="#14161a" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M 182 268 L 182 276 M 192 268 L 192 276" stroke="#14161a" strokeWidth="2.2" strokeLinecap="round" />

        {/* Ears (independent twitch) */}
        <g className="cat-ear-left">
          <path
            d="M 102 88 L 92 28 C 91 22, 98 18, 104 22 L 146 56 Z"
            fill="#df7a2a"
            stroke="#14161a"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M 106 76 L 100 38 L 132 62 Z" fill="#f2a79b" />
        </g>

        <g className="cat-ear-right">
          <path
            d="M 226 88 L 236 28 C 237 22, 230 18, 224 22 L 182 56 Z"
            fill="#df7a2a"
            stroke="#14161a"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M 222 76 L 228 38 L 196 62 Z" fill="#f2a79b" />
        </g>

        {/* Head */}
        <ellipse
          cx="164"
          cy="112"
          rx="74"
          ry="62"
          fill="url(#cat-head-fur)"
          stroke="#14161a"
          strokeWidth="3.5"
        />

        {/* Forehead tabby stripes */}
        <path d="M 164 52 L 164 74" stroke="#9d3e0d" strokeWidth="6.5" strokeLinecap="round" />
        <path d="M 146 56 Q 150 68 153 76" fill="none" stroke="#9d3e0d" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M 182 56 Q 178 68 175 76" fill="none" stroke="#9d3e0d" strokeWidth="5.5" strokeLinecap="round" />

        {/* Cheek stripes */}
        <path d="M 94 106 L 114 110 M 96 122 L 114 122" stroke="#9d3e0d" strokeWidth="5" strokeLinecap="round" />
        <path d="M 234 106 L 214 110 M 232 122 L 214 122" stroke="#9d3e0d" strokeWidth="5" strokeLinecap="round" />

        {/* Eyes */}
        {isFed ? (
          <g className="cat-eyes-closed">
            <path
              d="M 118 110 Q 134 96 150 110"
              fill="none"
              stroke="#14161a"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M 178 110 Q 194 96 210 110"
              fill="none"
              stroke="#14161a"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <ellipse cx="116" cy="126" rx="10" ry="6" fill="rgb(242 138 128 / 0.5)" />
            <ellipse cx="212" cy="126" rx="10" ry="6" fill="rgb(242 138 128 / 0.5)" />
          </g>
        ) : (
          <g className="cat-eyes-open">
            {/* Left eye */}
            <g className="cat-eye">
              <ellipse cx="134" cy="108" rx="18" ry="19" fill="url(#cat-eye-gold)" stroke="#14161a" strokeWidth="3.2" />
              <ellipse
                className="cat-pupil"
                cx={isTinOpen ? 140 : 134}
                cy={isTinOpen ? 111 : 108}
                rx={isTinOpen ? 12.5 : 8}
                ry={isTinOpen ? 14 : 13}
                fill="#14161a"
              />
              <circle cx={isTinOpen ? 135 : 129} cy={isTinOpen ? 103 : 101} r="4.5" fill="#fff" />
              {isTinOpen && <circle cx="144" cy="116" r="2.4" fill="#fff" />}
              {isHungry && (
                <g>
                  <path d="M 114 95 Q 134 100 154 95 L 154 85 L 114 85 Z" fill="#ea8d3d" />
                  <path
                    d="M 115 95 Q 134 100 153 95"
                    fill="none"
                    stroke="#14161a"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>

            {/* Right eye */}
            <g className="cat-eye">
              <ellipse cx="194" cy="108" rx="18" ry="19" fill="url(#cat-eye-gold)" stroke="#14161a" strokeWidth="3.2" />
              <ellipse
                className="cat-pupil"
                cx={isTinOpen ? 200 : 194}
                cy={isTinOpen ? 111 : 108}
                rx={isTinOpen ? 12.5 : 8}
                ry={isTinOpen ? 14 : 13}
                fill="#14161a"
              />
              <circle cx={isTinOpen ? 195 : 189} cy={isTinOpen ? 103 : 101} r="4.5" fill="#fff" />
              {isTinOpen && <circle cx="204" cy="116" r="2.4" fill="#fff" />}
              {isHungry && (
                <g>
                  <path d="M 174 95 Q 194 100 214 95 L 214 85 L 174 85 Z" fill="#ea8d3d" />
                  <path
                    d="M 175 95 Q 194 100 213 95"
                    fill="none"
                    stroke="#14161a"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>
          </g>
        )}

        {/* Muzzle, nose, mouth */}
        <ellipse cx="152" cy="138" rx="16" ry="13" fill="#f5e4c8" />
        <ellipse cx="176" cy="138" rx="16" ry="13" fill="#f5e4c8" />
        <ellipse cx="164" cy="146" rx="13" ry="10" fill="#f5e4c8" />
        <path
          d="M 156 128 L 172 128 L 164 137 Z"
          fill="#e37c78"
          stroke="#14161a"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {isHungry && (
          <path
            d="M 150 144 Q 164 140 178 144"
            fill="none"
            stroke="#14161a"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        )}
        {isTinOpen && (
          <g>
            <path d="M 153 142 Q 164 148 175 142" fill="none" stroke="#14161a" strokeWidth="2.8" strokeLinecap="round" />
            <ellipse cx="164" cy="147" rx="4.5" ry="3.5" fill="#c95550" stroke="#14161a" strokeWidth="2" />
          </g>
        )}
        {isFed && (
          <path
            d="M 149 141 Q 156 150 164 141 Q 172 150 179 141"
            fill="none"
            stroke="#14161a"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Whiskers */}
        <g stroke="#14161a" strokeWidth="2.4" strokeLinecap="round">
          <path d="M 118 132 L 72 125" />
          <path d="M 116 140 L 68 140" />
          <path d="M 118 147 L 76 155" />
          <path d="M 210 132 L 256 125" />
          <path d="M 212 140 L 260 140" />
          <path d="M 210 147 L 252 155" />
        </g>
      </svg>
    </div>
  );
}

function FoodBowl({
  step,
  onFill,
}: {
  step: CatStep;
  onFill: () => void;
}) {
  const canFill = step === 'tin_open';
  const isFull = step === 'fed';

  return (
    <button
      type="button"
      className={`cat-obj-btn cat-bowl-btn ${canFill ? 'cat-active' : ''}`}
      onClick={onFill}
      disabled={!canFill}
      aria-label={canFill ? 'Fill the Boss bowl with cat food' : isFull ? 'Full Boss bowl' : 'Empty Boss bowl'}
    >
      <svg className="cat-bowl-svg" viewBox="0 0 210 116" aria-hidden="true">
        {/* Floor shadow */}
        <ellipse cx="105" cy="100" rx="88" ry="13" fill="rgb(8 10 16 / 0.45)" />

        {/* Bowl outer body */}
        <path
          d="M 28 38 L 16 86 C 14 98, 196 98, 194 86 L 182 38 Z"
          fill="#c43a2e"
          stroke="#14161a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Subtle shading on bowl side */}
        <path
          d="M 28 38 L 16 86 C 16 92, 44 95, 58 95 L 62 48 Z"
          fill="rgb(255 255 255 / 0.1)"
        />

        {/* Top rim and interior */}
        <ellipse cx="105" cy="38" rx="77" ry="18" fill="#e55a4b" stroke="#14161a" strokeWidth="3.5" />
        <ellipse cx="105" cy="39" rx="66" ry="13" fill="#2b2628" stroke="#14161a" strokeWidth="2.5" />

        {/* Food mound when fed */}
        {isFull && (
          <g>
            <path
              d="M 46 41 C 52 18, 80 12, 105 14 C 130 12, 158 18, 164 41 C 144 50, 66 50, 46 41 Z"
              fill="#a8592b"
              stroke="#14161a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="78" cy="30" r="8" fill="#bf6c38" stroke="#14161a" strokeWidth="2" />
            <circle cx="102" cy="24" r="9" fill="#994b21" stroke="#14161a" strokeWidth="2" />
            <circle cx="126" cy="29" r="8.5" fill="#bf6c38" stroke="#14161a" strokeWidth="2" />
            <circle cx="92" cy="36" r="7" fill="#c97942" />
            <circle cx="116" cy="37" r="7" fill="#8c421c" />
            <circle cx="142" cy="36" r="6" fill="#994b21" />
            <circle cx="64" cy="36" r="5.5" fill="#8c421c" />
          </g>
        )}

        {/* Nameplate "Boss" */}
        <rect x="65" y="60" width="80" height="24" rx="12" fill="#f3efe4" stroke="#14161a" strokeWidth="2.5" />
        <text
          x="105"
          y="77"
          textAnchor="middle"
          fill="#14161a"
          fontSize="16"
          fontWeight="800"
          fontFamily="'Segoe UI', system-ui, sans-serif"
        >
          Boss
        </text>
      </svg>
      {canFill && <span className="cat-action-tag">Fill bowl</span>}
    </button>
  );
}

function FoodTin({
  step,
  onOpen,
}: {
  step: CatStep;
  onOpen: () => void;
}) {
  const canOpen = step === 'hungry';
  const isOpen = step !== 'hungry';

  return (
    <button
      type="button"
      className={`cat-obj-btn cat-tin-btn ${canOpen ? 'cat-active' : ''}`}
      onClick={onOpen}
      disabled={!canOpen}
      aria-label={canOpen ? 'Open the tin of cat food' : 'Open tin of cat food'}
    >
      <svg className="cat-tin-svg" viewBox="0 0 154 162" aria-hidden="true">
        <defs>
          <linearGradient id="cat-tin-metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#778296" />
            <stop offset="30%" stopColor="#dce3f0" />
            <stop offset="62%" stopColor="#9aa6ba" />
            <stop offset="100%" stopColor="#525b6e" />
          </linearGradient>
        </defs>

        {/* Floor shadow */}
        <ellipse cx="77" cy="146" rx="54" ry="11" fill="rgb(8 10 16 / 0.45)" />

        {/* Peeled-back metallic lid when open */}
        {isOpen && (
          <g transform="translate(88 18) rotate(-26)">
            <ellipse cx="22" cy="18" rx="34" ry="12" fill="url(#cat-tin-metal)" stroke="#14161a" strokeWidth="3" />
            <ellipse cx="22" cy="18" rx="22" ry="6" fill="none" stroke="#5c6678" strokeWidth="2" />
          </g>
        )}

        {/* Tin cylinder body */}
        <path
          d="M 30 56 L 30 132 C 30 144, 124 144, 124 132 L 124 56 Z"
          fill="url(#cat-tin-metal)"
          stroke="#14161a"
          strokeWidth="3.5"
        />

        {/* Wrap-around paper label */}
        <path
          d="M 30 68 L 30 124 C 30 134, 124 134, 124 124 L 124 68 C 124 78, 30 78, 30 68 Z"
          fill="#f3efe4"
          stroke="#14161a"
          strokeWidth="2.8"
        />
        {/* Accent band on label */}
        <path
          d="M 31 69 C 31 79, 123 79, 123 69 L 123 78 C 123 88, 31 88, 31 78 Z"
          fill="#243a5e"
        />

        {/* Tiny fish emblem */}
        <g transform="translate(65 82)">
          <ellipse cx="14" cy="6" rx="10" ry="5" fill="#e07b2e" stroke="#14161a" strokeWidth="1.8" />
          <path d="M 4 6 L -2 2 L -2 10 Z" fill="#e07b2e" stroke="#14161a" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="18" cy="5" r="1.4" fill="#14161a" />
        </g>

        {/* Label text: Fish (mostly) */}
        <text
          x="77"
          y="108"
          textAnchor="middle"
          fill="#14161a"
          fontSize="16"
          fontWeight="800"
          fontFamily="'Segoe UI', system-ui, sans-serif"
        >
          Fish
        </text>
        <text
          x="77"
          y="122"
          textAnchor="middle"
          fill="#4a5160"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="'Cascadia Mono', Consolas, ui-monospace, monospace"
        >
          (mostly)
        </text>

        {/* Top rim */}
        <ellipse cx="77" cy="56" rx="47" ry="14" fill="url(#cat-tin-metal)" stroke="#14161a" strokeWidth="3.5" />

        {isOpen ? (
          <g>
            <ellipse cx="77" cy="56" rx="40" ry="10.5" fill={step === 'tin_open' ? '#9c4e24' : '#323640'} stroke="#14161a" strokeWidth="2.2" />
            {step === 'tin_open' && (
              <>
                <ellipse cx="68" cy="56" rx="12" ry="4.5" fill="#b86434" />
                <ellipse cx="89" cy="57" rx="11" ry="4" fill="#c77542" />
              </>
            )}
          </g>
        ) : (
          <g>
            <ellipse cx="77" cy="56" rx="37" ry="9" fill="none" stroke="#5f6a7d" strokeWidth="2" />
            {/* Pull ring tab */}
            <circle cx="88" cy="55" r="6" fill="none" stroke="#14161a" strokeWidth="3" />
            <circle cx="88" cy="55" r="6" fill="none" stroke="#e2e8f2" strokeWidth="1.5" />
            <circle cx="77" cy="56" r="3" fill="#4f586b" stroke="#14161a" strokeWidth="1.5" />
          </g>
        )}
      </svg>
      {canOpen && <span className="cat-action-tag">Open tin</span>}
    </button>
  );
}

export function Cat({ state, actions }: CloseUpProps) {
  const { step } = state.cat;

  const handleOpenTin = () => {
    if (step === 'hungry') {
      actions.act('open_tin');
    }
  };

  const handleFillBowl = () => {
    if (step === 'tin_open') {
      actions.act('fill_bowl');
    }
  };

  return (
    <CloseUp title="Cat" backdrop="laundry" onClose={actions.close}>
      <div className={`cat-scene cat-state-${step}`}>
        <div className="cat-workspace">
          <div className="cat-wall" aria-hidden="true">
            <div className="cat-baseboard" />
          </div>
          <div className="cat-floor" aria-hidden="true" />

          <div className="cat-card-wrap">
            <StepCard step={step} />
          </div>

          <div className="cat-stage-items">
            <div className="cat-center-group">
              <GingerCat step={step} />
              <div className="cat-bowl-slot">
                <FoodBowl step={step} onFill={handleFillBowl} />
              </div>
            </div>

            <div className="cat-tin-slot">
              <FoodTin step={step} onOpen={handleOpenTin} />
            </div>
          </div>
        </div>

        <p className="cat-status" aria-live="polite">
          {STATUS_LINES[step]}
        </p>
      </div>
    </CloseUp>
  );
}

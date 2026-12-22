import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import type { GameState } from '../../types/game';
import '../../styles/closeup-bin.css';

type TrashStep = GameState['trash']['step'];
type CardStatus = 'idle' | 'current' | 'done';

const BIN_STEPS = ['Tie', 'Lift', 'Drop'] as const;

const STATUS_LINES: Record<TrashStep, string> = {
  full: 'It is not going to empty itself.',
  tied: 'Lift it out.',
  carrying: 'Now take it to the chute in the laundry room.',
  gone: 'Empty. For now.',
};

function getCardStatus(index: number, step: TrashStep): CardStatus {
  if (step === 'full') return index === 0 ? 'current' : 'idle';
  if (step === 'tied') {
    if (index === 0) return 'done';
    if (index === 1) return 'current';
    return 'idle';
  }
  if (step === 'carrying') {
    return index < 2 ? 'done' : 'current';
  }
  return 'done';
}

function StepCard({ step }: { step: TrashStep }) {
  return (
    <aside className="bin-card" aria-label="Rubbish steps">
      <span className="bin-tape" aria-hidden="true" />
      <p className="bin-card-title">Take out rubbish</p>
      <ol className="bin-card-list">
        {BIN_STEPS.map((label, index) => {
          const status = getCardStatus(index, step);
          return (
            <li key={label} className={`bin-step bin-step-${status}`}>
              <span className="bin-step-box" aria-hidden="true">
                {status === 'done' && (
                  <svg className="bin-step-tick" viewBox="0 0 16 16">
                    <path d="M3 8.5L6.5 12L13.5 4.5" />
                  </svg>
                )}
              </span>
              <span className="bin-step-text">{label}</span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

function PizzaBox() {
  return (
    <g transform="translate(18 296)">
      {/* Floor shadow */}
      <ellipse cx="90" cy="112" rx="86" ry="18" fill="rgb(6 8 14 / 0.45)" />

      {/* Bottom cardboard base */}
      <path
        d="M 16 74 L 154 66 L 174 96 L 34 106 Z"
        fill="#b0814f"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Front cardboard lip */}
      <path
        d="M 16 74 L 34 106 L 34 120 L 16 88 Z"
        fill="#8e6338"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M 34 106 L 174 96 L 174 110 L 34 120 Z"
        fill="#a17242"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Inside grease ring and stray crust */}
      <ellipse cx="96" cy="84" rx="34" ry="11" fill="#8b5e32" opacity="0.65" />
      <path
        d="M 74 86 Q 92 78 110 85"
        fill="none"
        stroke="#d8a258"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Slightly ajar cardboard lid */}
      <path
        d="M 14 58 L 152 46 L 170 76 L 32 90 Z"
        fill="#cfa16d"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M 32 90 L 170 76 L 170 84 L 32 98 Z"
        fill="#b88956"
        stroke="#14161a"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Generic red stamp on lid */}
      <g transform="translate(88 68) rotate(-5)">
        <ellipse cx="0" cy="0" rx="36" ry="11" fill="none" stroke="#b3261e" strokeWidth="2.4" />
        <text
          x="0"
          y="4"
          textAnchor="middle"
          fill="#b3261e"
          fontSize="11"
          fontWeight="700"
          fontFamily="'Cascadia Mono', Consolas, monospace"
        >
          PIZZA
        </text>
      </g>
    </g>
  );
}

function OverflowingRubbish() {
  return (
    <g>
      {/* Loose glowing black bag flaps behind the rubbish */}
      <g className="bin-bag-glow">
        <path
          d="M 218 168 C 202 132, 214 96, 236 86 C 254 78, 266 106, 276 122 L 346 120 C 358 100, 372 78, 392 86 C 412 94, 420 132, 404 168 Z"
          fill="#222732"
          stroke="#ffc857"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M 232 104 C 244 114, 252 128, 258 142 M 388 102 C 376 114, 368 128, 362 142"
          fill="none"
          stroke="#485266"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      {/* Crumpled draft 1 with crossed-out title */}
      <g transform="translate(268 78) rotate(-11)">
        <path
          d="M 8 10 L 58 2 L 74 22 L 64 72 L 10 74 L 0 42 Z"
          fill="#f3efe4"
          stroke="#14161a"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M 10 42 L 34 32 L 62 46" fill="none" stroke="#d4cec0" strokeWidth="2.5" />
        <text
          x="36"
          y="26"
          textAnchor="middle"
          fill="#14161a"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="'Cascadia Mono', Consolas, monospace"
        >
          FINAL v4
        </text>
        <path d="M 12 23 L 62 21" stroke="#b3261e" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M 14 38 L 54 36 M 14 48 L 48 47 M 14 58 L 52 57" stroke="#8c887d" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Noodle packet poking out on the left */}
      <g transform="translate(216 98) rotate(-22)">
        <path
          d="M 4 8 L 56 4 L 62 72 L 8 76 Z"
          fill="#c93a2b"
          stroke="#14161a"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <rect x="10" y="20" width="44" height="22" rx="3" fill="#ffc857" stroke="#14161a" strokeWidth="2" />
        <text
          x="32"
          y="34"
          textAnchor="middle"
          fill="#14161a"
          fontSize="8.5"
          fontWeight="700"
          fontFamily="'Cascadia Mono', Consolas, monospace"
        >
          NOODLES
        </text>
        <path
          d="M 14 54 Q 20 48 26 54 T 38 54 T 50 54"
          fill="none"
          stroke="#f3efe4"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>

      {/* Takeaway coffee cup tilted on the right */}
      <g transform="translate(332 82) rotate(17)">
        <path
          d="M 10 20 L 54 20 L 46 80 L 18 80 Z"
          fill="#f3efe4"
          stroke="#14161a"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Kraft sleeve */}
        <path
          d="M 13 38 L 51 38 L 48 62 L 16 62 Z"
          fill="#c48f5a"
          stroke="#14161a"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Lid */}
        <path
          d="M 6 20 L 58 20 L 54 11 L 10 11 Z"
          fill="#353c4c"
          stroke="#14161a"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <rect x="18" y="6" width="28" height="6" rx="2" fill="#4c5569" stroke="#14161a" strokeWidth="2.2" />
      </g>

      {/* Second crumpled draft ball tucked in front */}
      <g transform="translate(274 128) rotate(8)">
        <path
          d="M 10 14 L 30 4 L 54 12 L 58 34 L 38 46 L 12 40 Z"
          fill="#eae4d5"
          stroke="#14161a"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M 18 22 L 46 20" stroke="#b3261e" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M 16 30 L 42 32" stroke="#8c887d" strokeWidth="2" strokeLinecap="round" />
      </g>
    </g>
  );
}

function OverflowingFront() {
  return (
    <g>
      {/* Front loose bag lip overlapping rim */}
      <path
        d="M 210 168 C 234 184, 272 186, 310 188 C 348 186, 386 184, 410 168 C 400 192, 366 202, 310 202 C 254 202, 220 192, 210 168 Z"
        fill="#1e222c"
        stroke="#ffc857"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Banana peel draped over the front-right rim */}
      <g transform="translate(324 148)">
        <path
          d="M 28 12 C 12 10, -2 24, 6 38 C 16 30, 26 24, 34 22 Z"
          fill="#e2ad24"
          stroke="#14161a"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M 32 10 C 48 16, 62 34, 54 58 C 44 48, 38 34, 30 22 Z"
          fill="#f7ca44"
          stroke="#14161a"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M 30 14 C 34 32, 24 48, 12 56 C 14 42, 20 30, 26 18 Z"
          fill="#f4c236"
          stroke="#14161a"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M 27 14 L 31 3 L 36 4 L 33 14 Z"
          fill="#5c4223"
          stroke="#14161a"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

function TiedBag() {
  return (
    <g className="bin-bag-glow">
      {/* Tied bunny-ear knot at top */}
      <path
        d="M 304 82 C 284 54, 262 60, 266 78 C 270 92, 290 92, 304 90 Z"
        fill="#262b38"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M 316 82 C 336 54, 358 60, 354 78 C 350 92, 330 92, 316 90 Z"
        fill="#2f3646"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Knot center */}
      <ellipse cx="310" cy="88" rx="16" ry="10" fill="#1d212b" stroke="#14161a" strokeWidth="3" />

      {/* Bulging tied bag body */}
      <path
        d="M 296 94 C 242 104, 208 136, 212 172 C 216 192, 262 200, 310 200 C 358 200, 404 192, 408 172 C 412 136, 378 104, 324 94 Z"
        fill="url(#bin-bag-grad)"
        stroke="#ffc857"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Creases and glossy bag highlights */}
      <path
        d="M 294 106 C 276 126, 262 152, 258 178 M 326 106 C 344 128, 356 154, 360 176"
        fill="none"
        stroke="#14161a"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M 264 124 C 244 138, 236 154, 238 168"
        fill="none"
        stroke="rgb(243 239 228 / 0.24)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 348 122 C 366 134, 376 148, 378 162"
        fill="none"
        stroke="rgb(243 239 228 / 0.14)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>
  );
}

function CleanLiner() {
  return (
    <g>
      {/* Clean new black liner inside the rim */}
      <ellipse cx="310" cy="166" rx="94" ry="26" fill="#202530" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="310" cy="168" rx="82" ry="19" fill="#171b24" />
      {/* Clean sparkles */}
      <path className="bin-sparkle" d="M 254 128 L 257 136 L 265 139 L 257 142 L 254 150 L 251 142 L 243 139 L 251 136 Z" />
      <path className="bin-sparkle bin-sparkle-2" d="M 366 118 L 368 124 L 374 126 L 368 128 L 366 134 L 364 128 L 358 126 L 364 124 Z" />
      <path className="bin-sparkle bin-sparkle-3" d="M 318 104 L 320 109 L 325 111 L 320 113 L 318 118 L 316 113 L 311 111 L 316 109 Z" />
    </g>
  );
}

function CleanLinerCuff() {
  return (
    <path
      d="M 206 168 C 224 190, 266 198, 310 198 C 354 198, 396 190, 414 168 L 412 184 C 392 204, 352 212, 310 212 C 268 212, 228 204, 208 184 Z"
      fill="#262d3b"
      stroke="#14161a"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
  );
}

function Flies({ count }: { count: number }) {
  return (
    <g aria-hidden="true">
      <g className="bin-fly bin-fly-1" transform="translate(214 66)">
        <ellipse cx="-4" cy="-4" rx="4.5" ry="2.2" fill="rgb(243 239 228 / 0.72)" transform="rotate(-24 -4 -4)" />
        <ellipse cx="4" cy="-4" rx="4.5" ry="2.2" fill="rgb(243 239 228 / 0.72)" transform="rotate(24 4 -4)" />
        <ellipse cx="0" cy="0" rx="4" ry="2.8" fill="#14161a" />
      </g>
      <g className="bin-fly bin-fly-2" transform="translate(402 74)">
        <ellipse cx="-4" cy="-4" rx="4.5" ry="2.2" fill="rgb(243 239 228 / 0.72)" transform="rotate(-24 -4 -4)" />
        <ellipse cx="4" cy="-4" rx="4.5" ry="2.2" fill="rgb(243 239 228 / 0.72)" transform="rotate(24 4 -4)" />
        <ellipse cx="0" cy="0" rx="4" ry="2.8" fill="#14161a" />
      </g>
      {count >= 3 && (
        <g className="bin-fly bin-fly-3" transform="translate(310 46)">
          <ellipse cx="-3.5" cy="-3.5" rx="4" ry="2" fill="rgb(243 239 228 / 0.72)" transform="rotate(-22 -3.5 -3.5)" />
          <ellipse cx="3.5" cy="-3.5" rx="4" ry="2" fill="rgb(243 239 228 / 0.72)" transform="rotate(22 3.5 -3.5)" />
          <ellipse cx="0" cy="0" rx="3.6" ry="2.5" fill="#14161a" />
        </g>
      )}
    </g>
  );
}

function BinIllustration({ step }: { step: TrashStep }) {
  const isFull = step === 'full';
  const isTied = step === 'tied';
  const isEmpty = step === 'carrying' || step === 'gone';

  return (
    <svg className="bin-art-svg" viewBox="0 0 620 450" aria-hidden="true">
      <defs>
        <linearGradient id="bin-steel-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#586378" />
          <stop offset="22%" stopColor="#d4dce9" />
          <stop offset="46%" stopColor="#9aa7bd" />
          <stop offset="78%" stopColor="#657187" />
          <stop offset="100%" stopColor="#3c4454" />
        </linearGradient>
        <linearGradient id="bin-steel-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7a869c" />
          <stop offset="30%" stopColor="#edf2fa" />
          <stop offset="65%" stopColor="#9ca9bf" />
          <stop offset="100%" stopColor="#4f596c" />
        </linearGradient>
        <linearGradient id="bin-bag-grad" x1="0.2" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#3a4254" />
          <stop offset="45%" stopColor="#232834" />
          <stop offset="100%" stopColor="#14171f" />
        </linearGradient>
      </defs>

      {/* Empty pizza box beside the bin when rubbish is overflowing */}
      {isFull && <PizzaBox />}

      {/* Ground shadow beneath the pedal bin */}
      <ellipse cx="310" cy="408" rx="126" ry="26" fill="rgb(6 8 14 / 0.56)" />

      {/* Open hinged steel lid tilted back behind the rim */}
      <g>
        <ellipse cx="310" cy="118" rx="92" ry="42" fill="#59647a" stroke="#14161a" strokeWidth="3.2" />
        <ellipse cx="310" cy="122" rx="80" ry="34" fill="#353d4d" stroke="#14161a" strokeWidth="2.4" />
        <rect x="294" y="142" width="32" height="16" rx="4" fill="#2b313e" stroke="#14161a" strokeWidth="2.5" />
      </g>

      {/* Back rim of the bin */}
      <ellipse cx="310" cy="166" rx="106" ry="30" fill="url(#bin-steel-rim)" stroke="#14161a" strokeWidth="3.2" />
      <ellipse cx="310" cy="166" rx="94" ry="24" fill="#1b202b" stroke="#14161a" strokeWidth="2.6" />

      {/* Bin contents by state */}
      {isFull && <OverflowingRubbish />}
      {isTied && <TiedBag />}
      {isEmpty && <CleanLiner />}

      {/* Main cylindrical steel pedal bin body */}
      <path
        d="M 206 168 L 218 390 C 218 412, 402 412, 402 390 L 414 168 C 392 190, 354 198, 310 198 C 266 198, 228 190, 206 168 Z"
        fill="url(#bin-steel-body)"
        stroke="#14161a"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />

      {/* Specular vertical highlight on steel body */}
      <path
        d="M 244 196 L 252 384"
        stroke="rgb(255 255 255 / 0.36)"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M 266 199 L 272 386"
        stroke="rgb(255 255 255 / 0.16)"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Subtle horizontal steel seam bands */}
      <path
        d="M 212 246 C 242 262, 378 262, 408 246"
        fill="none"
        stroke="rgb(20 22 26 / 0.24)"
        strokeWidth="2.5"
      />
      <path
        d="M 216 346 C 244 362, 376 362, 404 346"
        fill="none"
        stroke="rgb(20 22 26 / 0.24)"
        strokeWidth="2.5"
      />

      {/* Dark base bumper */}
      <path
        d="M 217 374 C 244 392, 376 392, 403 374 L 402 390 C 402 412, 218 412, 218 390 Z"
        fill="#242934"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Foot pedal recess and ribbed pedal */}
      <rect x="278" y="376" width="64" height="24" rx="8" fill="#14161a" />
      <path
        d="M 284 392 L 336 392 L 344 412 C 345 416, 342 420, 337 420 L 283 420 C 278 420, 275 416, 276 412 Z"
        fill="#b8c3d6"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M 290 400 L 330 400 M 288 407 L 332 407 M 287 413 L 333 413"
        stroke="#4a5366"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Front steel rim lip */}
      <path
        d="M 204 166 C 220 190, 262 200, 310 200 C 358 200, 400 190, 416 166 C 402 182, 360 192, 310 192 C 260 192, 218 182, 204 166 Z"
        fill="url(#bin-steel-rim)"
        stroke="#14161a"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* Foreground bag rim overlaps */}
      {isFull && <OverflowingFront />}
      {isEmpty && <CleanLinerCuff />}

      {/* Circling flies when rubbish is still in the bin */}
      {isFull && <Flies count={3} />}
      {isTied && <Flies count={2} />}
    </svg>
  );
}

export function Bin({ state, actions }: CloseUpProps) {
  const { step } = state.trash;

  const handleTie = () => {
    if (step === 'full') {
      actions.act('tie_bag');
    }
  };

  const handleTake = () => {
    if (step === 'tied') {
      actions.act('take_bag');
    }
  };

  return (
    <CloseUp title="Kitchen bin" backdrop="kitchen" onClose={actions.close}>
      <div className={`bin-scene bin-step-${step}`}>
        <div className="bin-workspace">
          <div className="bin-floor" aria-hidden="true" />

          <StepCard step={step} />

          <div className="bin-stage-wrap">
            <BinIllustration step={step} />

            {step === 'full' && (
              <button
                type="button"
                className="bin-action-btn bin-tie-btn"
                onClick={handleTie}
                aria-label="Tie the rubbish bag"
              >
                <span className="bin-action-tag">Tie bag</span>
              </button>
            )}

            {step === 'tied' && (
              <button
                type="button"
                className="bin-action-btn bin-lift-btn"
                onClick={handleTake}
                aria-label="Lift out the tied rubbish bag"
              >
                <span className="bin-action-tag">Lift bag</span>
              </button>
            )}
          </div>
        </div>

        <p className="bin-status" aria-live="polite">
          {STATUS_LINES[step]}
        </p>
      </div>
    </CloseUp>
  );
}

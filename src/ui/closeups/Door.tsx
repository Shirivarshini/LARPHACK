import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import '../../styles/closeup-door.css';

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function CoatHook() {
  return (
    <div className="door-hook" aria-hidden="true">
      <svg className="door-hook-svg" viewBox="0 0 112 164">
        <rect x="8" y="14" width="96" height="22" rx="6" fill="#5c3926" stroke="#14161a" strokeWidth="3.5" />
        <circle cx="20" cy="25" r="3" fill="#2a1911" />
        <circle cx="92" cy="25" r="3" fill="#2a1911" />
        <path
          d="M 36 28 L 36 48 C 36 56, 46 56, 46 47"
          fill="none"
          stroke="#d9a441"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 76 28 L 76 48 C 76 56, 86 56, 86 47"
          fill="none"
          stroke="#d9a441"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 30 40 C 20 56, 20 112, 26 146 L 44 142 C 42 108, 44 68, 45 48 Z"
          fill="#2d4366"
          stroke="#14161a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M 37 42 C 48 64, 52 106, 48 136 L 62 132 C 62 96, 56 58, 44 39 Z"
          fill="#3a5682"
          stroke="#14161a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M 27 118 L 43 116 M 27 128 L 43 126" stroke="#ffc857" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="80" cy="60" r="8" fill="none" stroke="#d9a441" strokeWidth="3.2" />
        <path
          d="M 78 68 L 74 90 L 82 90 L 82 83 L 86 83 L 86 77 L 82 77 L 82 68 Z"
          fill="#c49032"
          stroke="#14161a"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function KnockMarks() {
  return (
    <>
      <svg className="door-marks door-marks-left" viewBox="0 0 44 96" aria-hidden="true">
        <path d="M 36 16 C 18 22, 12 32, 10 42" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M 32 48 L 6 48" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M 36 80 C 18 74, 12 64, 10 54" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <svg className="door-marks door-marks-right" viewBox="0 0 44 96" aria-hidden="true">
        <path d="M 8 16 C 26 22, 32 32, 34 42" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M 12 48 L 38 48" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M 8 80 C 26 74, 32 64, 34 54" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </>
  );
}

function Peephole({ knocking, left }: { knocking: boolean; left: number }) {
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  const clamped = clamp01(left);
  const dashOffset = circumference * (1 - clamped);
  const urgent = knocking && clamped < 0.28;

  return (
    <div className={`door-peephole ${knocking ? 'door-peephole-active' : ''} ${urgent ? 'door-peephole-urgent' : ''}`}>
      <svg className="door-peephole-svg" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <radialGradient id="door-lens-quiet" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#354059" />
            <stop offset="65%" stopColor="#171d2c" />
            <stop offset="100%" stopColor="#0b0e17" />
          </radialGradient>
          <radialGradient id="door-lens-lit" cx="50%" cy="42%" r="58%">
            <stop offset="0%" stopColor="#ffe4a1" />
            <stop offset="58%" stopColor="#d4893b" />
            <stop offset="100%" stopColor="#4f2c1a" />
          </radialGradient>
          <filter id="door-peep-blur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4.4" />
          </filter>
          <clipPath id="door-lens-clip">
            <circle cx="50" cy="50" r="24" />
          </clipPath>
        </defs>

        {knocking && (
          <>
            <circle cx="50" cy="50" r={radius} fill="none" stroke="rgb(243 239 228 / 0.16)" strokeWidth="6" />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              className="door-timer-ring"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 50 50)"
            />
          </>
        )}

        <circle cx="50" cy="50" r="32" fill="#c9953b" stroke="#14161a" strokeWidth="3.5" />
        <circle cx="50" cy="50" r="27" fill="#8f6321" stroke="#14161a" strokeWidth="2.5" />
        <circle cx="50" cy="50" r="24" fill={knocking ? 'url(#door-lens-lit)' : 'url(#door-lens-quiet)'} />

        {knocking && (
          <g clipPath="url(#door-lens-clip)" filter="url(#door-peep-blur)" className="door-silhouette">
            <ellipse cx="50" cy="43" rx="10" ry="12" fill="#181214" opacity="0.78" />
            <ellipse cx="50" cy="68" rx="20" ry="14" fill="#181214" opacity="0.82" />
          </g>
        )}

        <path
          d="M 38 40 A 16 16 0 0 1 56 32"
          fill="none"
          stroke="rgb(255 255 255 / 0.42)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function DoorChain({ open }: { open: boolean }) {
  return (
    <svg
      className={`door-chain ${open ? 'door-chain-open' : ''}`}
      viewBox="0 0 120 48"
      aria-hidden="true"
    >
      <rect x="6" y="10" width="16" height="26" rx="4" fill="#c9953b" stroke="#14161a" strokeWidth="3" />
      {open ? (
        <path
          d="M 18 22 C 26 36, 20 44, 14 45"
          fill="none"
          stroke="#e3b659"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="6 4"
        />
      ) : (
        <>
          <rect x="52" y="14" width="60" height="16" rx="7" fill="#c9953b" stroke="#14161a" strokeWidth="3" />
          <line x1="62" y1="22" x2="102" y2="22" stroke="#14161a" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M 18 22 Q 44 40 66 22"
            fill="none"
            stroke="#14161a"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 18 22 Q 44 40 66 22"
            fill="none"
            stroke="#e3b659"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="6 4"
          />
          <circle cx="66" cy="22" r="5" fill="#f3d285" stroke="#14161a" strokeWidth="2.5" />
        </>
      )}
    </svg>
  );
}

function BrassHandle({ canOpen, onOpen }: { canOpen: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      className={`door-handle-btn ${canOpen ? 'door-handle-active' : ''}`}
      onClick={onOpen}
      disabled={!canOpen}
      aria-label={canOpen ? 'Open the door' : 'Door handle'}
    >
      <svg className="door-handle-svg" viewBox="0 0 112 128" aria-hidden="true">
        <defs>
          <linearGradient id="door-brass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe49e" />
            <stop offset="48%" stopColor="#d9a13b" />
            <stop offset="100%" stopColor="#8f611b" />
          </linearGradient>
        </defs>
        <rect x="44" y="12" width="44" height="104" rx="18" fill="url(#door-brass)" stroke="#14161a" strokeWidth="4" />
        <circle cx="66" cy="25" r="3.5" fill="#6b4612" />
        <circle cx="66" cy="103" r="3.5" fill="#6b4612" />
        <circle cx="66" cy="82" r="7" fill="#231c18" stroke="#14161a" strokeWidth="2" />
        <path d="M 63 85 L 69 85 L 70 96 L 62 96 Z" fill="#231c18" />
        <circle cx="66" cy="52" r="14" fill="#b37f27" stroke="#14161a" strokeWidth="3.5" />
        <path
          d="M 66 44 L 16 44 C 8 44, 8 60, 16 60 L 66 60 C 75 60, 75 44, 66 44 Z"
          fill="url(#door-brass)"
          stroke="#14161a"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <line x1="20" y1="49" x2="58" y2="49" stroke="rgb(255 255 255 / 0.55)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {canOpen && <span className="door-handle-label">Open the door</span>}
    </button>
  );
}

function NeighbourArt() {
  return (
    <svg className="door-visitor-svg" viewBox="0 0 260 320" aria-hidden="true">
      <defs>
        <linearGradient id="door-cardigan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cf6f3e" />
          <stop offset="100%" stopColor="#9d4822" />
        </linearGradient>
      </defs>

      <circle cx="130" cy="56" r="24" fill="#d8d6d0" stroke="#14161a" strokeWidth="4" />
      <path
        d="M 88 106 C 88 64, 172 64, 172 106 C 172 126, 164 134, 158 138 L 102 138 C 96 134, 88 126, 88 106 Z"
        fill="#e2e0da"
        stroke="#14161a"
        strokeWidth="4"
      />

      <ellipse cx="130" cy="116" rx="34" ry="38" fill="#f2c4a2" stroke="#14161a" strokeWidth="4" />
      <path d="M 98 100 C 110 86, 150 86, 162 100" fill="none" stroke="#d8d6d0" strokeWidth="10" strokeLinecap="round" />

      <circle cx="116" cy="116" r="11" fill="rgb(255 255 255 / 0.28)" stroke="#14161a" strokeWidth="3" />
      <circle cx="144" cy="116" r="11" fill="rgb(255 255 255 / 0.28)" stroke="#14161a" strokeWidth="3" />
      <line x1="127" y1="116" x2="133" y2="116" stroke="#14161a" strokeWidth="3" />
      <path d="M 111 116 Q 116 111 121 116" fill="none" stroke="#14161a" strokeWidth="3" strokeLinecap="round" />
      <path d="M 139 116 Q 144 111 149 116" fill="none" stroke="#14161a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="107" cy="127" r="5" fill="#e58c78" opacity="0.5" />
      <circle cx="153" cy="127" r="5" fill="#e58c78" opacity="0.5" />
      <path d="M 120 133 Q 130 142 140 133" fill="none" stroke="#14161a" strokeWidth="3.2" strokeLinecap="round" />

      <rect x="120" y="148" width="20" height="22" rx="8" fill="#e8b691" stroke="#14161a" strokeWidth="4" />

      <path
        d="M 60 318 L 68 206 C 72 174, 96 164, 130 164 C 164 164, 188 174, 192 206 L 200 318 Z"
        fill="url(#door-cardigan)"
        stroke="#14161a"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M 112 166 L 130 206 L 148 166 Z" fill="#f3efe4" stroke="#14161a" strokeWidth="3.5" strokeLinejoin="round" />

      <path
        d="M 68 214 C 52 240, 56 268, 84 268 L 100 264"
        fill="none"
        stroke="#b85b2f"
        strokeWidth="24"
        strokeLinecap="round"
      />
      <path
        d="M 68 214 C 52 240, 56 268, 84 268 L 100 264"
        fill="none"
        stroke="#14161a"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M 192 214 C 208 240, 204 268, 176 268 L 160 264"
        fill="none"
        stroke="#b85b2f"
        strokeWidth="24"
        strokeLinecap="round"
      />
      <path
        d="M 192 214 C 208 240, 204 268, 176 268 L 160 264"
        fill="none"
        stroke="#14161a"
        strokeWidth="4"
        strokeLinecap="round"
      />

      <g className="door-dish-steam">
        <path d="M 110 210 Q 104 196 112 184" fill="none" stroke="#f3efe4" strokeWidth="4" strokeLinecap="round" />
        <path d="M 130 206 Q 136 190 128 176" fill="none" stroke="#f3efe4" strokeWidth="4" strokeLinecap="round" />
        <path d="M 150 210 Q 156 196 148 184" fill="none" stroke="#f3efe4" strokeWidth="4" strokeLinecap="round" />
      </g>

      <rect x="74" y="246" width="112" height="44" rx="14" fill="#f3efe4" stroke="#14161a" strokeWidth="4" />
      <rect x="64" y="252" width="14" height="10" rx="5" fill="#d9a13b" stroke="#14161a" strokeWidth="3" />
      <rect x="182" y="252" width="14" height="10" rx="5" fill="#d9a13b" stroke="#14161a" strokeWidth="3" />
      <path
        d="M 78 246 C 84 218, 176 218, 182 246 Z"
        fill="#ffc857"
        stroke="#14161a"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="130" cy="218" r="8" fill="#d9a13b" stroke="#14161a" strokeWidth="3.5" />

      <ellipse cx="86" cy="264" rx="14" ry="11" fill="#f2c4a2" stroke="#14161a" strokeWidth="3.5" />
      <ellipse cx="174" cy="264" rx="14" ry="11" fill="#f2c4a2" stroke="#14161a" strokeWidth="3.5" />
    </svg>
  );
}

function FlatmateArt() {
  return (
    <svg className="door-visitor-svg" viewBox="0 0 260 320" aria-hidden="true">
      <path
        d="M 88 106 C 84 62, 118 46, 148 54 C 168 60, 176 80, 172 108 L 160 116 L 96 116 Z"
        fill="#23222b"
        stroke="#14161a"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M 102 64 L 116 50 L 122 66 L 144 48 L 148 66 L 164 62" fill="#23222b" stroke="#14161a" strokeWidth="3.5" strokeLinejoin="round" />

      <ellipse cx="130" cy="112" rx="33" ry="37" fill="#e8ba96" stroke="#14161a" strokeWidth="4" />
      <path d="M 97 96 C 110 78, 146 76, 163 96 C 154 88, 118 88, 97 96 Z" fill="#23222b" stroke="#14161a" strokeWidth="3" />

      <path d="M 108 104 L 122 106" stroke="#14161a" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 138 106 L 152 102" stroke="#14161a" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="116" cy="115" r="3.5" fill="#14161a" />
      <circle cx="144" cy="115" r="3.5" fill="#14161a" />
      <path d="M 120 132 Q 134 138 145 128" fill="none" stroke="#14161a" strokeWidth="3.2" strokeLinecap="round" />

      <rect x="120" y="144" width="20" height="22" rx="8" fill="#dba984" stroke="#14161a" strokeWidth="4" />

      <path
        d="M 56 318 L 66 202 C 70 170, 96 158, 130 158 C 164 158, 190 170, 194 202 L 204 318 Z"
        fill="#2b3852"
        stroke="#14161a"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M 94 166 C 102 186, 158 186, 166 166 C 156 156, 104 156, 94 166 Z"
        fill="#202a3f"
        stroke="#14161a"
        strokeWidth="3.5"
      />
      <line x1="116" y1="180" x2="112" y2="232" stroke="#f3efe4" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="144" y1="180" x2="148" y2="232" stroke="#f3efe4" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 90 276 L 170 276 L 178 318 L 82 318 Z" fill="#222d42" stroke="#14161a" strokeWidth="3.5" />

      <path
        d="M 184 204 C 206 218, 212 200, 206 174"
        fill="none"
        stroke="#2b3852"
        strokeWidth="26"
        strokeLinecap="round"
      />
      <path
        d="M 184 204 C 206 218, 212 200, 206 174"
        fill="none"
        stroke="#14161a"
        strokeWidth="4"
        strokeLinecap="round"
      />

      <g className="door-charger-swing">
        <path
          d="M 206 184 C 228 214, 186 240, 214 274 C 224 286, 212 298, 202 302"
          fill="none"
          stroke="#14161a"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M 206 184 C 228 214, 186 240, 214 274 C 224 286, 212 298, 202 302"
          fill="none"
          stroke="#424b5e"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect x="193" y="294" width="12" height="16" rx="3" fill="#f3efe4" stroke="#14161a" strokeWidth="2.8" />
        <line x1="196" y1="310" x2="196" y2="317" stroke="#c9953b" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="202" y1="310" x2="202" y2="317" stroke="#c9953b" strokeWidth="2.5" strokeLinecap="round" />

        <rect x="186" y="142" width="38" height="44" rx="8" fill="#f3efe4" stroke="#14161a" strokeWidth="3.5" />
        <circle cx="205" cy="158" r="3" fill="#ffc857" />
        <rect x="196" y="172" width="18" height="5" rx="2.5" fill="#cfd6e2" />
      </g>

      <ellipse cx="204" cy="170" rx="14" ry="12" fill="#e8ba96" stroke="#14161a" strokeWidth="3.5" />
    </svg>
  );
}

export function Door({ state, actions }: CloseUpProps) {
  const visitor = state.visitor;
  const isOpen = visitor !== null;
  const isKnocking = Boolean(state.knock && !isOpen);
  const knockLeft = state.knock ? clamp01(state.knock.left) : 0;

  const sceneClass = [
    'door-scene',
    isOpen ? 'door-open' : 'door-shut',
    isKnocking ? 'door-knocking' : '',
    visitor ? `door-visitor-${visitor}` : '',
  ].filter(Boolean).join(' ');

  return (
    <CloseUp title="Front door" backdrop="wall" onClose={actions.close}>
      <div className={sceneClass}>
        <div className="door-room">
          <div className="door-wall-left">
            <CoatHook />
          </div>

          <div className="door-entry">
            {isKnocking && <KnockMarks />}

            <div className="door-casing">
              <div className="door-opening">
                {isOpen ? (
                  <div className="door-hallway">
                    <div className="door-hallway-glow" aria-hidden="true" />
                    <div className="door-hallway-trim" aria-hidden="true" />
                    <div className="door-hallway-floor" aria-hidden="true" />

                    <div className="door-ajar-leaf" aria-hidden="true">
                      <span className="door-ajar-panel" />
                      <span className="door-ajar-panel" />
                      <span className="door-ajar-edge" />
                    </div>

                    <DoorChain open />

                    <div className="door-visitor">
                      {visitor === 'neighbour' ? <NeighbourArt /> : <FlatmateArt />}
                    </div>

                    <div className="door-speech-wrap">
                      <div className="door-bubble" role="status" aria-live="polite">
                        <p>
                          {visitor === 'neighbour'
                            ? 'I made far too much. Eat.'
                            : 'Borrowing this. Two minutes, promise.'}
                        </p>
                      </div>
                      <p className={`door-note ${visitor === 'neighbour' ? 'door-note-good' : 'door-note-warn'}`}>
                        {visitor === 'neighbour' ? '+30 food' : 'Charger gone for a bit'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className={`door-leaf ${isKnocking ? 'door-jolting' : ''}`}>
                    <div className="door-panel door-panel-top">
                      <Peephole knocking={isKnocking} left={knockLeft} />
                    </div>

                    <div className="door-mid-hardware">
                      <DoorChain open={false} />
                      <BrassHandle
                        canOpen={isKnocking}
                        onOpen={() => {
                          if (isKnocking) actions.act('answer_door');
                        }}
                      />
                    </div>

                    <div className="door-panel door-panel-bottom" />
                  </div>
                )}
              </div>
            </div>

            <div className="door-threshold" aria-hidden="true" />
            <div className="door-mat" aria-hidden="true">
              <span className="door-mat-border" />
            </div>
          </div>

          <div className="door-baseboard" aria-hidden="true" />
        </div>

        {!isOpen && !isKnocking && (
          <p className="door-status" aria-live="polite">
            Nobody there.
          </p>
        )}
      </div>
    </CloseUp>
  );
}

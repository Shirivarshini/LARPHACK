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

function HandPrint({ x, y, rotate = 0 }: { x: number; y: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} opacity="0.82">
      <ellipse cx="0" cy="3" rx="7" ry="6.5" fill="#d9382e" />
      <line x1="-6" y1="2" x2="-10" y2="-4" stroke="#d9382e" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="-3.5" y1="-1" x2="-5" y2="-10" stroke="#d9382e" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="0" y1="-2" x2="0" y2="-11" stroke="#d9382e" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="3.5" y1="-1" x2="5" y2="-10" stroke="#d9382e" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="6.5" y1="1" x2="9" y2="-6" stroke="#d9382e" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
}

function SilhouetteArt() {
  return (
    <svg className="door-visitor-svg door-silhouette-svg" viewBox="0 0 260 320" aria-hidden="true">
      <path
        d="M 96 104 C 96 66, 164 66, 164 104 C 164 128, 152 142, 130 142 C 108 142, 96 128, 96 104 Z"
        fill="#080b12"
        stroke="rgb(255 200 87 / 0.34)"
        strokeWidth="3"
      />
      <rect x="118" y="138" width="24" height="20" fill="#080b12" />
      <path
        d="M 52 320 L 64 196 C 68 162, 96 150, 130 150 C 164 150, 192 162, 196 196 L 208 320 Z"
        fill="#080b12"
        stroke="rgb(255 200 87 / 0.3)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M 68 206 C 58 232, 66 254, 92 256 L 168 256 C 194 254, 202 232, 192 206"
        fill="none"
        stroke="#080b12"
        strokeWidth="24"
        strokeLinecap="round"
      />
      <path
        d="M 90 218 C 96 206, 164 206, 170 218 L 178 268 C 178 278, 168 286, 156 286 L 104 286 C 92 286, 82 278, 82 268 Z"
        fill="#05070c"
        stroke="rgb(255 200 87 / 0.22)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SlapPrompt({ slapTime, onSlap }: { slapTime: number; onSlap: () => void }) {
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const clamped = clamp01(slapTime);
  const dashOffset = circumference * (1 - clamped);

  return (
    <div className="door-slap-overlay">
      <p className="door-question">Friend or thief?</p>

      <div className="door-slap-ring-wrap">
        <svg className="door-slap-ring-svg" viewBox="0 0 164 164" aria-hidden="true">
          <circle cx="82" cy="82" r={radius} fill="none" stroke="rgb(243 239 228 / 0.2)" strokeWidth="8" />
          <circle
            cx="82"
            cy="82"
            r={radius}
            fill="none"
            className="door-slap-ring"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 82 82)"
          />
        </svg>

        <button type="button" className="door-slap-btn" onClick={onSlap}>
          <svg className="door-slap-hand" viewBox="0 0 64 64" aria-hidden="true">
            <path
              d="M 20 35 L 14 23 C 12.5 20, 16 17, 19 20 L 24 27 L 23 12 C 23 8.5, 28 8.5, 28.5 12 L 30 25 L 32 9 C 32.5 5.5, 37.5 5.5, 37.5 9.5 L 37 25 L 41 12 C 42 8.5, 47 10, 46 13.5 L 42 28 L 47 21 C 49.5 18, 53.5 20.5, 51 24 L 44 37 C 43 46, 38 54, 30 54 C 22 54, 18 47, 18 39 Z"
              fill="var(--paper)"
              stroke="var(--ink)"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </svg>
          <span className="door-slap-row">
            <span className="door-slap-label">Slap!</span>
            <kbd className="door-slap-key">F</kbd>
          </span>
        </button>
      </div>

      <p className="door-wait-hint">or wait and see</p>
    </div>
  );
}

function SlapBurst() {
  return (
    <div className="door-slap-burst" aria-hidden="true">
      <svg className="door-slap-burst-svg" viewBox="0 0 132 96">
        <polygon
          points="66,6 78,24 102,14 96,36 122,42 100,56 112,78 86,72 78,90 62,74 42,86 44,64 18,62 34,46 16,28 42,32 48,12"
          fill="#ffc857"
          stroke="#14161a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <text
          x="66"
          y="55"
          textAnchor="middle"
          fill="#b3261e"
          stroke="#14161a"
          strokeWidth="1.2"
          fontFamily="'Segoe UI', system-ui, sans-serif"
          fontWeight="900"
          fontSize="21"
        >
          SLAP!
        </text>
        <path d="M 16 12 L 19 20 L 27 23 L 19 26 L 16 34 L 13 26 L 5 23 L 13 20 Z" fill="#f3efe4" stroke="#14161a" strokeWidth="2" />
        <path d="M 116 10 L 118 16 L 124 18 L 118 20 L 116 26 L 114 20 L 108 18 L 114 16 Z" fill="#ff9a8f" stroke="#14161a" strokeWidth="2" />
        <path d="M 114 70 L 116 76 L 122 78 L 116 80 L 114 86 L 112 80 L 106 78 L 112 76 Z" fill="#f3efe4" stroke="#14161a" strokeWidth="2" />
      </svg>
    </div>
  );
}

function NeighbourArt({ slapped }: { slapped: boolean }) {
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

      {slapped && <HandPrint x={148} y={125} rotate={18} />}

      <g transform={slapped ? 'translate(4 3) rotate(16 130 116)' : undefined}>
        <circle cx="116" cy="116" r="11" fill="rgb(255 255 255 / 0.28)" stroke="#14161a" strokeWidth="3" />
        <circle cx="144" cy="116" r="11" fill="rgb(255 255 255 / 0.28)" stroke="#14161a" strokeWidth="3" />
        <line x1="127" y1="116" x2="133" y2="116" stroke="#14161a" strokeWidth="3" />
      </g>

      {slapped ? (
        <>
          <circle cx="116" cy="115" r="4" fill="#14161a" />
          <circle cx="144" cy="115" r="4" fill="#14161a" />
          <path d="M 107 103 L 122 101" stroke="#14161a" strokeWidth="3" strokeLinecap="round" />
          <path d="M 138 101 L 153 103" stroke="#14161a" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="130" cy="135" rx="7" ry="8.5" fill="#14161a" />
        </>
      ) : (
        <>
          <path d="M 111 116 Q 116 111 121 116" fill="none" stroke="#14161a" strokeWidth="3" strokeLinecap="round" />
          <path d="M 139 116 Q 144 111 149 116" fill="none" stroke="#14161a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="107" cy="127" r="5" fill="#e58c78" opacity="0.5" />
          <circle cx="153" cy="127" r="5" fill="#e58c78" opacity="0.5" />
          <path d="M 120 133 Q 130 142 140 133" fill="none" stroke="#14161a" strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}

      <rect x="120" y="148" width="20" height="22" rx="8" fill="#e8b691" stroke="#14161a" strokeWidth="4" />

      <path
        d="M 60 318 L 68 206 C 72 174, 96 164, 130 164 C 164 164, 188 174, 192 206 L 200 318 Z"
        fill="url(#door-cardigan)"
        stroke="#14161a"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M 112 166 L 130 206 L 148 166 Z" fill="#f3efe4" stroke="#14161a" strokeWidth="3.5" strokeLinejoin="round" />

      {slapped ? (
        <>
          <path
            d="M 68 214 C 52 200, 62 174, 88 176"
            fill="none"
            stroke="#b85b2f"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            d="M 68 214 C 52 200, 62 174, 88 176"
            fill="none"
            stroke="#14161a"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <ellipse cx="90" cy="174" rx="12" ry="11" fill="#f2c4a2" stroke="#14161a" strokeWidth="3.5" />

          <path
            d="M 192 214 C 208 200, 198 174, 172 176"
            fill="none"
            stroke="#b85b2f"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            d="M 192 214 C 208 200, 198 174, 172 176"
            fill="none"
            stroke="#14161a"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <ellipse cx="170" cy="174" rx="12" ry="11" fill="#f2c4a2" stroke="#14161a" strokeWidth="3.5" />

          <g>
            <ellipse cx="128" cy="304" rx="88" ry="14" fill="#d97236" stroke="#14161a" strokeWidth="3.5" />
            <path d="M 64 304 Q 90 294 114 306 Q 142 296 174 306 Q 192 298 206 305" fill="none" stroke="#ffc857" strokeWidth="5" strokeLinecap="round" />
            <circle cx="78" cy="306" r="5" fill="#7fd48a" stroke="#14161a" strokeWidth="2" />
            <circle cx="166" cy="308" r="5" fill="#7fd48a" stroke="#14161a" strokeWidth="2" />
            <circle cx="192" cy="301" r="4.5" fill="#e58c78" stroke="#14161a" strokeWidth="2" />
            <circle cx="104" cy="310" r="4.5" fill="#ffc857" stroke="#14161a" strokeWidth="2" />

            <g transform="translate(120 278) rotate(172)">
              <rect x="-48" y="-18" width="96" height="36" rx="12" fill="#f3efe4" stroke="#14161a" strokeWidth="4" />
              <rect x="-56" y="-12" width="12" height="9" rx="4" fill="#d9a13b" stroke="#14161a" strokeWidth="3" />
              <rect x="44" y="-12" width="12" height="9" rx="4" fill="#d9a13b" stroke="#14161a" strokeWidth="3" />
            </g>

            <g transform="translate(198 286) rotate(24)">
              <path
                d="M -32 8 C -26 -14, 26 -14, 32 8 Z"
                fill="#ffc857"
                stroke="#14161a"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <circle cx="0" cy="-12" r="6" fill="#d9a13b" stroke="#14161a" strokeWidth="3" />
            </g>
          </g>
        </>
      ) : (
        <>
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
        </>
      )}
    </svg>
  );
}

function FlatmateArt({ slapped }: { slapped: boolean }) {
  return (
    <svg className="door-visitor-svg" viewBox="0 0 260 320" aria-hidden="true">
      <g transform={slapped ? 'translate(-12 10) rotate(-9 130 230)' : undefined}>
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

        {slapped ? (
          <>
            <HandPrint x={146} y={122} rotate={14} />
            <path d="M 108 104 L 121 100" stroke="#14161a" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 139 100 L 152 104" stroke="#14161a" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 110 113 L 121 117 L 110 121" fill="none" stroke="#14161a" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 150 113 L 139 117 L 150 121" fill="none" stroke="#14161a" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 118 134 Q 130 126 142 135" fill="none" stroke="#14161a" strokeWidth="3.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M 108 104 L 122 106" stroke="#14161a" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 138 106 L 152 102" stroke="#14161a" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="116" cy="115" r="3.5" fill="#14161a" />
            <circle cx="144" cy="115" r="3.5" fill="#14161a" />
            <path d="M 120 132 Q 134 138 145 128" fill="none" stroke="#14161a" strokeWidth="3.2" strokeLinecap="round" />
          </>
        )}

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

        {slapped ? (
          <>
            <path
              d="M 68 206 C 48 190, 52 162, 74 154"
              fill="none"
              stroke="#2b3852"
              strokeWidth="24"
              strokeLinecap="round"
            />
            <path
              d="M 68 206 C 48 190, 52 162, 74 154"
              fill="none"
              stroke="#14161a"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <ellipse cx="78" cy="150" rx="13" ry="11" fill="#e8ba96" stroke="#14161a" strokeWidth="3.5" />

            <path
              d="M 190 206 C 212 192, 214 166, 194 156"
              fill="none"
              stroke="#2b3852"
              strokeWidth="24"
              strokeLinecap="round"
            />
            <path
              d="M 190 206 C 212 192, 214 166, 194 156"
              fill="none"
              stroke="#14161a"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <ellipse cx="192" cy="152" rx="13" ry="11" fill="#e8ba96" stroke="#14161a" strokeWidth="3.5" />
          </>
        ) : (
          <>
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
          </>
        )}
      </g>
    </svg>
  );
}

function visitorCopy(visitor: 'neighbour' | 'flatmate', slapped: boolean): { bubble: string; note: string; tone: 'good' | 'warn' | 'bad' } {
  if (visitor === 'neighbour') {
    return slapped
      ? { bubble: 'I made you dinner.', note: 'No food', tone: 'bad' }
      : { bubble: 'I made far too much. Eat.', note: '+30 food', tone: 'good' };
  }
  return slapped
    ? { bubble: 'Ow! Fine, keep it!', note: 'Charger saved', tone: 'good' }
    : { bubble: 'Borrowing this. Two minutes, promise.', note: 'Charger gone for a bit', tone: 'warn' };
}

export function Door({ state, actions }: CloseUpProps) {
  const visitor = state.visitor;
  const isOpen = visitor !== null;
  const isDark = visitor === 'someone';
  const isRevealed = visitor === 'neighbour' || visitor === 'flatmate';
  const isSlapped = isRevealed && state.slapped;
  const isKnocking = Boolean(state.knock && !isOpen);
  const knockLeft = state.knock ? clamp01(state.knock.left) : 0;

  const sceneClass = [
    'door-scene',
    isOpen ? 'door-open' : 'door-shut',
    isKnocking ? 'door-knocking' : '',
    visitor ? `door-visitor-${visitor}` : '',
    isSlapped ? 'door-slapped' : '',
  ].filter(Boolean).join(' ');

  const copy = isRevealed ? visitorCopy(visitor, state.slapped) : null;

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
                  <div className={`door-hallway ${isDark ? 'door-hallway-dark' : ''}`}>
                    <div className="door-hallway-glow" aria-hidden="true" />
                    <div className="door-hallway-trim" aria-hidden="true" />
                    <div className="door-hallway-floor" aria-hidden="true" />

                    <div className="door-ajar-leaf" aria-hidden="true">
                      <span className="door-ajar-panel" />
                      <span className="door-ajar-panel" />
                      <span className="door-ajar-edge" />
                    </div>

                    <DoorChain open />

                    <div className={`door-visitor ${isDark ? 'door-visitor-instant' : ''}`}>
                      {isDark ? (
                        <SilhouetteArt />
                      ) : visitor === 'neighbour' ? (
                        <NeighbourArt slapped={state.slapped} />
                      ) : (
                        <FlatmateArt slapped={state.slapped} />
                      )}
                    </div>

                    {isRevealed && <div key={visitor} className="door-light-flash" aria-hidden="true" />}

                    {isSlapped && <SlapBurst />}

                    {copy && (
                      <div className="door-speech-wrap">
                        <div className="door-bubble" role="status" aria-live="polite">
                          <p>{copy.bubble}</p>
                        </div>
                        <p className={`door-note door-note-${copy.tone}`}>{copy.note}</p>
                      </div>
                    )}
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
          {isDark && <SlapPrompt slapTime={state.slapTime} onSlap={() => actions.act('slap')} />}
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

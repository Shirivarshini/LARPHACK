import type { DishId } from '../../types/game';

export type StovePhase = 'empty' | 'prepped' | 'heating' | 'heated' | 'cooking' | 'turn' | 'ready';

function SteelPot({ phase, progress }: { phase: StovePhase; progress: number }) {
  const hasWater = phase === 'prepped' || phase === 'heating' || phase === 'heated' || phase === 'cooking' || phase === 'turn';
  const hasBubbles = phase === 'heating' || phase === 'heated' || phase === 'cooking' || phase === 'turn';
  const hasNoodles = phase === 'cooking' || phase === 'turn';
  const hasSteam = phase === 'heated' || phase === 'cooking' || phase === 'turn';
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

        <path className="stove-pot-handle" d="M 32 58 C 10 58, 10 86, 34 86" fill="none" stroke="#1c202b" strokeWidth="10" strokeLinecap="round" />
        <path d="M 32 58 C 13 58, 13 84, 34 84" fill="none" stroke="#464f63" strokeWidth="3" strokeLinecap="round" />
        <path className="stove-pot-handle" d="M 188 58 C 210 58, 210 86, 186 86" fill="none" stroke="#1c202b" strokeWidth="10" strokeLinecap="round" />
        <path d="M 188 58 C 207 58, 207 84, 186 84" fill="none" stroke="#464f63" strokeWidth="3" strokeLinecap="round" />

        <path d="M 34 44 L 38 118 C 38 134, 182 134, 182 118 L 186 44 Z" fill="url(#stove-pot-steel)" stroke="#14161a" strokeWidth="3.5" />
        <path d="M 52 56 L 54 114" stroke="rgb(255 255 255 / 0.32)" strokeWidth="6" strokeLinecap="round" />

        <ellipse cx="110" cy="44" rx="77" ry="22" fill="url(#stove-pot-rim)" stroke="#14161a" strokeWidth="3.5" />
        <ellipse cx="110" cy="45" rx="68" ry="17" fill="#232938" />

        {hasWater && (
          <g className="stove-pot-water">
            <ellipse cx="110" cy="48" rx="64" ry="14" fill="url(#stove-water-grad)" />
            <path d="M 64 46 Q 92 40 120 45 T 156 46" fill="none" stroke="rgb(243 239 228 / 0.45)" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {hasNoodles && (
          <g className="stove-pot-noodles" strokeLinecap="round" fill="none">
            <path d="M 62 48 Q 76 38 90 48 T 118 47 T 146 49" stroke="#f5b93b" strokeWidth="5.5" />
            <path d="M 70 53 Q 88 43 106 52 T 140 52" stroke="#ffd978" strokeWidth="5" />
            <path d="M 80 43 Q 98 35 116 44 T 152 44" stroke="#e59e24" strokeWidth="4.5" />
            <path d="M 66 51 Q 84 46 102 54 T 134 54" stroke="#ffe599" strokeWidth="3.5" />
          </g>
        )}

        {hasBubbles && (
          <g className={`stove-bubbles ${phase === 'heated' ? 'stove-bubbles-full' : ''}`}>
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

function WokVessel({ phase, progress, turns }: { phase: StovePhase; progress: number; turns: number }) {
  const hasOil = phase === 'prepped' || phase === 'heating' || phase === 'heated';
  const hasRice = phase === 'cooking' || phase === 'turn';
  const hasSteam = phase === 'heated' || hasRice;
  const oilShimmer = phase === 'heating' ? 0.35 + progress * 0.65 : phase === 'heated' ? 1 : 0;

  return (
    <div className={`stove-pot stove-wok stove-pot-${phase}`} aria-hidden="true">
      {hasSteam && (
        <div className="stove-steam stove-steam-pot">
          <span className="stove-steam-wisp stove-steam-wisp-1" />
          <span className="stove-steam-wisp stove-steam-wisp-2" />
          <span className="stove-steam-wisp stove-steam-wisp-3" />
        </div>
      )}

      <svg className="stove-pot-svg" viewBox="0 0 236 148">
        <defs>
          <linearGradient id="stove-wok-body" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#3c4457" />
            <stop offset="30%" stopColor="#566078" />
            <stop offset="68%" stopColor="#2b3140" />
            <stop offset="100%" stopColor="#191d27" />
          </linearGradient>
          <linearGradient id="stove-wok-oil" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe070" />
            <stop offset="100%" stopColor="#d9931c" />
          </linearGradient>
        </defs>

        {/* Wooden side handle (left) */}
        <path
          d="M 42 54 L 8 42 C 3 40, 2 50, 8 53 L 40 66 Z"
          fill="#b5763c"
          stroke="#14161a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M 14 48 L 34 55" stroke="#d99f62" strokeWidth="2.5" strokeLinecap="round" />

        {/* Helper loop handle (right) */}
        <path d="M 196 58 C 218 56, 218 76, 194 78" fill="none" stroke="#1c202b" strokeWidth="9" strokeLinecap="round" />
        <path d="M 196 58 C 215 56, 215 74, 194 76" fill="none" stroke="#4d576e" strokeWidth="3" strokeLinecap="round" />

        {/* Deep rounded wok bowl */}
        <path
          d="M 32 54 C 34 118, 72 134, 118 134 C 164 134, 202 118, 204 54 Z"
          fill="url(#stove-wok-body)"
          stroke="#14161a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M 52 72 C 58 104, 78 120, 102 124" fill="none" stroke="rgb(255 255 255 / 0.16)" strokeWidth="5" strokeLinecap="round" />

        {/* Wok rim & dark interior */}
        <ellipse cx="118" cy="54" rx="87" ry="23" fill="#4f5970" stroke="#14161a" strokeWidth="3.5" />
        <ellipse cx="118" cy="56" rx="79" ry="18" fill="#1d222e" />

        {/* Golden oil pool */}
        {hasOil && (
          <g>
            <ellipse cx="118" cy="61" rx="54" ry="11" fill="url(#stove-wok-oil)" opacity="0.92" />
            <ellipse cx="110" cy="59" rx="22" ry="4" fill="rgb(255 255 255 / 0.35)" />
            {oilShimmer > 0 && (
              <g opacity={oilShimmer}>
                <circle cx="94" cy="61" r="3" className="stove-bubble stove-bubble-1" />
                <circle cx="122" cy="59" r="3.5" className="stove-bubble stove-bubble-2" />
                <circle cx="144" cy="62" r="2.8" className="stove-bubble stove-bubble-3" />
              </g>
            )}
          </g>
        )}

        {/* Fried rice mound — remounts on each stir to trigger the toss animation */}
        {hasRice && (
          <g key={turns} className={turns > 0 ? 'stove-rice-tossed' : undefined}>
            <path
              d="M 50 58 Q 74 36 118 38 Q 162 36 186 58 Q 154 73 118 73 Q 82 73 50 58 Z"
              fill={turns >= 2 ? '#f3d48c' : '#f5ebd1'}
              stroke="#14161a"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Egg bits */}
            <ellipse cx="86" cy="53" rx="7" ry="4" fill="#ffc857" />
            <ellipse cx="132" cy="50" rx="8" ry="4.5" fill="#ffd978" />
            <ellipse cx="110" cy="61" rx="6.5" ry="3.8" fill="#ffc857" />
            {/* Carrot cubes */}
            <rect x="70" y="55" width="7" height="6" rx="1.5" fill="#f27a24" />
            <rect x="148" y="54" width="7" height="6" rx="1.5" fill="#f27a24" />
            <rect x="116" y="47" width="6" height="6" rx="1.5" fill="#f27a24" />
            {/* Spring onion greens */}
            <circle cx="98" cy="48" r="3.2" fill="#2f8f4e" />
            <circle cx="126" cy="60" r="3.4" fill="#46ad65" />
            <circle cx="160" cy="58" r="3" fill="#2f8f4e" />
            <circle cx="80" cy="61" r="2.8" fill="#46ad65" />
            {/* Tossed airborne grains on stir */}
            {turns > 0 && (
              <g className="stove-toss-grains">
                <ellipse cx="88" cy="30" rx="4" ry="2.2" fill="#f7f4ec" stroke="#14161a" strokeWidth="1.4" />
                <ellipse cx="118" cy="24" rx="4.5" ry="2.4" fill="#ffd978" stroke="#14161a" strokeWidth="1.4" />
                <circle cx="144" cy="29" r="3" fill="#46ad65" stroke="#14161a" strokeWidth="1.4" />
                <rect x="102" y="28" width="5" height="5" rx="1" fill="#f27a24" stroke="#14161a" strokeWidth="1.3" />
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}

function FryingPanVessel({ phase, progress, turns }: { phase: StovePhase; progress: number; turns: number }) {
  const hasButter = phase === 'prepped' || phase === 'heating' || phase === 'heated';
  const hasToastie = phase === 'cooking' || phase === 'turn';
  const hasSteam = phase === 'heated' || hasToastie;
  const melt = phase === 'prepped' ? 0 : phase === 'heating' ? progress : 1;
  const flipped = turns > 0;

  return (
    <div className={`stove-pot stove-pan stove-pot-${phase}`} aria-hidden="true">
      {hasSteam && (
        <div className="stove-steam stove-steam-pot">
          <span className="stove-steam-wisp stove-steam-wisp-1" />
          <span className="stove-steam-wisp stove-steam-wisp-2" />
          <span className="stove-steam-wisp stove-steam-wisp-3" />
        </div>
      )}

      <svg className="stove-pot-svg" viewBox="0 0 240 132">
        <defs>
          <linearGradient id="stove-pan-metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3c4456" />
            <stop offset="35%" stopColor="#58637a" />
            <stop offset="75%" stopColor="#2e3444" />
            <stop offset="100%" stopColor="#1b202b" />
          </linearGradient>
        </defs>

        {/* Long skillet handle extending left */}
        <path
          d="M 46 66 L 6 58 C 2 57, 2 69, 8 71 L 46 80 Z"
          fill="#222734"
          stroke="#14161a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="65" r="3.2" fill="#14161a" />

        {/* Flat pan outer skirt */}
        <path
          d="M 44 66 L 52 102 C 56 116, 194 116, 198 102 L 206 66 Z"
          fill="url(#stove-pan-metal)"
          stroke="#14161a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Flat pan rim & cooking surface */}
        <ellipse cx="125" cy="66" rx="82" ry="24" fill="#4f5970" stroke="#14161a" strokeWidth="3.5" />
        <ellipse cx="125" cy="68" rx="73" ry="19" fill="#232938" />

        {/* Butter pat melting into golden puddle */}
        {hasButter && (
          <g>
            {melt > 0.08 && (
              <ellipse
                cx="125"
                cy="70"
                rx={24 + melt * 32}
                ry={7 + melt * 6}
                fill="#f5c242"
                opacity={0.75 + melt * 0.2}
              />
            )}
            {melt < 0.85 && (
              <rect
                x={111 + melt * 4}
                y={60 + melt * 4}
                width={28 - melt * 10}
                height={15 - melt * 5}
                rx="3"
                fill="#ffe57f"
                stroke="#14161a"
                strokeWidth="2.4"
              />
            )}
            {melt > 0.4 && (
              <g>
                <circle cx="98" cy="70" r="2.8" className="stove-bubble stove-bubble-1" />
                <circle cx="136" cy="67" r="3" className="stove-bubble stove-bubble-2" />
                <circle cx="152" cy="72" r="2.5" className="stove-bubble stove-bubble-3" />
              </g>
            )}
          </g>
        )}

        {/* Cheese toastie in the pan — flips to its golden side when turns > 0 */}
        {hasToastie && (
          <g key={turns} className={flipped ? 'stove-toastie-flipped' : undefined}>
            {/* Bottom bread + melted cheese + tomato layers */}
            <path
              d="M 80 72 L 170 72 L 166 80 Q 125 84 84 80 Z"
              fill="#b56c2a"
              stroke="#14161a"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M 78 66 Q 94 74 112 69 Q 130 76 148 70 Q 160 74 172 67 L 170 73 L 80 73 Z"
              fill="#ffc857"
              stroke="#14161a"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M 96 68 L 154 68" stroke="#d63127" strokeWidth="4" strokeLinecap="round" />

            {/* Top bread slice */}
            <path
              d="M 80 65 C 76 52, 92 44, 125 44 C 158 44, 174 52, 170 65 L 166 71 Q 125 75 84 71 Z"
              fill={flipped ? '#c97622' : '#c68743'}
              stroke="#14161a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M 86 64 C 84 55, 96 49, 125 49 C 154 49, 166 55, 164 64 L 160 68 Q 125 71 90 68 Z"
              fill={flipped ? '#e6a23c' : '#f2e2c2'}
            />
            {/* Golden toasted grill stripes after flip */}
            {flipped && (
              <g stroke="#9e5314" strokeWidth="3.2" strokeLinecap="round" opacity="0.82">
                <path d="M 96 54 L 112 66" />
                <path d="M 116 52 L 134 66" />
                <path d="M 136 53 L 152 65" />
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}

export function Cookware({
  dish,
  phase,
  progress,
  turns,
}: {
  dish: DishId;
  phase: StovePhase;
  progress: number;
  turns: number;
}) {
  if (dish === 'rice') return <WokVessel phase={phase} progress={progress} turns={turns} />;
  if (dish === 'toastie') return <FryingPanVessel phase={phase} progress={progress} turns={turns} />;
  return <SteelPot phase={phase} progress={progress} />;
}

function WaterJugArt() {
  return (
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
      <path d="M 74 36 C 98 38, 98 86, 72 90" fill="none" stroke="#8a96ab" strokeWidth="9" strokeLinecap="round" />
      <path d="M 74 36 C 96 38, 96 86, 72 90" fill="none" stroke="#14161a" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M 24 28 L 12 24 L 22 44 L 20 98 C 20 108, 76 108, 76 98 L 74 28 Z"
        fill="url(#stove-jug-steel)"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <ellipse cx="49" cy="28" rx="25" ry="7" fill="#c7d1e0" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="49" cy="28" rx="16" ry="4" fill="#6dc1eb" />
      <path d="M 35 44 L 34 92" stroke="rgb(255 255 255 / 0.36)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function OilBottleArt() {
  return (
    <svg className="stove-item-svg" viewBox="0 0 100 120" aria-hidden="true">
      {/* Cap & pour spout */}
      <rect x="41" y="10" width="18" height="12" rx="3" fill="#b3261e" stroke="#14161a" strokeWidth="2.8" />
      <path d="M 43 22 L 43 38 L 28 54 L 28 102 Q 28 110 36 110 L 64 110 Q 72 110 72 102 L 72 54 L 57 38 L 57 22 Z" fill="#f0b429" stroke="#14161a" strokeWidth="3" strokeLinejoin="round" />
      {/* Glass air gap at top */}
      <path d="M 43 22 L 43 38 L 35 46 L 65 46 L 57 38 L 57 22 Z" fill="#f7e6b5" />
      {/* Glossy shine */}
      <path d="M 37 56 L 37 98" stroke="rgb(255 255 255 / 0.45)" strokeWidth="5" strokeLinecap="round" />
      {/* Paper label */}
      <rect x="33" y="64" width="34" height="28" rx="3" fill="#f3efe4" stroke="#14161a" strokeWidth="2.4" />
      <text x="50" y="82" textAnchor="middle" fill="#14161a" fontSize="12" fontWeight="800" fontFamily="'Cascadia Mono', Consolas, ui-monospace, monospace">
        OIL
      </text>
    </svg>
  );
}

function ButterDishArt() {
  return (
    <svg className="stove-item-svg" viewBox="0 0 116 96" aria-hidden="true">
      {/* Ceramic dish */}
      <path d="M 10 64 Q 14 82 32 82 L 84 82 Q 102 82 106 64 Z" fill="#f3efe4" stroke="#14161a" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="58" cy="64" rx="48" ry="11" fill="#e5decb" stroke="#14161a" strokeWidth="3" />
      {/* Chunky butter slab */}
      <path d="M 28 42 L 74 34 L 90 48 L 44 56 Z" fill="#ffeb85" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M 28 42 L 44 56 L 44 70 L 28 56 Z" fill="#f5c23b" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M 44 56 L 90 48 L 90 62 L 44 70 Z" fill="#ffd859" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
      {/* Small butter knife */}
      <path d="M 68 38 L 98 20" stroke="#cdd5e3" strokeWidth="6" strokeLinecap="round" />
      <path d="M 68 38 L 98 20" stroke="#14161a" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function PrepItemButton({ dish, active, onClick }: { dish: DishId; active: boolean; onClick: () => void }) {
  const copy =
    dish === 'rice'
      ? { tag: 'Oil pan', activeLabel: 'Pour oil into the wok', idleLabel: 'Cooking oil bottle' }
      : dish === 'toastie'
        ? { tag: 'Butter pan', activeLabel: 'Butter the frying pan', idleLabel: 'Butter dish' }
        : { tag: 'Pour water', activeLabel: 'Pour water into the pot', idleLabel: 'Steel water jug' };

  return (
    <button
      type="button"
      className={`stove-obj-btn stove-item-btn ${active ? 'stove-active' : ''}`}
      onClick={onClick}
      disabled={!active}
      aria-label={active ? copy.activeLabel : copy.idleLabel}
    >
      {dish === 'rice' ? <OilBottleArt /> : dish === 'toastie' ? <ButterDishArt /> : <WaterJugArt />}
      {active && <span className="stove-action-tag">{copy.tag}</span>}
    </button>
  );
}

function NoodlePacketArt() {
  return (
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
  );
}

function RiceMixArt() {
  return (
    <svg className="stove-item-svg" viewBox="0 0 124 102" aria-hidden="true">
      {/* Cold rice tub */}
      <path d="M 12 36 L 18 76 Q 19 82 26 82 L 74 82 Q 81 82 82 76 L 88 36 Z" fill="#d6e7f2" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M 16 38 Q 34 26 50 28 Q 66 26 84 38 L 79 75 L 21 75 Z" fill="#f7f4ec" />
      <path d="M 8 33 Q 8 26 17 26 L 83 26 Q 92 26 92 33 L 90 38 L 10 38 Z" fill="#b8d5e8" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
      {/* Egg sitting beside tub */}
      <ellipse cx="96" cy="72" rx="14" ry="18" fill="#f5ead6" stroke="#14161a" strokeWidth="2.8" />
      <ellipse cx="91" cy="65" rx="3.5" ry="6" fill="rgb(255 255 255 / 0.55)" />
      {/* Spring onion & carrot peeking */}
      <path d="M 52 88 L 102 82" stroke="#2f8f4e" strokeWidth="7" strokeLinecap="round" />
      <path d="M 48 89 L 60 88" stroke="#f3efe4" strokeWidth="6" strokeLinecap="round" />
      <path d="M 68 92 L 106 90" stroke="#f27a24" strokeWidth="6.5" strokeLinecap="round" />
    </svg>
  );
}

function SandwichArt() {
  return (
    <svg className="stove-item-svg" viewBox="0 0 118 96" aria-hidden="true">
      {/* Small wooden board */}
      <rect x="8" y="66" width="102" height="16" rx="5" fill="#9c6b3b" stroke="#14161a" strokeWidth="2.8" />
      {/* Bottom bread */}
      <path d="M 22 56 L 96 56 L 93 66 L 25 66 Z" fill="#c67d38" stroke="#14161a" strokeWidth="2.6" strokeLinejoin="round" />
      {/* Tomato layer */}
      <rect x="26" y="49" width="66" height="8" rx="3" fill="#d63127" stroke="#14161a" strokeWidth="2.2" />
      {/* Thick cheese slice */}
      <path d="M 20 43 L 98 43 L 94 52 L 66 50 L 54 55 L 22 50 Z" fill="#ffc857" stroke="#14161a" strokeWidth="2.4" strokeLinejoin="round" />
      {/* Top bread slice */}
      <path
        d="M 22 43 C 18 28, 34 20, 59 20 C 84 20, 100 28, 96 43 Z"
        fill="#c67d38"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M 28 41 C 26 31, 38 25, 59 25 C 80 25, 92 31, 90 41 Z" fill="#f5e9cf" />
    </svg>
  );
}

export function FoodItemButton({ dish, active, onClick }: { dish: DishId; active: boolean; onClick: () => void }) {
  const copy =
    dish === 'rice'
      ? { tag: 'Add rice', activeLabel: 'Add the rice, egg and vegetables to the wok', idleLabel: 'Cold rice, egg and vegetables' }
      : dish === 'toastie'
        ? { tag: 'Add toastie', activeLabel: 'Put the cheese toastie in the pan', idleLabel: 'Assembled cheese toastie' }
        : { tag: 'Add noodles', activeLabel: 'Add 2-minute noodles (allegedly) to the pot', idleLabel: '2-minute noodles (allegedly) packet' };

  return (
    <button
      type="button"
      className={`stove-obj-btn stove-item-btn ${active ? 'stove-active' : ''}`}
      onClick={onClick}
      disabled={!active}
      aria-label={active ? copy.activeLabel : copy.idleLabel}
    >
      {dish === 'rice' ? <RiceMixArt /> : dish === 'toastie' ? <SandwichArt /> : <NoodlePacketArt />}
      {active && <span className="stove-action-tag">{copy.tag}</span>}
    </button>
  );
}

export function TurnButton({ dish, onClick }: { dish: DishId; onClick: () => void }) {
  const isRice = dish === 'rice';
  return (
    <button
      type="button"
      className="stove-obj-btn stove-turn-btn stove-active"
      onClick={onClick}
      aria-label={isRice ? 'Stir the fried rice' : 'Flip the cheese toastie'}
    >
      {isRice ? (
        <svg className="stove-turn-svg" viewBox="0 0 112 72" aria-hidden="true">
          {/* Big wooden stir spatula */}
          <path
            d="M 16 54 L 64 26 L 78 14 C 86 9, 98 16, 94 26 L 82 38 L 24 62 C 18 65, 11 58, 16 54 Z"
            fill="#d49552"
            stroke="#14161a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M 68 27 L 86 19" stroke="#f0be82" strokeWidth="3" strokeLinecap="round" />
          {/* Motion swirl arcs */}
          <path d="M 30 22 Q 46 12 60 18" fill="none" stroke="#ffc857" strokeWidth="3" strokeLinecap="round" />
          <path d="M 52 56 Q 72 58 84 48" fill="none" stroke="#ffc857" strokeWidth="3" strokeLinecap="round" />
        </svg>
      ) : (
        <svg className="stove-turn-svg" viewBox="0 0 112 72" aria-hidden="true">
          {/* Slotted metal flip spatula */}
          <path d="M 14 54 L 54 34" stroke="#b5763c" strokeWidth="10" strokeLinecap="round" />
          <path d="M 14 54 L 54 34" stroke="#14161a" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M 52 34 L 78 14 C 84 10, 96 18, 94 26 L 70 46 Z"
            fill="#cdd5e3"
            stroke="#14161a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M 66 32 L 80 22 M 72 37 L 86 27" stroke="#2c3342" strokeWidth="2.8" strokeLinecap="round" />
          {/* Flip arc */}
          <path d="M 28 24 C 38 10, 58 10, 66 20" fill="none" stroke="#ffc857" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
      <span className="stove-action-tag stove-turn-tag">{isRice ? 'Stir' : 'Flip'}</span>
    </button>
  );
}

function NoodleBowlArt({ filled }: { filled: boolean }) {
  return (
    <svg className="stove-item-svg stove-bowl-svg" viewBox="0 0 120 96" aria-hidden="true">
      <defs>
        <linearGradient id="stove-bowl-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3efe4" />
          <stop offset="65%" stopColor="#d8cfbc" />
          <stop offset="100%" stopColor="#b0a58e" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="40" rx="48" ry="14" fill="#2d3342" stroke="#14161a" strokeWidth="3" />
      {filled && (
        <g>
          <ellipse cx="60" cy="41" rx="42" ry="13" fill="#e59e24" />
          <path d="M 24 41 Q 36 26 50 38 T 76 36 T 96 40" fill="none" stroke="#ffd978" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M 30 45 Q 46 32 62 43 T 90 42" fill="none" stroke="#f5b93b" strokeWidth="5" strokeLinecap="round" />
          <path d="M 38 35 Q 54 24 72 34 T 88 36" fill="none" stroke="#ffe7a3" strokeWidth="4" strokeLinecap="round" />
          <circle cx="48" cy="36" r="2.6" fill="#2d9a55" />
          <circle cx="67" cy="34" r="2.4" fill="#2d9a55" />
          <circle cx="76" cy="40" r="2.2" fill="#2d9a55" />
        </g>
      )}
      <path d="M 12 40 C 12 78, 34 86, 60 86 C 86 86, 108 78, 108 40 C 96 52, 24 52, 12 40 Z" fill="url(#stove-bowl-body)" stroke="#14161a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M 19 56 Q 60 66 101 56" fill="none" stroke="#b3261e" strokeWidth="4.5" strokeLinecap="round" />
      <rect x="42" y="83" width="36" height="6" rx="3" fill="#b0a58e" stroke="#14161a" strokeWidth="2.5" />
    </svg>
  );
}

function FriedRiceBowlArt({ filled }: { filled: boolean }) {
  return (
    <svg className="stove-item-svg stove-bowl-svg" viewBox="0 0 120 96" aria-hidden="true">
      <ellipse cx="60" cy="40" rx="48" ry="14" fill="#262c3b" stroke="#14161a" strokeWidth="3" />
      {filled && (
        <g>
          <path d="M 18 41 Q 38 18 60 20 Q 82 18 102 41 Q 60 52 18 41 Z" fill="#f3d48c" stroke="#14161a" strokeWidth="2.4" />
          <ellipse cx="44" cy="34" rx="5.5" ry="3.2" fill="#ffc857" />
          <ellipse cx="72" cy="31" rx="6" ry="3.4" fill="#ffd978" />
          <rect x="54" y="34" width="6" height="5" rx="1.2" fill="#f27a24" />
          <rect x="80" y="35" width="5.5" height="5" rx="1.2" fill="#f27a24" />
          <circle cx="36" cy="38" r="2.6" fill="#2f8f4e" />
          <circle cx="64" cy="28" r="2.6" fill="#46ad65" />
          <circle cx="88" cy="38" r="2.4" fill="#2f8f4e" />
          {/* Chopsticks resting on bowl */}
          <path d="M 68 24 L 112 10" stroke="#9e6232" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M 74 28 L 114 17" stroke="#b87640" strokeWidth="3.6" strokeLinecap="round" />
        </g>
      )}
      <path d="M 12 40 C 12 78, 34 86, 60 86 C 86 86, 108 78, 108 40 C 96 52, 24 52, 12 40 Z" fill="#e6decb" stroke="#14161a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M 19 56 Q 60 66 101 56" fill="none" stroke="#2d4c73" strokeWidth="4.5" strokeLinecap="round" />
      <rect x="42" y="83" width="36" height="6" rx="3" fill="#b0a58e" stroke="#14161a" strokeWidth="2.5" />
    </svg>
  );
}

function ToastiePlateArt({ filled }: { filled: boolean }) {
  return (
    <svg className="stove-item-svg stove-bowl-svg" viewBox="0 0 124 96" aria-hidden="true">
      {/* Ceramic plate */}
      <ellipse cx="62" cy="64" rx="54" ry="22" fill="#d9d0bd" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="62" cy="61" rx="52" ry="19" fill="#f3efe4" stroke="#14161a" strokeWidth="2.4" />
      <ellipse cx="62" cy="61" rx="37" ry="12" fill="none" stroke="#c8bfa9" strokeWidth="2" />

      {filled && (
        <g>
          {/* Stretchy melted cheese strands connecting the two halves */}
          <path
            d="M 52 50 Q 62 56 74 48 M 54 56 Q 64 60 72 55 M 56 61 Q 63 63 70 60"
            fill="none"
            stroke="#ffc857"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path d="M 53 50 Q 62 55 73 48" fill="none" stroke="#ffe58f" strokeWidth="2" strokeLinecap="round" />

          {/* Left golden triangle half */}
          <path d="M 18 64 L 54 34 L 58 64 Z" fill="#d6842c" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M 24 61 L 51 39 L 54 61 Z" fill="#eba947" />
          <path d="M 32 56 L 48 45 M 39 59 L 50 52" stroke="#9e5314" strokeWidth="2.2" strokeLinecap="round" />
          {/* Tomato & cheese peeking on left cut edge */}
          <path d="M 54 37 L 58 63" stroke="#d63127" strokeWidth="3.2" strokeLinecap="round" />

          {/* Right golden triangle half */}
          <path d="M 68 62 L 72 34 L 106 60 Z" fill="#d6842c" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M 72 59 L 75 40 L 100 58 Z" fill="#eba947" />
          <path d="M 76 52 L 88 46 M 78 57 L 94 53" stroke="#9e5314" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 68 61 L 72 37" stroke="#d63127" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export function ServeItemButton({
  dish,
  active,
  filled,
  onClick,
}: {
  dish: DishId;
  active: boolean;
  filled: boolean;
  onClick: () => void;
}) {
  const copy =
    dish === 'rice'
      ? { activeLabel: 'Eat the bowl of fried rice', idleLabel: 'Empty rice bowl' }
      : dish === 'toastie'
        ? { activeLabel: 'Eat the cheese toastie', idleLabel: 'Empty plate' }
        : { activeLabel: 'Eat the bowl of noodles', idleLabel: 'Empty noodle bowl' };

  return (
    <button
      type="button"
      className={`stove-obj-btn stove-item-btn stove-bowl-btn ${active ? 'stove-active' : ''} ${filled ? 'stove-bowl-filled' : ''}`}
      onClick={onClick}
      disabled={!active}
      aria-label={active ? copy.activeLabel : copy.idleLabel}
    >
      {filled && (
        <span className="stove-steam stove-steam-bowl" aria-hidden="true">
          <span className="stove-steam-wisp stove-steam-wisp-1" />
          <span className="stove-steam-wisp stove-steam-wisp-2" />
          <span className="stove-steam-wisp stove-steam-wisp-3" />
        </span>
      )}
      {dish === 'rice' ? (
        <FriedRiceBowlArt filled={filled} />
      ) : dish === 'toastie' ? (
        <ToastiePlateArt filled={filled} />
      ) : (
        <NoodleBowlArt filled={filled} />
      )}
      {active && <span className="stove-action-tag">Eat</span>}
    </button>
  );
}

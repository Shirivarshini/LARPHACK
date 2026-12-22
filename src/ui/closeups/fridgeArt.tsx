import type { IngredientId } from '../../types/game';

export const INGREDIENT_LABELS: Record<IngredientId, { list: string; take: string }> = {
  noodles: { list: 'Noodles', take: 'Take 2-minute noodles (allegedly)' },
  rice: { list: 'Cold rice', take: 'Take cold rice' },
  egg: { list: 'Eggs', take: 'Take eggs' },
  veggies: { list: 'Vegetables', take: 'Take vegetables' },
  bread: { list: 'Bread', take: 'Take bread' },
  cheese: { list: 'Cheese', take: 'Take cheese' },
  tomato: { list: 'Tomatoes', take: 'Take tomatoes' },
};

function NoodlePacketArt({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`fridge-packet ${compact ? 'fridge-packet-compact' : ''}`} aria-hidden="true">
      <span className="fridge-packet-crimp fridge-packet-crimp-top" />
      <span className="fridge-packet-body">
        <span className="fridge-packet-stripe" />
        <span className="fridge-packet-title">2-minute noodles</span>
        <span className="fridge-packet-sub">(allegedly)</span>
        <svg className="fridge-packet-icon" viewBox="0 0 60 20">
          <path d="M 8 9 Q 18 3 28 9 T 48 9" fill="none" stroke="#b3261e" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 10 15 Q 22 9 34 15 T 52 14" fill="none" stroke="#14161a" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </span>
      <span className="fridge-packet-crimp fridge-packet-crimp-bottom" />
    </span>
  );
}

function EggTrayArt({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={`fridge-art-svg ${compact ? 'fridge-art-compact' : 'fridge-eggs-svg'}`}
      viewBox="0 0 132 92"
      aria-hidden="true"
    >
      <ellipse cx="36" cy="36" rx="14" ry="18" fill="#efe3ce" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="66" cy="34" rx="14" ry="18" fill="#e5c095" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="96" cy="36" rx="14" ry="18" fill="#f5ede0" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="31" cy="29" rx="3.5" ry="6" fill="rgb(255 255 255 / 0.55)" />
      <ellipse cx="61" cy="27" rx="3.5" ry="6" fill="rgb(255 255 255 / 0.45)" />
      <ellipse cx="91" cy="29" rx="3.5" ry="6" fill="rgb(255 255 255 / 0.55)" />

      <ellipse cx="30" cy="48" rx="15" ry="19" fill="#f6efe2" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="66" cy="48" rx="15" ry="19" fill="#f3e6cf" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="102" cy="48" rx="15" ry="19" fill="#e2b889" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="25" cy="40" rx="3.8" ry="6.5" fill="rgb(255 255 255 / 0.6)" />
      <ellipse cx="61" cy="40" rx="3.8" ry="6.5" fill="rgb(255 255 255 / 0.55)" />
      <ellipse cx="97" cy="40" rx="3.8" ry="6.5" fill="rgb(255 255 255 / 0.45)" />

      <path
        d="M 8 50 L 22 50 Q 30 60 38 50 L 56 50 Q 66 60 76 50 L 94 50 Q 102 60 110 50 L 124 50 L 118 78 Q 116 83 110 83 L 22 83 Q 16 83 14 78 Z"
        fill="#c8b08a"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M 16 64 L 116 64" stroke="#9e8560" strokeWidth="3" strokeLinecap="round" />
      <path d="M 48 53 L 46 80 M 84 53 L 86 80" stroke="#9e8560" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function VeggiesArt({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={`fridge-art-svg ${compact ? 'fridge-art-compact' : 'fridge-veggies-svg'}`}
      viewBox="0 0 136 92"
      aria-hidden="true"
    >
      <g>
        <path d="M 18 72 L 58 22" stroke="#2f8f4e" strokeWidth="9" strokeLinecap="round" />
        <path d="M 18 72 L 58 22" stroke="#14161a" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.28" />
        <path d="M 28 76 L 74 28" stroke="#46ad65" strokeWidth="8.5" strokeLinecap="round" />
        <ellipse cx="20" cy="70" rx="8" ry="6" transform="rotate(-38 20 70)" fill="#f3efe4" stroke="#14161a" strokeWidth="2.8" />
        <ellipse cx="30" cy="75" rx="8" ry="6" transform="rotate(-34 30 75)" fill="#f3efe4" stroke="#14161a" strokeWidth="2.8" />
        <path d="M 38 52 L 49 62" stroke="#b3261e" strokeWidth="4" strokeLinecap="round" />
      </g>

      <g>
        <path
          d="M 96 34 C 104 20, 114 18, 118 22 M 96 34 C 108 28, 118 28, 122 35 M 96 34 C 102 18, 102 12, 108 12"
          fill="none"
          stroke="#2f8f4e"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M 98 32 C 104 38, 100 46, 92 52 L 52 78 C 46 82, 40 76, 44 70 L 82 32 C 88 26, 94 28, 98 32 Z"
          fill="#f27a24"
          stroke="#14161a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M 78 44 L 84 49 M 66 55 L 72 60 M 56 64 L 61 69" stroke="#b84e0d" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      <g>
        <path
          d="M 88 64 C 98 56, 112 60, 122 72 C 110 78, 94 78, 84 70 Z"
          fill="#d12f26"
          stroke="#14161a"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M 86 67 C 81 65, 78 60, 80 57" fill="none" stroke="#2f8f4e" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M 96 76 C 106 72, 118 76, 126 84 C 114 88, 100 88, 92 81 Z"
          fill="#b3261e"
          stroke="#14161a"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M 94 79 C 89 78, 86 74, 88 71" fill="none" stroke="#2f8f4e" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function ColdRiceArt({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={`fridge-art-svg ${compact ? 'fridge-art-compact' : 'fridge-rice-svg'}`}
      viewBox="0 0 128 92"
      aria-hidden="true"
    >
      {/* Translucent takeaway tub */}
      <path
        d="M 16 36 L 23 76 Q 24 82 32 82 L 96 82 Q 104 82 105 76 L 112 36 Z"
        fill="#d6e7f2"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Mound of cold white rice visible inside */}
      <path
        d="M 21 38 Q 40 24 64 26 Q 88 24 107 38 L 101 74 Q 99 77 94 77 L 34 77 Q 29 77 27 74 Z"
        fill="#f7f4ec"
      />
      {/* Grain texture */}
      <g stroke="#d4ccb9" strokeWidth="2.4" strokeLinecap="round">
        <path d="M 38 42 L 43 44 M 56 38 L 62 39 M 76 41 L 82 40 M 90 46 L 94 49" />
        <path d="M 34 54 L 39 56 M 48 64 L 54 63 M 80 65 L 86 63 M 91 58 L 96 57" />
      </g>
      {/* Tub rim / snap-on clear lid */}
      <path
        d="M 11 32 Q 11 24 22 24 L 106 24 Q 117 24 117 32 L 115 38 L 13 38 Z"
        fill="#b8d5e8"
        fillOpacity="0.88"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M 22 29 L 98 29" stroke="rgb(255 255 255 / 0.72)" strokeWidth="2.8" strokeLinecap="round" />
      {/* Masking tape label on front */}
      <rect x="33" y="48" width="62" height="22" rx="3" fill="#f3efe4" stroke="#14161a" strokeWidth="2.2" />
      <text
        x="64"
        y="63"
        textAnchor="middle"
        fill="#14161a"
        fontSize="11.5"
        fontWeight="800"
        fontFamily="'Cascadia Mono', Consolas, ui-monospace, monospace"
      >
        Rice
      </text>
    </svg>
  );
}

function BreadArt({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={`fridge-art-svg ${compact ? 'fridge-art-compact' : 'fridge-bread-svg'}`}
      viewBox="0 0 132 92"
      aria-hidden="true"
    >
      {/* Loaf body extending back */}
      <path
        d="M 36 30 C 36 16, 56 12, 74 14 L 104 20 C 118 23, 122 36, 118 46 L 114 70 C 113 76, 108 79, 101 79 L 44 82 Z"
        fill="#c67d38"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Slice lines along loaf */}
      <path
        d="M 88 18 C 96 26, 98 42, 94 78 M 102 21 C 109 29, 111 44, 107 77"
        fill="none"
        stroke="#92541d"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Front slice crust */}
      <path
        d="M 16 40 C 12 24, 28 16, 48 16 C 68 16, 84 24, 80 40 L 76 76 C 75 81, 70 84, 64 84 L 32 84 C 26 84, 21 81, 20 76 Z"
        fill="#b86b28"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Front slice soft cream crumb */}
      <path
        d="M 22 41 C 20 29, 32 23, 48 23 C 64 23, 76 29, 74 41 L 70 74 C 69 77, 66 78, 62 78 L 34 78 C 30 78, 27 77, 26 74 Z"
        fill="#f5e9cf"
      />
      {/* Subtle crumb pores */}
      <circle cx="38" cy="44" r="2.2" fill="#d9c49e" />
      <circle cx="56" cy="52" r="2.6" fill="#d9c49e" />
      <circle cx="44" cy="64" r="2" fill="#d9c49e" />
      <circle cx="60" cy="38" r="1.8" fill="#d9c49e" />
      {/* Little red twist tie peeking at back */}
      <path d="M 114 34 L 124 28 M 114 36 L 125 38" stroke="#b3261e" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

function CheeseArt({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={`fridge-art-svg ${compact ? 'fridge-art-compact' : 'fridge-cheese-svg'}`}
      viewBox="0 0 128 92"
      aria-hidden="true"
    >
      {/* Wax paper corner underneath */}
      <path
        d="M 10 66 L 26 78 L 116 74 L 122 58 L 96 52 Z"
        fill="#f3efe4"
        stroke="#14161a"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Top face of cheese wedge */}
      <path
        d="M 18 46 L 86 18 C 98 22, 110 34, 112 46 L 18 46 Z"
        fill="#ffe066"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Front face of cheese wedge */}
      <path
        d="M 18 46 L 112 46 L 112 72 L 18 72 Z"
        fill="#f5b93b"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Rind shading on right */}
      <path d="M 102 46 L 112 46 L 112 72 L 102 72 Z" fill="#dd971a" />
      {/* Classic cheese dimples */}
      <circle cx="42" cy="58" r="5.5" fill="#d99116" stroke="#14161a" strokeWidth="2" />
      <circle cx="68" cy="54" r="4" fill="#d99116" stroke="#14161a" strokeWidth="2" />
      <circle cx="88" cy="63" r="5" fill="#d99116" stroke="#14161a" strokeWidth="2" />
      <ellipse cx="64" cy="36" rx="5.5" ry="3" fill="#e5a624" />
      <ellipse cx="86" cy="32" rx="4" ry="2.2" fill="#e5a624" />
    </svg>
  );
}

function TomatoArt({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={`fridge-art-svg ${compact ? 'fridge-art-compact' : 'fridge-tomato-svg'}`}
      viewBox="0 0 132 92"
      aria-hidden="true"
    >
      {/* Back tomato */}
      <circle cx="66" cy="40" r="24" fill="#c72c24" stroke="#14161a" strokeWidth="3" />
      <path d="M 56 22 L 66 26 L 76 22 M 66 15 L 66 26" fill="none" stroke="#2f8f4e" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* Left front tomato */}
      <circle cx="40" cy="58" r="24" fill="#e03b2f" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="30" cy="50" rx="5" ry="8" transform="rotate(-24 30 50)" fill="rgb(255 255 255 / 0.36)" />
      <path
        d="M 30 39 L 40 43 L 50 38 M 34 35 L 40 43 L 46 34"
        fill="none"
        stroke="#2f8f4e"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right front tomato */}
      <circle cx="90" cy="58" r="23" fill="#d63127" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="80" cy="50" rx="4.5" ry="7.5" transform="rotate(-24 80 50)" fill="rgb(255 255 255 / 0.34)" />
      <path
        d="M 81 39 L 90 43 L 99 39 M 85 35 L 90 43 L 96 35"
        fill="none"
        stroke="#2f8f4e"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IngredientArt({ id, compact = false }: { id: IngredientId; compact?: boolean }) {
  switch (id) {
    case 'noodles':
      return <NoodlePacketArt compact={compact} />;
    case 'rice':
      return <ColdRiceArt compact={compact} />;
    case 'egg':
      return <EggTrayArt compact={compact} />;
    case 'veggies':
      return <VeggiesArt compact={compact} />;
    case 'bread':
      return <BreadArt compact={compact} />;
    case 'cheese':
      return <CheeseArt compact={compact} />;
    case 'tomato':
      return <TomatoArt compact={compact} />;
  }
}

export function MilkCarton() {
  return (
    <svg className="fridge-bg-svg fridge-milk-svg" viewBox="0 0 64 96" aria-hidden="true">
      <path
        d="M 16 14 L 48 14 L 54 28 L 10 28 Z"
        fill="#d5e5f2"
        stroke="#14161a"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <rect x="16" y="7" width="32" height="7" rx="2" fill="#9fb9d4" stroke="#14161a" strokeWidth="2.6" />
      <rect x="10" y="28" width="44" height="62" rx="3" fill="#eaf1f7" stroke="#14161a" strokeWidth="2.8" />
      <rect x="10" y="42" width="44" height="22" fill="#5e87b0" />
      <path d="M 32 46 C 36 52, 37 56, 32 59 C 27 56, 28 52, 32 46 Z" fill="#f3efe4" />
    </svg>
  );
}

export function PickleJar() {
  return (
    <svg className="fridge-bg-svg fridge-jar-svg" viewBox="0 0 58 76" aria-hidden="true">
      <rect x="14" y="8" width="30" height="10" rx="3" fill="#b86b3b" stroke="#14161a" strokeWidth="2.6" />
      <rect x="10" y="18" width="38" height="52" rx="10" fill="#c7d9c0" stroke="#14161a" strokeWidth="2.8" />
      <rect x="14" y="28" width="30" height="36" rx="6" fill="#7c9c6b" />
      <rect x="16" y="34" width="26" height="16" rx="2" fill="#f3efe4" stroke="#14161a" strokeWidth="2" />
      <path d="M 22 42 L 36 42" stroke="#14161a" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

export function DoorRacks() {
  return (
    <div className="fridge-door" aria-hidden="true">
      <div className="fridge-door-inner">
        <div className="fridge-door-rack">
          <div className="fridge-door-bottles">
            <span className="fridge-bottle fridge-bottle-water" />
            <span className="fridge-bottle fridge-bottle-small" />
          </div>
          <span className="fridge-rack-rail" />
        </div>

        <div className="fridge-door-rack">
          <div className="fridge-door-bottles">
            <span className="fridge-bottle fridge-bottle-sauce" />
            <span className="fridge-bottle fridge-bottle-mustard" />
          </div>
          <span className="fridge-rack-rail" />
        </div>

        <div className="fridge-door-rack">
          <div className="fridge-door-bottles">
            <span className="fridge-bottle fridge-bottle-tall" />
            <span className="fridge-bottle fridge-bottle-jar" />
          </div>
          <span className="fridge-rack-rail" />
        </div>
      </div>
    </div>
  );
}

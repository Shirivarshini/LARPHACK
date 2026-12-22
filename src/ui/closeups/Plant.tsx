import { useEffect, useState } from 'react';
import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import '../../styles/closeup-plant.css';

const TOTAL_DROPS = 3;

function mixHex(fromHex: string, toHex: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const r1 = parseInt(fromHex.slice(1, 3), 16);
  const g1 = parseInt(fromHex.slice(3, 5), 16);
  const b1 = parseInt(fromHex.slice(5, 7), 16);
  const r2 = parseInt(toHex.slice(1, 3), 16);
  const g2 = parseInt(toHex.slice(3, 5), 16);
  const b2 = parseInt(toHex.slice(5, 7), 16);
  const r = Math.round(r1 + (r2 - r1) * clamped);
  const g = Math.round(g1 + (g2 - g1) * clamped);
  const b = Math.round(b1 + (b2 - b1) * clamped);
  return `rgb(${r} ${g} ${b})`;
}

function getStatusLine(step: 'dry' | 'watered', progress: number): string {
  if (step === 'watered') return 'Look at it now.';
  return progress > 0 ? 'More.' : 'It has seen better days. Water it.';
}

function DropCard({ filledCount }: { filledCount: number }) {
  return (
    <aside
      className="plant-card"
      aria-label={`Watering progress: ${filledCount} of ${TOTAL_DROPS} drops`}
    >
      <span className="plant-tape" aria-hidden="true" />
      <p className="plant-card-title">Watering</p>
      <div className="plant-drops" aria-hidden="true">
        {[0, 1, 2].map((index) => {
          const filled = index < filledCount;
          return (
            <svg
              key={index}
              className={`plant-drop ${filled ? 'plant-drop-filled' : ''}`}
              viewBox="0 0 32 40"
            >
              <path
                className="plant-drop-shape"
                d="M 16 3 C 16 3, 28 17, 28 25.5 C 28 32.5, 22.6 37.5, 16 37.5 C 9.4 37.5, 4 32.5, 4 25.5 C 4 17, 16 3, 16 3 Z"
              />
              {filled && (
                <path
                  className="plant-drop-shine"
                  d="M 11.5 23 C 10.8 26.2, 11.8 29.2, 14 31"
                />
              )}
            </svg>
          );
        })}
      </div>
    </aside>
  );
}

function PottedPlant({
  vitality,
  watered,
  isPouring,
  pourCount,
}: {
  vitality: number;
  watered: boolean;
  isPouring: boolean;
  pourCount: number;
}) {
  const droop = 1 - vitality;
  const leafDark = mixHex('#8a8c3c', '#216e3d', vitality);
  const leafMain = mixHex('#aba848', '#2f9150', vitality);
  const leafLight = mixHex('#c4bc5a', '#44b366', vitality);
  const stemColor = mixHex('#7b7d35', '#1d5e35', vitality);
  const veinColor = mixHex('#d6cf78', '#7be098', vitality);
  const soilBase = mixHex('#a88c6c', '#3b2619', vitality);
  const soilRim = mixHex('#8f7354', '#2a1a10', vitality);
  const crackOpacity = Math.max(0, 1 - vitality * 1.45);
  const glossOpacity = watered ? 0.45 : Math.max(0, (vitality - 0.55) * 0.7);

  const leafTransform = (deg: number, liftY: number, scaleY = 1) =>
    `translate(0px, ${(droop * liftY).toFixed(1)}px) rotate(${(droop * deg).toFixed(1)}deg) scaleY(${(
      1 -
      droop * (1 - scaleY)
    ).toFixed(3)})`;

  return (
    <div className="plant-pot-wrap" aria-hidden="true">
      <svg className="plant-pot-svg" viewBox="0 0 340 330">
        {/* Soft shadow cast on shelf */}
        <ellipse cx="170" cy="316" rx="88" ry="11" fill="rgb(8 10 16 / 0.48)" />

        {/* Back layer leaves */}
        <g
          className="plant-leaf-group"
          style={{
            transformOrigin: '148px 206px',
            transform: leafTransform(-24, 18, 0.9),
          }}
        >
          <path
            d="M 148 206 Q 124 146 96 102"
            fill="none"
            stroke="#14161a"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 148 206 Q 124 146 96 102"
            fill="none"
            stroke={stemColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M 102 114 C 60 104, 48 64, 72 44 C 98 30, 134 62, 120 106 Z"
            fill={leafDark}
            stroke="#14161a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M 106 104 Q 90 74 78 54"
            fill="none"
            stroke={veinColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M 74 62 Q 82 50 96 52"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity={glossOpacity}
          />
        </g>

        <g
          className="plant-leaf-group"
          style={{
            transformOrigin: '170px 204px',
            transform: leafTransform(12, 22, 0.86),
          }}
        >
          <path
            d="M 170 204 Q 170 132 168 74"
            fill="none"
            stroke="#14161a"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 170 204 Q 170 132 168 74"
            fill="none"
            stroke={stemColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M 168 92 C 136 68, 144 24, 172 16 C 202 24, 206 70, 174 92 Z"
            fill={leafMain}
            stroke="#14161a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M 170 86 L 171 28"
            fill="none"
            stroke={veinColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M 160 44 Q 166 28 178 28"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity={glossOpacity}
          />
        </g>

        <g
          className="plant-leaf-group"
          style={{
            transformOrigin: '192px 206px',
            transform: leafTransform(25, 18, 0.9),
          }}
        >
          <path
            d="M 192 206 Q 218 148 242 104"
            fill="none"
            stroke="#14161a"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 192 206 Q 218 148 242 104"
            fill="none"
            stroke={stemColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M 234 114 C 218 72, 246 36, 274 50 C 296 66, 282 108, 240 116 Z"
            fill={leafDark}
            stroke="#14161a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M 236 106 Q 252 78 266 58"
            fill="none"
            stroke={veinColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M 250 58 Q 264 56 272 68"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity={glossOpacity}
          />
        </g>

        {/* Mid layer broad leaves */}
        <g
          className="plant-leaf-group"
          style={{
            transformOrigin: '146px 212px',
            transform: leafTransform(-30, 20, 0.92),
          }}
        >
          <path
            d="M 146 212 Q 112 178 76 156"
            fill="none"
            stroke="#14161a"
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <path
            d="M 146 212 Q 112 178 76 156"
            fill="none"
            stroke={stemColor}
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <path
            d="M 94 166 C 52 176, 26 146, 40 118 C 56 96, 100 114, 108 156 Z"
            fill={leafLight}
            stroke="#14161a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M 96 156 Q 70 138 48 126"
            fill="none"
            stroke={veinColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            d="M 54 118 Q 70 112 86 122"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity={glossOpacity}
          />
        </g>

        <g
          className="plant-leaf-group"
          style={{
            transformOrigin: '194px 212px',
            transform: leafTransform(30, 20, 0.92),
          }}
        >
          <path
            d="M 194 212 Q 228 178 264 156"
            fill="none"
            stroke="#14161a"
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <path
            d="M 194 212 Q 228 178 264 156"
            fill="none"
            stroke={stemColor}
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <path
            d="M 246 166 C 234 126, 272 96, 298 118 C 314 142, 290 176, 250 168 Z"
            fill={leafLight}
            stroke="#14161a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M 246 156 Q 270 138 292 126"
            fill="none"
            stroke={veinColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            d="M 262 120 Q 278 112 290 124"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity={glossOpacity}
          />
        </g>

        {/* Front center leaves */}
        <g
          className="plant-leaf-group"
          style={{
            transformOrigin: '162px 214px',
            transform: leafTransform(-16, 16, 0.9),
          }}
        >
          <path
            d="M 162 214 Q 146 168 134 132"
            fill="none"
            stroke="#14161a"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M 162 214 Q 146 168 134 132"
            fill="none"
            stroke={stemColor}
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <path
            d="M 140 144 C 106 132, 102 90, 128 76 C 156 72, 174 114, 152 142 Z"
            fill={leafMain}
            stroke="#14161a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M 142 134 Q 134 108 130 86"
            fill="none"
            stroke={veinColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M 122 92 Q 132 82 144 90"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity={glossOpacity}
          />
        </g>

        <g
          className="plant-leaf-group"
          style={{
            transformOrigin: '182px 214px',
            transform: leafTransform(18, 16, 0.9),
          }}
        >
          <path
            d="M 182 214 Q 198 172 212 138"
            fill="none"
            stroke="#14161a"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M 182 214 Q 198 172 212 138"
            fill="none"
            stroke={stemColor}
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <path
            d="M 204 148 C 186 118, 202 80, 228 84 C 254 94, 248 136, 214 150 Z"
            fill={leafMain}
            stroke="#14161a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M 206 140 Q 216 114 226 94"
            fill="none"
            stroke={veinColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M 212 96 Q 224 90 234 100"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity={glossOpacity}
          />
        </g>

        {/* One small flower when fully watered */}
        {watered && (
          <g className="plant-flower">
            <path
              d="M 178 206 Q 196 142 204 72"
              fill="none"
              stroke="#14161a"
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            <path
              d="M 178 206 Q 196 142 204 72"
              fill="none"
              stroke="#349c57"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <g transform="translate(204 62)">
              <circle cx="0" cy="-12" r="9" fill="#f3efe4" stroke="#14161a" strokeWidth="2.6" />
              <circle cx="11.5" cy="-4" r="9" fill="#f3efe4" stroke="#14161a" strokeWidth="2.6" />
              <circle cx="7" cy="10" r="9" fill="#f3efe4" stroke="#14161a" strokeWidth="2.6" />
              <circle cx="-7" cy="10" r="9" fill="#f3efe4" stroke="#14161a" strokeWidth="2.6" />
              <circle cx="-11.5" cy="-4" r="9" fill="#f3efe4" stroke="#14161a" strokeWidth="2.6" />
              <circle cx="0" cy="0" r="7.5" fill="#ffc857" stroke="#14161a" strokeWidth="2.5" />
              <circle cx="-2" cy="-2" r="2.2" fill="#e87a3d" />
            </g>

            {/* Glossy foliage sparkles */}
            <path
              className="plant-sparkle"
              d="M 122 44 L 125 52 L 133 55 L 125 58 L 122 66 L 119 58 L 111 55 L 119 52 Z"
            />
            <path
              className="plant-sparkle plant-sparkle-2"
              d="M 254 80 L 256 86 L 262 88 L 256 90 L 254 96 L 252 90 L 246 88 L 252 86 Z"
            />
            <path
              className="plant-sparkle plant-sparkle-3"
              d="M 88 100 L 90 105 L 95 107 L 90 109 L 88 114 L 86 109 L 81 107 L 86 105 Z"
            />
          </g>
        )}

        {/* Terracotta pot rim back & soil bed */}
        <ellipse cx="170" cy="212" rx="78" ry="18" fill={soilRim} stroke="#14161a" strokeWidth="3.2" />
        <ellipse cx="170" cy="214" rx="71" ry="14" fill={soilBase} />

        {/* Cracks in dry soil */}
        <g opacity={crackOpacity} stroke="#4f3b29" strokeWidth="2.2" strokeLinecap="round" fill="none">
          <path d="M 118 214 L 132 210 L 142 217 L 154 213" />
          <path d="M 178 208 L 188 215 L 204 211 L 216 218" />
          <path d="M 148 220 L 164 217 L 174 223" />
        </g>

        {/* Pouring splash ripples on soil */}
        {isPouring && (
          <g key={pourCount} className="plant-splash">
            <ellipse cx="172" cy="214" rx="22" ry="6" fill="none" stroke="#9ee6ff" strokeWidth="2.8" />
            <circle cx="158" cy="204" r="3.5" fill="#9ee6ff" />
            <circle cx="186" cy="202" r="3" fill="#c9f3ff" />
            <circle cx="172" cy="198" r="2.6" fill="#9ee6ff" />
          </g>
        )}

        {/* Small paper tag poked into the soil */}
        <g transform="translate(96 154) rotate(-8)">
          <rect x="34" y="42" width="7" height="32" rx="2.5" fill="#c89a66" stroke="#14161a" strokeWidth="2.4" />
          <rect
            x="0"
            y="0"
            width="76"
            height="46"
            rx="4"
            fill="#f3efe4"
            stroke="#14161a"
            strokeWidth="2.6"
          />
          <line x1="8" y1="22" x2="68" y2="22" stroke="rgb(20 22 26 / 0.14)" strokeWidth="1.2" />
          <line x1="8" y1="36" x2="68" y2="36" stroke="rgb(20 22 26 / 0.14)" strokeWidth="1.2" />
          <text className="plant-tag-text" x="38" y="19" textAnchor="middle">
            Water me.
          </text>
          <text className="plant-tag-text" x="38" y="34" textAnchor="middle">
            Please.
          </text>
        </g>

        {/* Terracotta pot body */}
        <path
          d="M 102 224 L 116 306 C 118 314, 222 314, 224 306 L 238 224 Z"
          fill="#c45a33"
          stroke="#14161a"
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
        {/* Warm lamp highlight on left of pot */}
        <path
          d="M 116 232 L 127 298"
          stroke="#e27c52"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.55"
        />
        {/* Navy-tinted night shadow on right of pot */}
        <path
          d="M 206 226 L 238 224 L 224 306 C 223 310, 206 312, 196 312 Z"
          fill="rgb(20 22 38 / 0.24)"
        />
        {/* Terracotta rim lip */}
        <path
          d="M 90 212 C 90 222, 250 222, 250 212 L 246 234 C 246 244, 94 244, 94 234 Z"
          fill="#d4683e"
          stroke="#14161a"
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
        <path
          d="M 104 224 Q 140 230 168 229"
          fill="none"
          stroke="#f09268"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    </div>
  );
}

function WateringCanButton({
  canWater,
  isPouring,
  pourCount,
  onWater,
}: {
  canWater: boolean;
  isPouring: boolean;
  pourCount: number;
  onWater: () => void;
}) {
  return (
    <button
      type="button"
      className={`plant-can-btn ${canWater ? 'plant-can-active' : ''} ${isPouring ? 'plant-can-pouring' : ''}`}
      onClick={onWater}
      disabled={!canWater}
      aria-label={canWater ? 'Water the plant with the watering can' : 'Watering can'}
    >
      <svg className="plant-can-svg" viewBox="0 0 210 170" aria-hidden="true">
        {/* Pouring water stream attached to spout */}
        {isPouring && (
          <g key={pourCount} className="plant-pour-stream">
            <path
              className="plant-pour-arc"
              d="M 26 58 Q -8 82 -20 142"
              fill="none"
              stroke="#7fd8ff"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              className="plant-pour-arc plant-pour-arc-2"
              d="M 22 66 Q -2 92 -10 148"
              fill="none"
              stroke="#bceeff"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              className="plant-pour-arc plant-pour-arc-3"
              d="M 30 62 Q 6 94 2 146"
              fill="none"
              stroke="#67c7f5"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Shadow under can */}
        <ellipse cx="122" cy="156" rx="54" ry="8" fill="rgb(8 10 16 / 0.42)" />

        {/* Rear curved handle */}
        <path
          d="M 156 64 C 194 60, 198 118, 158 128"
          fill="none"
          stroke="#14161a"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M 156 64 C 194 60, 198 118, 158 128"
          fill="none"
          stroke="#1e8a8a"
          strokeWidth="8.5"
          strokeLinecap="round"
        />

        {/* Top carry arch */}
        <path
          d="M 88 64 C 94 26, 154 26, 158 64"
          fill="none"
          stroke="#14161a"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M 88 64 C 94 26, 154 26, 158 64"
          fill="none"
          stroke="#28a3a3"
          strokeWidth="7.5"
          strokeLinecap="round"
        />

        {/* Spout pointing left toward plant */}
        <path
          d="M 86 116 L 34 64 L 44 54 L 92 94 Z"
          fill="#1f8c8c"
          stroke="#14161a"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Spout rose (sprinkler head) */}
        <ellipse
          cx="32"
          cy="56"
          rx="10"
          ry="16"
          transform="rotate(-44 32 56)"
          fill="#ffc857"
          stroke="#14161a"
          strokeWidth="3"
        />
        <ellipse
          cx="28"
          cy="59"
          rx="5"
          ry="11"
          transform="rotate(-44 28 59)"
          fill="#c98e26"
        />

        {/* Main teal body */}
        <path
          d="M 82 64 L 160 64 L 166 144 C 166 152, 76 152, 76 144 Z"
          fill="#229696"
          stroke="#14161a"
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
        {/* Top opening lip */}
        <ellipse cx="121" cy="64" rx="39" ry="9" fill="#135c5c" stroke="#14161a" strokeWidth="3.2" />
        <path
          d="M 82 64 C 96 58, 132 58, 146 64 C 132 69, 96 69, 82 64 Z"
          fill="#2fb0b0"
          stroke="#14161a"
          strokeWidth="2.4"
        />
        {/* Warm highlight & night shadow on can body */}
        <path
          d="M 94 80 L 90 136"
          stroke="#59c9c9"
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M 142 66 L 160 64 L 166 144 C 165 148, 150 150, 140 150 Z"
          fill="rgb(16 24 38 / 0.24)"
        />
      </svg>
      {canWater && <span className="plant-action-tag">Water</span>}
    </button>
  );
}

export function Plant({ state, actions }: CloseUpProps) {
  const { step } = state.plant;
  const progress = Math.max(0, Math.min(1, state.plant.progress));
  const watered = step === 'watered';
  const vitality = watered ? 1 : progress;
  const filledDrops = watered ? TOTAL_DROPS : Math.min(TOTAL_DROPS, Math.round(progress * TOTAL_DROPS));

  const [pourCount, setPourCount] = useState(0);
  const [isPouring, setIsPouring] = useState(false);

  useEffect(() => {
    if (pourCount === 0) return;
    setIsPouring(true);
    const timer = window.setTimeout(() => setIsPouring(false), 540);
    return () => window.clearTimeout(timer);
  }, [pourCount]);

  const handleWater = () => {
    if (step === 'dry') {
      setPourCount((count) => count + 1);
      actions.act('water_plant');
    }
  };

  return (
    <CloseUp title="Plant" backdrop="wall" onClose={actions.close}>
      <div className={`plant-scene plant-step-${step}`}>
        <div className="plant-workspace">
          <div className="plant-wall-overlay">
            <DropCard filledCount={filledDrops} />
          </div>

          <div className="plant-stage">
            <div className="plant-left-spacer" aria-hidden="true" />
            <div className="plant-center">
              <PottedPlant
                vitality={vitality}
                watered={watered}
                isPouring={isPouring}
                pourCount={pourCount}
              />
            </div>
            <div className="plant-right">
              <WateringCanButton
                canWater={step === 'dry'}
                isPouring={isPouring}
                pourCount={pourCount}
                onWater={handleWater}
              />
            </div>
          </div>

          <div className="plant-shelf" aria-hidden="true">
            <div className="plant-shelf-top" />
            <div className="plant-shelf-legs">
              <span className="plant-shelf-leg" />
              <span className="plant-shelf-leg" />
            </div>
          </div>
        </div>

        <p className="plant-status" aria-live="polite">
          {getStatusLine(step, progress)}
        </p>
      </div>
    </CloseUp>
  );
}

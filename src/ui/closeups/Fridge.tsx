import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import '../../styles/closeup-fridge.css';

interface ListItem {
  key: 'noodles' | 'egg' | 'veggies';
  label: string;
  done: boolean;
}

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
      {/* Back row of eggs */}
      <ellipse cx="36" cy="36" rx="14" ry="18" fill="#efe3ce" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="66" cy="34" rx="14" ry="18" fill="#e5c095" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="96" cy="36" rx="14" ry="18" fill="#f5ede0" stroke="#14161a" strokeWidth="3" />
      {/* Highlights on back eggs */}
      <ellipse cx="31" cy="29" rx="3.5" ry="6" fill="rgb(255 255 255 / 0.55)" />
      <ellipse cx="61" cy="27" rx="3.5" ry="6" fill="rgb(255 255 255 / 0.45)" />
      <ellipse cx="91" cy="29" rx="3.5" ry="6" fill="rgb(255 255 255 / 0.55)" />

      {/* Front row of eggs */}
      <ellipse cx="30" cy="48" rx="15" ry="19" fill="#f6efe2" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="66" cy="48" rx="15" ry="19" fill="#f3e6cf" stroke="#14161a" strokeWidth="3" />
      <ellipse cx="102" cy="48" rx="15" ry="19" fill="#e2b889" stroke="#14161a" strokeWidth="3" />
      {/* Highlights on front eggs */}
      <ellipse cx="25" cy="40" rx="3.8" ry="6.5" fill="rgb(255 255 255 / 0.6)" />
      <ellipse cx="61" cy="40" rx="3.8" ry="6.5" fill="rgb(255 255 255 / 0.55)" />
      <ellipse cx="97" cy="40" rx="3.8" ry="6.5" fill="rgb(255 255 255 / 0.45)" />

      {/* Moulded cardboard egg tray */}
      <path
        d="M 8 50 L 22 50 Q 30 60 38 50 L 56 50 Q 66 60 76 50 L 94 50 Q 102 60 110 50 L 124 50 L 118 78 Q 116 83 110 83 L 22 83 Q 16 83 14 78 Z"
        fill="#c8b08a"
        stroke="#14161a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M 16 64 L 116 64"
        stroke="#9e8560"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M 48 53 L 46 80 M 84 53 L 86 80"
        stroke="#9e8560"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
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
      {/* Spring onions */}
      <g>
        <path
          d="M 18 72 L 58 22"
          stroke="#2f8f4e"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M 18 72 L 58 22"
          stroke="#14161a"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
          opacity="0.28"
        />
        <path
          d="M 28 76 L 74 28"
          stroke="#46ad65"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        {/* White bulbs */}
        <ellipse cx="20" cy="70" rx="8" ry="6" transform="rotate(-38 20 70)" fill="#f3efe4" stroke="#14161a" strokeWidth="2.8" />
        <ellipse cx="30" cy="75" rx="8" ry="6" transform="rotate(-34 30 75)" fill="#f3efe4" stroke="#14161a" strokeWidth="2.8" />
        {/* Little tie band */}
        <path d="M 38 52 L 49 62" stroke="#b3261e" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* Carrot */}
      <g>
        {/* Leafy top */}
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

      {/* Red chillies */}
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

function MilkCarton() {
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

function PickleJar() {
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

function LeftoverBox() {
  return (
    <div className="fridge-leftover" aria-hidden="true">
      <span className="fridge-leftover-lid" />
      <span className="fridge-leftover-tub">
        <span className="fridge-leftover-label">Do not open</span>
      </span>
    </div>
  );
}

function FoilBowl() {
  return (
    <svg className="fridge-bg-svg fridge-foil-svg" viewBox="0 0 74 52" aria-hidden="true">
      <path
        d="M 10 22 C 10 42, 24 46, 37 46 C 50 46, 64 42, 64 22 Z"
        fill="#96a3b5"
        stroke="#14161a"
        strokeWidth="2.6"
      />
      <path
        d="M 6 22 Q 20 10 37 14 Q 54 10 68 22 Q 50 26 37 25 Q 24 26 6 22 Z"
        fill="#cfd8e3"
        stroke="#14161a"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DoorRacks() {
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

function ShoppingList({ items }: { items: ListItem[] }) {
  return (
    <aside className="fridge-list" aria-label="Shopping list">
      <span className="fridge-tape" aria-hidden="true" />
      <p className="fridge-list-title">Shopping list</p>
      <ul className="fridge-list-items">
        {items.map((item) => (
          <li key={item.key} className={`fridge-list-row ${item.done ? 'fridge-list-done' : ''}`}>
            <span className="fridge-list-box" aria-hidden="true">
              {item.done && (
                <svg className="fridge-list-tick" viewBox="0 0 16 16">
                  <path d="M3 8.5L6.5 12L13.5 4.5" />
                </svg>
              )}
            </span>
            <span className="fridge-list-text">{item.label}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function IngredientsTray({ groceries }: { groceries: CloseUpProps['state']['groceries'] }) {
  return (
    <section className="fridge-tray" aria-label="Your ingredients">
      <div className="fridge-tray-rim" aria-hidden="true" />
      <div className="fridge-tray-deck">
        <div className={`fridge-tray-slot ${groceries.noodles ? 'fridge-tray-filled' : ''}`}>
          {groceries.noodles && <NoodlePacketArt compact />}
        </div>
        <div className={`fridge-tray-slot ${groceries.egg ? 'fridge-tray-filled' : ''}`}>
          {groceries.egg && <EggTrayArt compact />}
        </div>
        <div className={`fridge-tray-slot ${groceries.veggies ? 'fridge-tray-filled' : ''}`}>
          {groceries.veggies && <VeggiesArt compact />}
        </div>
      </div>
      <div className="fridge-tray-front">
        <span className="fridge-tray-plate">Your ingredients</span>
      </div>
    </section>
  );
}

export function Fridge({ state, actions }: CloseUpProps) {
  const { noodles, egg, veggies } = state.groceries;
  const allTaken = noodles && egg && veggies;

  const listItems: ListItem[] = [
    { key: 'noodles', label: 'Noodles', done: noodles },
    { key: 'egg', label: 'Eggs', done: egg },
    { key: 'veggies', label: 'Vegetables', done: veggies },
  ];

  return (
    <CloseUp title="Fridge" backdrop="kitchen" onClose={actions.close}>
      <div className={`fridge-scene ${allTaken ? 'fridge-done' : 'fridge-open'}`}>
        <div className="fridge-workspace">
          <div className="fridge-appliance">
            <div className="fridge-cabinet">
              <div className="fridge-gasket">
                <div className="fridge-interior">
                  <div className="fridge-light-bar" aria-hidden="true">
                    <span className="fridge-light-bulb" />
                  </div>

                  {/* Top shelf: milk, jar, and noodles */}
                  <div className="fridge-shelf">
                    <div className="fridge-shelf-row">
                      <div className="fridge-bg-group">
                        <MilkCarton />
                        <PickleJar />
                      </div>

                      <div className="fridge-item-spot">
                        {noodles ? (
                          <span className="fridge-empty-spot" aria-hidden="true" />
                        ) : (
                          <button
                            type="button"
                            className="fridge-item-btn fridge-noodles-btn"
                            onClick={() => actions.act('take_noodles')}
                            aria-label="Take 2-minute noodles (allegedly)"
                          >
                            <NoodlePacketArt />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="fridge-glass" aria-hidden="true" />
                  </div>

                  {/* Middle shelf: egg tray and sad leftover box */}
                  <div className="fridge-shelf">
                    <div className="fridge-shelf-row">
                      <div className="fridge-item-spot">
                        {egg ? (
                          <span className="fridge-empty-spot" aria-hidden="true" />
                        ) : (
                          <button
                            type="button"
                            className="fridge-item-btn fridge-eggs-btn"
                            onClick={() => actions.act('take_egg')}
                            aria-label="Take eggs"
                          >
                            <EggTrayArt />
                          </button>
                        )}
                      </div>

                      <div className="fridge-bg-group">
                        <LeftoverBox />
                      </div>
                    </div>
                    <div className="fridge-glass" aria-hidden="true" />
                  </div>

                  {/* Bottom shelf: vegetables and calm foil bowl */}
                  <div className="fridge-shelf fridge-shelf-bottom">
                    <div className="fridge-shelf-row">
                      <div className="fridge-item-spot">
                        {veggies ? (
                          <span className="fridge-empty-spot" aria-hidden="true" />
                        ) : (
                          <button
                            type="button"
                            className="fridge-item-btn fridge-veggies-btn"
                            onClick={() => actions.act('take_veggies')}
                            aria-label="Take vegetables"
                          >
                            <VeggiesArt />
                          </button>
                        )}
                      </div>

                      <div className="fridge-bg-group">
                        <FoilBowl />
                      </div>
                    </div>
                    <div className="fridge-glass" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>

            <div className="fridge-hinges" aria-hidden="true">
              <span className="fridge-hinge" />
              <span className="fridge-hinge" />
            </div>

            <DoorRacks />
          </div>

          <div className="fridge-side">
            <ShoppingList items={listItems} />
            <IngredientsTray groceries={state.groceries} />
          </div>

          <div className="fridge-counter" aria-hidden="true" />
        </div>

        <p className="fridge-status" aria-live="polite">
          {allTaken ? 'Got everything. Off to the stove.' : 'Take what you need for dinner.'}
        </p>
      </div>
    </CloseUp>
  );
}

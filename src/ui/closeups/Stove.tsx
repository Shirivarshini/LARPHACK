import { DISHES } from '../../dishes';
import type { DishId } from '../../types/game';
import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import { Cookware, FoodItemButton, PrepItemButton, ServeItemButton, TurnButton } from './stoveArt';
import type { StovePhase } from './stoveArt';
import '../../styles/closeup-stove.css';

type StepStatus = 'idle' | 'current' | 'done';

const DISH_RECIPE: Record<DishId, { title: string; steps: readonly [string, string, string, string] }> = {
  noodles: { title: 'Egg noodles', steps: ['Water', 'Heat', 'Noodles', 'Eat'] },
  rice: { title: 'Fried rice', steps: ['Oil', 'Heat', 'Fry & stir', 'Eat'] },
  toastie: { title: 'Cheese toastie', steps: ['Butter', 'Heat', 'Toast & flip', 'Eat'] },
};

function getPhase(cooking: CloseUpProps['state']['cooking']): StovePhase {
  if (cooking.step === 'heating') return cooking.progress >= 1 ? 'heated' : 'heating';
  if (cooking.step === 'cooking') return cooking.canTurn ? 'turn' : 'cooking';
  return cooking.step;
}

function getStepStatus(index: number, phase: StovePhase): StepStatus {
  const currentMap: Record<StovePhase, number> = {
    empty: 0,
    prepped: 1,
    heating: 1,
    heated: 2,
    cooking: 2,
    turn: 2,
    ready: 3,
  };
  const current = currentMap[phase];
  if (index < current) return 'done';
  if (index === current) return 'current';
  return 'idle';
}

function statusLine(dish: DishId, phase: StovePhase, hasFood: boolean, turns: number): string {
  if (phase === 'heated' && !hasFood) {
    if (dish === 'noodles') return 'Boiling! Get the ingredients from the fridge.';
    if (dish === 'rice') return 'Oil is hot. Get the ingredients from the fridge.';
    return 'Butter is melted. Get the ingredients from the fridge.';
  }
  switch (dish) {
    case 'rice':
      switch (phase) {
        case 'empty': return 'Pour oil into the wok.';
        case 'prepped': return 'Turn on the stove.';
        case 'heating': return 'Heating the pan. You can walk away.';
        case 'heated': return 'Oil is hot! Add the rice, egg and vegetables.';
        case 'cooking': return 'Rice is frying. Almost time to stir.';
        case 'turn': return `Stir the rice (${turns + 1} of ${DISHES.rice.turns}).`;
        case 'ready': return 'Fried rice is ready.';
      }
    case 'toastie':
      switch (phase) {
        case 'empty': return 'Butter the frying pan.';
        case 'prepped': return 'Turn on the stove.';
        case 'heating': return 'Melting the butter. You can walk away.';
        case 'heated': return 'Butter is sizzling! Add the toastie.';
        case 'cooking': return turns > 0 ? 'Toasting the other side. Almost dinner.' : 'Toasting. Wait to flip it.';
        case 'turn': return 'Flip the cheese toastie.';
        case 'ready': return 'Cheese toastie is ready.';
      }
    case 'noodles':
      switch (phase) {
        case 'empty': return 'Pour water into the pot.';
        case 'prepped': return 'Turn on the stove.';
        case 'heating': return 'Heating up. You can walk away.';
        case 'heated': return 'Boiling! Add everything to the pot.';
        case 'cooking':
        case 'turn': return 'Cooking. Almost dinner.';
        case 'ready': return 'Dinner is ready.';
      }
  }
}

function ProgressMeter({ dish, phase, progress }: { dish: DishId; phase: StovePhase; progress: number }) {
  const show = phase === 'heating' || phase === 'cooking' || phase === 'turn';
  if (!show) return null;

  const pct = Math.round(progress * 100);
  const label = phase === 'heating' ? DISHES[dish].heating : DISHES[dish].cooking;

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
  dish,
  phase,
  progress,
  turns,
  onKnobClick,
  onTurnClick,
}: {
  dish: DishId;
  phase: StovePhase;
  progress: number;
  turns: number;
  onKnobClick: () => void;
  onTurnClick: () => void;
}) {
  const flameOn = phase === 'heating' || phase === 'heated' || phase === 'cooking' || phase === 'turn';
  const knobActive = phase === 'prepped';

  return (
    <div className="stove-unit">
      <div className="stove-top-deck">
        <div className="stove-burner-zone stove-burner-left">
          <Cookware dish={dish} phase={phase} progress={progress} turns={turns} />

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

        <div className="stove-burner-zone stove-burner-right">
          {phase === 'turn' ? (
            <TurnButton dish={dish} onClick={onTurnClick} />
          ) : (
            <ProgressMeter dish={dish} phase={phase} progress={progress} />
          )}
          <div className="stove-grate stove-grate-small" aria-hidden="true">
            <span className="stove-burner-ring stove-burner-ring-small" />
          </div>
        </div>
      </div>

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

function RecipeCard({ dish, phase }: { dish: DishId; phase: StovePhase }) {
  const recipe = DISH_RECIPE[dish];
  return (
    <aside className="stove-recipe" aria-label={`${recipe.title} recipe steps`}>
      <span className="stove-tape" aria-hidden="true" />
      <p className="stove-recipe-title">{recipe.title}</p>
      <ol className="stove-recipe-list">
        {recipe.steps.map((step, index) => {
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

export function Stove({ state, actions }: CloseUpProps) {
  const dish = state.dish;
  const phase = getPhase(state.cooking);
  const hasFood = DISHES[dish].ingredients.every((id) => state.groceries[id]);
  const progress = Math.max(0, Math.min(1, state.cooking.progress));
  const turns = state.cooking.turns;

  return (
    <CloseUp title="Stove" backdrop="kitchen" onClose={actions.close}>
      <div className={`stove-scene stove-dish-${dish} stove-phase-${phase}`}>
        <div className="stove-workspace">
          <div className="stove-main">
            <GasStove
              dish={dish}
              phase={phase}
              progress={progress}
              turns={turns}
              onKnobClick={() => {
                if (phase === 'prepped') actions.act('stove_on');
              }}
              onTurnClick={() => {
                if (phase === 'turn') actions.act('turn');
              }}
            />
          </div>

          <div className="stove-side">
            <RecipeCard dish={dish} phase={phase} />

            <div className="stove-items">
              <PrepItemButton
                dish={dish}
                active={phase === 'empty'}
                onClick={() => {
                  if (phase === 'empty') actions.act('prep');
                }}
              />
              <FoodItemButton
                dish={dish}
                active={phase === 'heated' && hasFood}
                onClick={() => {
                  if (phase === 'heated' && hasFood) actions.act('add_food');
                }}
              />
              <ServeItemButton
                dish={dish}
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
          {statusLine(dish, phase, hasFood, turns)}
        </p>
      </div>
    </CloseUp>
  );
}

import { DISHES } from '../../dishes';
import type { IngredientId } from '../../types/game';
import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import { DoorRacks, INGREDIENT_LABELS, IngredientArt, MilkCarton, PickleJar } from './fridgeArt';
import '../../styles/closeup-fridge.css';

interface ShelfSlotProps {
  id: IngredientId;
  needed: boolean;
  taken: boolean;
  onTake: (id: IngredientId) => void;
}

function ShelfSlot({ id, needed, taken, onTake }: ShelfSlotProps) {
  if (!needed) {
    return (
      <div className="fridge-item-spot fridge-item-passive" aria-hidden="true">
        <IngredientArt id={id} />
      </div>
    );
  }

  return (
    <div className="fridge-item-spot">
      {taken ? (
        <span className="fridge-empty-spot" aria-hidden="true" />
      ) : (
        <button
          type="button"
          className={`fridge-item-btn fridge-${id}-btn`}
          onClick={() => onTake(id)}
          aria-label={INGREDIENT_LABELS[id].take}
        >
          <IngredientArt id={id} />
        </button>
      )}
    </div>
  );
}

function ShoppingList({
  dishName,
  ingredients,
  groceries,
}: {
  dishName: string;
  ingredients: IngredientId[];
  groceries: CloseUpProps['state']['groceries'];
}) {
  return (
    <aside className="fridge-list" aria-label="Shopping list">
      <span className="fridge-tape" aria-hidden="true" />
      <p className="fridge-list-title">Tonight: {dishName}</p>
      <ul className="fridge-list-items">
        {ingredients.map((id) => {
          const done = groceries[id];
          return (
            <li key={id} className={`fridge-list-row ${done ? 'fridge-list-done' : ''}`}>
              <span className="fridge-list-box" aria-hidden="true">
                {done && (
                  <svg className="fridge-list-tick" viewBox="0 0 16 16">
                    <path d="M3 8.5L6.5 12L13.5 4.5" />
                  </svg>
                )}
              </span>
              <span className="fridge-list-text">{INGREDIENT_LABELS[id].list}</span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

function IngredientsTray({
  ingredients,
  groceries,
}: {
  ingredients: IngredientId[];
  groceries: CloseUpProps['state']['groceries'];
}) {
  return (
    <section className="fridge-tray" aria-label="Your ingredients">
      <div className="fridge-tray-rim" aria-hidden="true" />
      <div className="fridge-tray-deck">
        {ingredients.map((id) => (
          <div key={id} className={`fridge-tray-slot ${groceries[id] ? 'fridge-tray-filled' : ''}`}>
            {groceries[id] && <IngredientArt id={id} compact />}
          </div>
        ))}
      </div>
      <div className="fridge-tray-front">
        <span className="fridge-tray-plate">Your ingredients</span>
      </div>
    </section>
  );
}

export function Fridge({ state, actions }: CloseUpProps) {
  const dish = DISHES[state.dish];
  const needed = new Set<IngredientId>(dish.ingredients);
  const allTaken = dish.ingredients.every((id) => state.groceries[id]);

  const handleTake = (id: IngredientId) => {
    if (needed.has(id) && !state.groceries[id]) {
      actions.act(`take_${id}`);
    }
  };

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

                  {/* Top shelf: milk, noodles, cold rice */}
                  <div className="fridge-shelf">
                    <div className="fridge-shelf-row">
                      <div className="fridge-bg-group">
                        <MilkCarton />
                      </div>
                      <ShelfSlot id="noodles" needed={needed.has('noodles')} taken={state.groceries.noodles} onTake={handleTake} />
                      <ShelfSlot id="rice" needed={needed.has('rice')} taken={state.groceries.rice} onTake={handleTake} />
                    </div>
                    <div className="fridge-glass" aria-hidden="true" />
                  </div>

                  {/* Middle shelf: eggs, cheese, bread */}
                  <div className="fridge-shelf">
                    <div className="fridge-shelf-row">
                      <ShelfSlot id="egg" needed={needed.has('egg')} taken={state.groceries.egg} onTake={handleTake} />
                      <ShelfSlot id="cheese" needed={needed.has('cheese')} taken={state.groceries.cheese} onTake={handleTake} />
                      <ShelfSlot id="bread" needed={needed.has('bread')} taken={state.groceries.bread} onTake={handleTake} />
                    </div>
                    <div className="fridge-glass" aria-hidden="true" />
                  </div>

                  {/* Bottom shelf: vegetables, tomatoes, pickle jar */}
                  <div className="fridge-shelf fridge-shelf-bottom">
                    <div className="fridge-shelf-row">
                      <ShelfSlot id="veggies" needed={needed.has('veggies')} taken={state.groceries.veggies} onTake={handleTake} />
                      <ShelfSlot id="tomato" needed={needed.has('tomato')} taken={state.groceries.tomato} onTake={handleTake} />
                      <div className="fridge-bg-group">
                        <PickleJar />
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
            <ShoppingList dishName={dish.name} ingredients={dish.ingredients} groceries={state.groceries} />
            <IngredientsTray ingredients={dish.ingredients} groceries={state.groceries} />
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

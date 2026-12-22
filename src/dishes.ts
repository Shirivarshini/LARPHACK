// What can be for dinner. To add a dish: an entry here, its art in the fridge and on the stove, and its id in types/game.ts.
import type { DishId, IngredientId } from './types/game';

export interface Dish {
  name: string;
  ingredients: IngredientId[];
  heatSeconds: number;
  cookSeconds: number;
  turns: number; // stirs or flips while it cooks
  prompts: { prep: string; add: string; turn: string; eat: string }; // after "Press E to"
  heating: string;
  cooking: string;
}

export const DISHES: Record<DishId, Dish> = {
  noodles: {
    name: 'egg noodles', ingredients: ['noodles', 'egg', 'veggies'], heatSeconds: 5, cookSeconds: 5, turns: 0,
    prompts: { prep: 'add water', add: 'add the noodles', turn: 'stir', eat: 'eat' },
    heating: 'Heating the water', cooking: 'Noodles are cooking',
  },
  rice: {
    name: 'fried rice', ingredients: ['rice', 'egg', 'veggies'], heatSeconds: 4, cookSeconds: 4, turns: 3,
    prompts: { prep: 'oil the pan', add: 'add the rice', turn: 'stir', eat: 'eat' },
    heating: 'Heating the pan', cooking: 'Rice is frying',
  },
  toastie: {
    name: 'a cheese toastie', ingredients: ['bread', 'cheese', 'tomato'], heatSeconds: 4, cookSeconds: 5, turns: 1,
    prompts: { prep: 'butter the pan', add: 'add the toastie', turn: 'flip it', eat: 'eat' },
    heating: 'Melting the butter', cooking: 'Toasting',
  },
};
export const DISH_IDS = Object.keys(DISHES) as DishId[];

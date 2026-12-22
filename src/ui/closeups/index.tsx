import type { ComponentType } from 'react';
import type { StationId } from '../../types/game';
import { Breaker } from './Breaker';
import { Charger } from './Charger';
import type { CloseUpProps } from './CloseUp';
import { Desktop } from './Desktop';
import { Fridge } from './Fridge';
import { Laptop } from './Laptop';
import { Printer } from './Printer';
import { Router } from './Router';
import { Sink } from './Sink';
import { Stove } from './Stove';
import { Washer } from './Washer';

/** The desk shows the laptop, until there are pages to staple and file. */
function Desk(props: CloseUpProps) {
  const { step } = props.state.hardCopy;
  return step === 'carrying' || step === 'stapled' ? <Desktop {...props} /> : <Laptop {...props} />;
}

/** The bed has no close-up: the character lies down in the room instead. */
const screens: Record<Exclude<StationId, 'bed'>, ComponentType<CloseUpProps>> = {
  desk: Desk,
  breaker: Breaker,
  charger: Charger,
  router: Router,
  printer: Printer,
  stove: Stove,
  fridge: Fridge,
  sink: Sink,
  washer: Washer,
};

/** The full-screen 2D view of whatever object is open, if any. */
export function OpenCloseUp(props: CloseUpProps) {
  const { openStation } = props.state;
  const Screen = openStation && openStation !== 'bed' && screens[openStation];
  return Screen ? <Screen {...props} /> : null;
}

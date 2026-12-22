import type { ComponentType } from 'react';
import type { StationId } from '../../types/game';
import { Bin } from './Bin';
import { Breaker } from './Breaker';
import { Cat } from './Cat';
import { Charger } from './Charger';
import type { CloseUpProps } from './CloseUp';
import { Coffee } from './Coffee';
import { Desktop } from './Desktop';
import { Door } from './Door';
import { Fridge } from './Fridge';
import { Laptop } from './Laptop';
import { Plant } from './Plant';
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

/** The bed and the chute have no close-up. They work right in the room. */
const screens: Partial<Record<StationId, ComponentType<CloseUpProps>>> = {
  desk: Desk,
  breaker: Breaker,
  charger: Charger,
  router: Router,
  printer: Printer,
  stove: Stove,
  fridge: Fridge,
  sink: Sink,
  washer: Washer,
  plant: Plant,
  cat: Cat,
  bin: Bin,
  coffee: Coffee,
  door: Door,
};

/** The full-screen 2D view of whatever object is open, if any. */
export function OpenCloseUp(props: CloseUpProps) {
  const { openStation } = props.state;
  const Screen = openStation && screens[openStation];
  return Screen ? <Screen {...props} /> : null;
}

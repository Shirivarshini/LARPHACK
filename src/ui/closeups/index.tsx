import type { ComponentType } from 'react';
import type { StationId } from '../../types/game';
import { Breaker } from './Breaker';
import { Charger } from './Charger';
import type { CloseUpProps } from './CloseUp';
import { Desktop } from './Desktop';
import { Laptop } from './Laptop';
import { Printer } from './Printer';
import { Router } from './Router';
import { Stove } from './Stove';
import { Washer } from './Washer';

/** The desk shows the laptop, until there are pages to staple and file. */
function Desk(props: CloseUpProps) {
  const { step } = props.state.hardCopy;
  return step === 'carrying' || step === 'stapled' ? <Desktop {...props} /> : <Laptop {...props} />;
}

const screens: Record<StationId, ComponentType<CloseUpProps>> = {
  desk: Desk,
  breaker: Breaker,
  charger: Charger,
  router: Router,
  printer: Printer,
  stove: Stove,
  washer: Washer,
};

/** The full-screen 2D view of whatever object is open, if any. */
export function OpenCloseUp(props: CloseUpProps) {
  const Screen = props.state.openStation && screens[props.state.openStation];
  return Screen ? <Screen {...props} /> : null;
}

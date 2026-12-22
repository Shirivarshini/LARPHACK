import type { ComponentType } from 'react';
import type { StationId } from '../../types/game';
import { Breaker } from './Breaker';
import { Charger } from './Charger';
import type { CloseUpProps } from './CloseUp';
import { Laptop } from './Laptop';
import { Router } from './Router';

const screens: Partial<Record<StationId, ComponentType<CloseUpProps>>> = {
  desk: Laptop,
  breaker: Breaker,
  charger: Charger,
  router: Router,
};

/** The full-screen 2D view of whatever object is open, if any. */
export function OpenCloseUp(props: CloseUpProps) {
  const Screen = props.state.openStation && screens[props.state.openStation];
  return Screen ? <Screen {...props} /> : null;
}

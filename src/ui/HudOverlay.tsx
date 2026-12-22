import { useSyncExternalStore } from 'react';
import type { GameHandle } from '../types/game';
import { OpenCloseUp } from './closeups';
import { EndScreen } from './EndScreen';
import { Eyelids } from './Eyelids';
import { Hud } from './Hud';
import { TitleScreen } from './TitleScreen';
import '../styles/hud.css';

export function HudOverlay({ game }: { game: GameHandle }) {
  const state = useSyncExternalStore(game.subscribe, game.getState);

  if (state.phase === 'title') return <TitleScreen onStart={game.actions.start} />;
  return (
    <>
      <OpenCloseUp state={state} actions={game.actions} />
      <Eyelids state={state} actions={game.actions} />
      <Hud state={state} />
      {state.result && (
        <EndScreen
          result={state.result}
          timeLeft={state.timeLeft}
          submitted={state.hardCopy.step !== 'locked'}
          actions={game.actions}
        />
      )}
    </>
  );
}

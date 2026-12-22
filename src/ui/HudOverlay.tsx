import { useSyncExternalStore } from 'react';
import type { GameHandle } from '../types/game';
import { EndScreen } from './EndScreen';
import { Hud } from './Hud';
import { TitleScreen } from './TitleScreen';
import '../styles/hud.css';

export function HudOverlay({ game }: { game: GameHandle }) {
  const state = useSyncExternalStore(game.subscribe, game.getState);

  if (state.phase === 'title') return <TitleScreen onStart={game.actions.start} />;
  return (
    <>
      <Hud state={state} />
      {state.result && (
        <EndScreen result={state.result} timeLeft={state.timeLeft} actions={game.actions} />
      )}
    </>
  );
}

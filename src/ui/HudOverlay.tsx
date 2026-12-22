import { useSyncExternalStore } from 'react';
import type { GameHandle } from '../types/game';
import { OpenCloseUp } from './closeups';
import { EndScreen } from './EndScreen';
import { Eyelids } from './Eyelids';
import { FinalMinute } from './FinalMinute';
import { Hud } from './Hud';
import { PauseMenu } from './PauseMenu';
import { TitleScreen } from './TitleScreen';
import '../styles/hud.css';

export function HudOverlay({ game }: { game: GameHandle }) {
  const state = useSyncExternalStore(game.subscribe, game.getState);

  if (state.phase === 'title') {
    return <TitleScreen onStart={game.actions.start} state={state} actions={game.actions} />;
  }
  return (
    <>
      <OpenCloseUp state={state} actions={game.actions} />
      <FinalMinute timeLeft={state.timeLeft} playing={state.phase === 'playing' && state.timeLeft > 0 && state.hardCopy.step !== 'filed'} />
      <Eyelids state={state} actions={game.actions} />
      <Hud state={state} actions={game.actions} />
      {state.result && (
        <EndScreen
          result={state.result}
          timeLeft={state.timeLeft}
          submitted={state.hardCopy.step !== 'locked'}
          winStreak={state.winStreak}
          look={state.look}
          nights={state.nights}
          totals={state.totals}
          bestStreak={state.bestStreak}
          actions={game.actions}
        />
      )}
      {state.paused && <PauseMenu state={state} actions={game.actions} />}
    </>
  );
}

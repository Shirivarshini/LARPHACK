// Test page for the engine without the real UI. Loaded only by engine-dev.html.
import { StrictMode, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { GameActions, GameState } from '../types/game';
import { IsoCanvas } from './IsoCanvas';

function Dev() {
  const actionsRef = useRef<GameActions | null>(null);
  const [state, setState] = useState<Readonly<GameState> | null>(null);
  return (
    <>
      <IsoCanvas onStateChange={setState} actionsRef={actionsRef} />
      <div className="panel">
        <button onClick={(e) => { e.currentTarget.blur(); actionsRef.current?.start(); }}>
          {state?.phase === 'playing' ? 'Restart' : 'Start'}
        </button>
        <p>WASD or arrows to move. Hold E to use, Q to save, M to mute.</p>
        {state && (
          <pre>
            {[
              `${state.phase}  ${state.clock}  (${state.timeLeft.toFixed(0)}s left)`,
              `work     ${state.work.toFixed(0)}%  saved ${state.savedWork.toFixed(0)}%`,
              `battery  ${state.battery.toFixed(0)}%${state.charging ? '  charging' : ''}`,
              `disaster ${state.disaster ?? 'none'}`,
              `room     ${state.room}  food ${state.hunger.toFixed(0)}%  cooking ${state.cooking.step}  washing ${state.washing.step}`,
              `open     ${state.openStation ?? 'nothing'}  router ${state.router}`,
              state.murphy ? `Murphy (${state.murphy.source}): ${state.murphy.line}` : '',
              state.prompt ? `> ${state.prompt.label}  ${(state.prompt.progress * 100).toFixed(0)}%` : '',
              state.result ? JSON.stringify(state.result, null, 1) : '',
            ].join('\n')}
          </pre>
        )}
      </div>
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Dev />
  </StrictMode>,
);

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { GameActions, GameState } from '../types/game';
import { createGame } from './createGame';

export interface IsoCanvasProps {
  /** Called once on mount, then at most about 10 times a second while playing. */
  onStateChange?: (state: Readonly<GameState>) => void;
  /** Filled with the game's actions while mounted, and null otherwise. */
  actionsRef?: RefObject<GameActions | null>;
}

/** The game room. It fills its parent, so give the parent a width and height. */
export function IsoCanvas({ onStateChange, actionsRef }: IsoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onChangeRef = useRef(onStateChange);
  useEffect(() => {
    onChangeRef.current = onStateChange;
  });

  useEffect(() => {
    const game = createGame(canvasRef.current!);
    const notify = () => onChangeRef.current?.(game.getState());
    const unsubscribe = game.subscribe(notify);
    if (actionsRef) actionsRef.current = game.actions;
    notify();
    return () => {
      unsubscribe();
      if (actionsRef) actionsRef.current = null;
      game.destroy();
    };
  }, [actionsRef]);

  return <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />;
}

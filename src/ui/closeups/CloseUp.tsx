import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { GameActions, GameState } from '../../types/game';
import '../../styles/closeup.css';

/** Every close-up screen gets these. */
export interface CloseUpProps {
  state: Readonly<GameState>;
  actions: GameActions;
}

interface FrameProps {
  title: string;
  /** Which backdrop to use: `closeup-desk`, `closeup-wall` or `closeup-shelf`. */
  backdrop: 'desk' | 'wall' | 'shelf';
  onClose: () => void;
  children: ReactNode;
}

/** The full-screen frame around a close-up. The HUD stays visible on top of it. */
export function CloseUp({ title, backdrop, onClose, children }: FrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);

  return (
    <div
      ref={ref}
      className={`closeup closeup-${backdrop}`}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
    >
      <div className="closeup-stage">{children}</div>
      <button type="button" className="closeup-close" onClick={onClose}>
        Step back <kbd>Esc</kbd>
      </button>
    </div>
  );
}

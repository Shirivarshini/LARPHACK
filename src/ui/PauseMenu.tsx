import { useEffect, useRef, useState } from 'react';
import type { GameActions, GameState } from '../types/game';
import '../styles/pause.css';

interface Props {
  state: GameState;
  actions: GameActions;
}

type ConfirmAction = 'restart' | 'title' | null;

const CONTROLS: readonly [string, string][] = [
  ['WASD', 'Move'],
  ['Shift', 'Sprint'],
  ['E', 'Use'],
  ['Q', 'Save'],
  ['F', 'Slap at the door'],
  ['Space', 'Stay awake'],
  ['M', 'Mute'],
  ['P', 'Pause'],
  ['Scroll', 'Zoom'],
];

function MuteIcon({ muted }: { muted: boolean }) {
  return (
    <svg className="pause-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 9.5h4.2L13.5 5v14l-5.3-4.5H4z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {muted ? (
        <path
          d="m16.5 9.5 4.5 5m0-5-4.5 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M16.8 8.8a4.6 4.6 0 0 1 0 6.4M19.5 6.4a8 8 0 0 1 0 11.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function PauseMenu({ state, actions }: Props) {
  const [confirm, setConfirm] = useState<ConfirmAction>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const resumeBtnRef = useRef<HTMLButtonElement>(null);
  const keepBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!state.paused) {
      setConfirm(null);
      return;
    }
    if (confirm) {
      keepBtnRef.current?.focus();
    } else {
      resumeBtnRef.current?.focus();
    }
  }, [state.paused, confirm]);

  useEffect(() => {
    if (!state.paused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])');
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!dialogRef.current?.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.paused]);

  if (!state.paused) return null;

  const giveUp = () => {
    if (confirm === 'restart') actions.start();
    else if (confirm === 'title') actions.toTitle();
    setConfirm(null);
  };

  return (
    <div className="screen pause-screen">
      <div className="pause-stage">
        <div
          ref={dialogRef}
          className="pause-note"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-title"
        >
          <svg className="pause-magnet" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="20" fill="#14161a" />
            <circle cx="24" cy="23" r="17" fill="#c9382b" />
            <circle cx="24" cy="22" r="13.5" fill="#e04b3d" />
            <ellipse cx="19" cy="16" rx="5.5" ry="3.2" fill="#ffd9b3" opacity="0.55" transform="rotate(-24 19 16)" />
          </svg>

          <h2 id="pause-title" className="pause-heading">
            Paused
          </h2>
          <p className="pause-sub">{state.clock} &middot; {Math.round(state.work)}% done</p>

          <div className="pause-actions">
            <button
              ref={resumeBtnRef}
              type="button"
              autoFocus
              className="pause-btn pause-btn-primary"
              onClick={() => actions.pause(false)}
            >
              Resume
            </button>

            {confirm ? (
              <div className="pause-confirm" role="group" aria-labelledby="pause-confirm-heading">
                <p id="pause-confirm-heading" className="pause-confirm-text">
                  Give up on tonight?
                </p>
                <div className="pause-confirm-actions">
                  <button type="button" className="pause-btn pause-btn-danger" onClick={giveUp}>
                    Give up
                  </button>
                  <button
                    ref={keepBtnRef}
                    type="button"
                    className="pause-btn"
                    onClick={() => setConfirm(null)}
                  >
                    Keep playing
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button type="button" className="pause-btn" onClick={() => setConfirm('restart')}>
                  Restart night
                </button>
                <button type="button" className="pause-btn" onClick={() => setConfirm('title')}>
                  Title screen
                </button>
              </>
            )}

            <button
              type="button"
              className="pause-btn pause-btn-mute"
              aria-pressed={state.muted}
              onClick={actions.toggleMute}
            >
              <MuteIcon muted={state.muted} />
              {state.muted ? 'Unmute' : 'Mute'}
            </button>
          </div>
        </div>

        <aside className="pause-controls-card" aria-label="Controls">
          <h3 className="pause-controls-title">Controls</h3>
          <ul className="pause-controls-list">
            {CONTROLS.map(([key, label]) => (
              <li key={key}>
                <kbd>{key}</kbd>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

import { useCallback, useRef, useState } from 'react';
import { EXCUSE_IDS, UNLOCK_IDS } from '../progress';
import type { GameActions, GameState } from '../types/game';
import { BestNights } from './BestNights';
import { Collection } from './Collection';
import '../styles/title-murphy.css';
import '../styles/collection.css';
import '../styles/nights.css';

const controls = [
  ['WASD', 'Move'],
  ['E', 'Work, fix, submit'],
  ['Q', 'Save'],
  ['M', 'Mute'],
  ['Shift', 'Sprint'],
  ['Scroll', 'Zoom'],
];

interface Props {
  onStart: () => void;
  state: GameState;
  actions: GameActions;
}

export function TitleScreen({ onStart, state, actions }: Props) {
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [nightsOpen, setNightsOpen] = useState(false);
  const collectionBtnRef = useRef<HTMLButtonElement>(null);
  const nightsBtnRef = useRef<HTMLButtonElement>(null);

  const closeCollection = useCallback(() => {
    setCollectionOpen(false);
    requestAnimationFrame(() => collectionBtnRef.current?.focus());
  }, []);

  const closeNights = useCallback(() => {
    setNightsOpen(false);
    requestAnimationFrame(() => nightsBtnRef.current?.focus());
  }, []);

  const total = EXCUSE_IDS.length + UNLOCK_IDS.length;
  const collected = state.excuses.length + state.unlocks.length;

  return (
    <>
      <div className="title-murphy" aria-hidden="true" />
      <div className="title-murphy title-murphy-arm" aria-hidden="true" />
      <main className="title">
        <div className="title-copy">
          <p className="title-stamp">Due 11:59 PM</p>
          <h1>
            <span>Murphy&rsquo;s</span> <span>Deadline</span>
          </h1>
          {state.winStreak > 0 && (
            <p className="collection-title-streak">
              {state.winStreak === 1
                ? '1 night in a row. Murphy has noticed.'
                : `${state.winStreak} nights in a row. Murphy has noticed.`}
            </p>
          )}
          <div className="collection-title-actions nights-title-actions">
            <button type="button" autoFocus onClick={onStart}>
              Start the night <kbd>Enter</kbd>
            </button>
            <button
              ref={collectionBtnRef}
              type="button"
              className="collection-open-btn"
              onClick={() => setCollectionOpen(true)}
            >
              Your collection ({collected} of {total})
            </button>
            <button
              ref={nightsBtnRef}
              type="button"
              className="collection-open-btn nights-open-btn"
              onClick={() => setNightsOpen(true)}
            >
              Best nights
            </button>
          </div>
        </div>
        <ul className="title-controls" aria-label="Controls">
          {controls.map(([key, action]) => (
            <li key={key}>
              <kbd>{key}</kbd> {action}
            </li>
          ))}
        </ul>
      </main>
      {collectionOpen && (
        <Collection
          excuses={state.excuses}
          unlocks={state.unlocks}
          look={state.look}
          actions={actions}
          onClose={closeCollection}
        />
      )}
      {nightsOpen && (
        <BestNights
          nights={state.nights}
          totals={state.totals}
          bestStreak={state.bestStreak}
          onClose={closeNights}
        />
      )}
    </>
  );
}

import { useEffect, useRef } from 'react';
import { EXCUSE_IDS, UNLOCK_IDS, UNLOCKS } from '../progress';
import type { ExcuseId, GameActions, Look, UnlockId } from '../types/game';
import { ExcuseCard } from './ExcuseCard';
import { UnlockIcon } from './UnlockIcon';
import '../styles/collection.css';

interface Props {
  excuses: readonly ExcuseId[];
  unlocks: readonly UnlockId[];
  look: Look;
  actions: GameActions;
  onClose: () => void;
}

const isWorn = (look: Look, id: UnlockId): boolean => look[UNLOCKS[id].kind] === id;

export function Collection({ excuses, unlocks, look, actions, onClose }: Props) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();

    const onCaptureKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'Enter' && !sheetRef.current?.contains(e.target as Node)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const onBubbleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.stopPropagation();
      }
    };

    window.addEventListener('keydown', onCaptureKey, true);
    document.addEventListener('keydown', onBubbleKey);
    return () => {
      window.removeEventListener('keydown', onCaptureKey, true);
      document.removeEventListener('keydown', onBubbleKey);
    };
  }, [onClose]);

  const total = EXCUSE_IDS.length + UNLOCK_IDS.length;
  const collected = excuses.length + unlocks.length;

  return (
    <div
      className="screen collection-screen"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={sheetRef}
        className="sheet collection-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="collection-title"
      >
        <div className="collection-head">
          <div>
            <p className="stamp collection-kicker">
              {collected} of {total} collected
            </p>
            <h2 id="collection-title" className="collection-title">
              Your collection
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="quiet collection-close"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <section className="collection-section" aria-labelledby="collection-excuses-heading">
          <div className="collection-section-head">
            <h3 id="collection-excuses-heading">Excuse cards</h3>
            <span className="collection-count">
              {excuses.length} of {EXCUSE_IDS.length}
            </span>
          </div>
          <div className="collection-excuse-grid">
            {EXCUSE_IDS.map((id, index) =>
              excuses.includes(id) ? (
                <ExcuseCard key={id} id={id} className="excuse-card-grid" />
              ) : (
                <div
                  key={id}
                  className="excuse-card excuse-card-back excuse-card-grid"
                  aria-label={`Excuse no. ${index + 1}, not yet collected`}
                >
                  <div className="excuse-back-inner">
                    <span className="excuse-back-num">No. {index + 1}</span>
                    <span className="excuse-back-mark" aria-hidden="true">?</span>
                  </div>
                </div>
              ),
            )}
          </div>
        </section>

        <section className="collection-section" aria-labelledby="collection-unlocks-heading">
          <div className="collection-section-head">
            <h3 id="collection-unlocks-heading">For your flat</h3>
            <span className="collection-count">
              {unlocks.length} of {UNLOCK_IDS.length}
            </span>
          </div>
          <div className="collection-unlock-grid">
            {UNLOCK_IDS.map((id) => {
              const meta = UNLOCKS[id];
              const unlocked = unlocks.includes(id);
              if (!unlocked) {
                return (
                  <div key={id} className="unlock-item unlock-item-locked">
                    <UnlockIcon id={id} className="unlock-icon-silhouette" />
                    <span className="unlock-item-name">{meta.name}</span>
                    <span className="unlock-item-how">{meta.how}</span>
                  </div>
                );
              }
              const worn = isWorn(look, id);
              return (
                <button
                  key={id}
                  type="button"
                  className={worn ? 'unlock-item unlock-item-worn' : 'unlock-item'}
                  aria-pressed={worn}
                  onClick={() => actions.wear(id)}
                >
                  <UnlockIcon id={id} />
                  <span className="unlock-item-name">{meta.name}</span>
                  <span className="unlock-item-state">{worn ? 'On show' : 'Put it on show'}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

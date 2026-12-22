import { useCallback, useEffect, useRef, useState } from 'react';
import { UNLOCKS } from '../progress';
import type { GameActions, GameResult, HabitId, Look, Night, Totals, UnlockId } from '../types/game';
import { BestNights } from './BestNights';
import { ExcuseCard } from './ExcuseCard';
import { CHORE_POINTS, gradeOf, nearMiss, readBest, scoreOf, writeBest } from './score';
import { UnlockIcon } from './UnlockIcon';
import '../styles/end.css';
import '../styles/collection.css';
import '../styles/nights.css';

const costs: Record<NonNullable<GameResult['costliest']>, string> = {
  power_cut: 'Power cut',
  wifi_down: 'Wi-Fi down',
  file_crash: 'File crash',
  dead_battery: 'Dead battery',
};

const habits: Record<HabitId, string> = {
  save_often: 'Press Q more often. Unsaved work is borrowed work.',
  charge_early: 'Charge before you need to.',
  submit_early: 'Submit the moment it is done.',
};

interface Props {
  result: GameResult;
  timeLeft: number;
  /** Handed in online, whether or not the hard copy was filed. */
  submitted: boolean;
  winStreak: number;
  look: Look;
  nights: readonly Night[];
  totals: Totals;
  bestStreak: number;
  actions: GameActions;
}

const isWorn = (look: Look, id: UnlockId): boolean => look[UNLOCKS[id].kind] === id;

function placeLabel(place: number): string {
  if (place === 1) return 'Best night yet';
  const suffix = place === 2 ? 'nd' : place === 3 ? 'rd' : 'th';
  return `${place}${suffix} best night`;
}

export function EndScreen({ result, timeLeft, submitted, winStreak, look, nights, totals, bestStreak, actions }: Props) {
  const score = scoreOf(result, timeLeft);
  const grade = gradeOf(result, timeLeft);
  const miss = nearMiss(result, timeLeft, submitted);
  const [previousBest] = useState(readBest);
  const [nightsOpen, setNightsOpen] = useState(false);
  const nightsBtnRef = useRef<HTMLButtonElement>(null);

  const closeNights = useCallback(() => {
    setNightsOpen(false);
    requestAnimationFrame(() => nightsBtnRef.current?.focus());
  }, []);

  useEffect(() => {
    if (score > previousBest) writeBest(score);
  }, [score, previousBest]);

  const neverFiled = !result.won && submitted;
  const isNewBest = score > previousBest;
  const moonCount = Math.min(winStreak, 7);

  return (
    <>
    <div className="screen end-screen">
      <div className="excuse-end-stage">
        <div
          className={`sheet end-sheet ${result.won ? 'end-win' : 'end-loss'}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="end-title"
        >
          <div className="end-head">
            <div className="end-heading">
              <p className="stamp end-kicker">{result.won ? 'Handed in' : 'Missed'}</p>
              <h2 id="end-title" className="end-title">
                {result.won ? 'You made it.' : neverFiled ? 'Submitted, but never filed.' : 'The portal closed.'}
              </h2>
              {miss && <p className="end-near-miss">{miss}</p>}
            </div>
            <div className="end-grade" aria-label={`Grade ${grade}`}>
              <span className="end-grade-letter">{grade}</span>
            </div>
          </div>

          {result.won && winStreak > 0 && (
            <div className="collection-streak">
              <span className="collection-moons" aria-hidden="true">
                {Array.from({ length: moonCount }, (_, i) => (
                  <svg key={i} className="collection-moon" viewBox="0 0 16 16">
                    <path
                      d="M10.8 2.2A5.8 5.8 0 1 0 14 11.4 4.6 4.6 0 1 1 10.8 2.2Z"
                      fill="currentColor"
                    />
                  </svg>
                ))}
              </span>
              <span>
                {winStreak === 1 ? '1 night in a row' : `${winStreak} nights in a row`}
              </span>
            </div>
          )}

          <p className="score end-score">
            <strong>{score}</strong>
            <span className={isNewBest ? 'end-best-new' : 'end-best'}>
              {isNewBest ? 'New high score' : `High score ${previousBest}`}
            </span>
          </p>

          {result.place !== null && (
            <div className="nights-end-place">
              <span className={result.place === 1 ? 'nights-place-tag nights-place-top' : 'nights-place-tag'}>
                {placeLabel(result.place)}
              </span>
              <button
                ref={nightsBtnRef}
                type="button"
                className="quiet nights-end-btn"
                onClick={() => setNightsOpen(true)}
              >
                See best nights
              </button>
            </div>
          )}

          <ul className="end-tasks" aria-label="Nightly tasks">
            {result.tasks.map((task) => {
              const pts = CHORE_POINTS[task.id];
              return (
                <li key={task.id} className={task.done ? 'end-task end-task-done' : 'end-task'}>
                  <span className="end-box" aria-hidden="true">
                    {task.done ? '\u2713' : ''}
                  </span>
                  <span className="end-task-label">{task.label}</span>
                  {pts !== undefined && (
                    <span className={task.done ? 'end-task-pts end-task-pts-earned' : 'end-task-pts'}>
                      +{pts}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          <dl className="rows end-rows">
            <div>
              <dt>Final work</dt>
              <dd>{Math.round(result.finalWork)}%</dd>
            </div>
            <div>
              <dt>Work lost</dt>
              <dd>{Math.round(result.workLost)}%</dd>
            </div>
            <div>
              <dt>Cost you most</dt>
              <dd>{result.costliest ? costs[result.costliest] : 'Nothing'}</dd>
            </div>
            {result.ragePoints > 0 && (
              <div className="collection-rage-row">
                <dt>Survived his rage</dt>
                <dd>+{result.ragePoints}</dd>
              </div>
            )}
          </dl>

          <p className="end-tip">
            {neverFiled
              ? 'They wanted a stapled copy in the drawer. Leave time to print.'
              : habits[result.habit]}
          </p>

          <div className="actions end-actions">
            <button type="button" autoFocus onClick={actions.start}>
              One more night?
            </button>
            <button type="button" className="quiet" onClick={actions.toTitle}>
              Title screen
            </button>
          </div>
        </div>

        {result.newUnlocks.length > 0 && (
          <section className="sheet unlock-strip" aria-label="New for your flat">
            <p className="unlock-strip-title">New for your flat</p>
            <ul className="unlock-strip-list">
              {result.newUnlocks.map((id) => {
                const worn = isWorn(look, id);
                return (
                  <li key={id} className="unlock-strip-item">
                    <UnlockIcon id={id} />
                    <span className="unlock-strip-name">{UNLOCKS[id].name}</span>
                    <button
                      type="button"
                      className={worn ? 'unlock-strip-btn unlock-strip-btn-worn' : 'unlock-strip-btn'}
                      aria-pressed={worn}
                      onClick={() => actions.wear(id)}
                    >
                      {worn ? 'On show' : 'Put it on show'}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {!result.won && result.excuse && (
          <div className="excuse-end-slot">
            <ExcuseCard id={result.excuse} isNew={result.newExcuse} />
          </div>
        )}
      </div>
    </div>
    {nightsOpen && (
      <BestNights
        nights={nights}
        totals={totals}
        bestStreak={bestStreak}
        highlight={result.date}
        onClose={closeNights}
      />
    )}
    </>
  );
}

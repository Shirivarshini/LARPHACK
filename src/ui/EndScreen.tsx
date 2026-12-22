import { useEffect, useState } from 'react';
import type { GameActions, GameResult, HabitId } from '../types/game';
import { CHORE_POINTS, gradeOf, nearMiss, readBest, scoreOf, writeBest } from './score';
import '../styles/end.css';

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
  actions: GameActions;
}

export function EndScreen({ result, timeLeft, submitted, actions }: Props) {
  const score = scoreOf(result, timeLeft);
  const grade = gradeOf(result, timeLeft);
  const miss = nearMiss(result, timeLeft, submitted);
  const [previousBest] = useState(readBest);
  useEffect(() => {
    if (score > previousBest) writeBest(score);
  }, [score, previousBest]);

  const neverFiled = !result.won && submitted;
  const isNewBest = score > previousBest;

  return (
    <div className="screen end-screen">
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

        <p className="score end-score">
          <strong>{score}</strong>
          <span className={isNewBest ? 'end-best-new' : 'end-best'}>
            {isNewBest ? 'New high score' : `High score ${previousBest}`}
          </span>
        </p>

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
    </div>
  );
}

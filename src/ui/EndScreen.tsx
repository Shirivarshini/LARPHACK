import type { GameActions, GameResult, HabitId } from '../types/game';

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

export function EndScreen({ result, actions }: { result: GameResult; actions: GameActions }) {
  return (
    <div className="screen">
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="end-title">
        <p className="stamp">{result.won ? 'Submitted' : 'Missed'}</p>
        <h2 id="end-title">{result.won ? 'You made it.' : 'The portal closed.'}</h2>
        <dl className="rows">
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
        <p>{habits[result.habit]}</p>
        <div className="actions">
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

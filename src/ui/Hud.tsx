import type { DisasterId, GameState } from '../types/game';
import { useToast } from './useToast';

const alerts: Record<DisasterId, string> = {
  power_cut: 'Power cut. Reset the breaker.',
  wifi_down: 'Wi-Fi down. Restart the router.',
  file_crash: 'File crashed. Recover it at the desk.',
};

// Show the E key only when the engine's prompt says E does something.
function PromptText({ label }: { label: string }) {
  const match = /^(Hold|Press) E (.*)$/.exec(label);
  if (!match) return <p>{label}</p>;
  return (
    <p>
      {match[1]} <kbd>E</kbd> {match[2]}
    </p>
  );
}

export function Hud({ state }: { state: GameState }) {
  const work = Math.round(state.work);
  const saved = Math.round(state.savedWork);
  const battery = Math.round(state.battery);
  const hunger = Math.round(state.hunger);
  const toast = useToast(state);

  return (
    <div className={state.openStation ? 'hud hud-closeup' : 'hud'}>
      <div className="hud-clock">
        <span className="sr-only">Time </span>
        <strong>{state.clock}</strong>
        <span>due 11:59</span>
      </div>

      <ul className="hud-status">
        <li className={battery <= 20 ? 'bad' : undefined}>
          Battery {battery}%{state.charging && ' charging'}
        </li>
        <li className={state.powerOn ? undefined : 'bad'}>Power {state.powerOn ? 'on' : 'off'}</li>
        <li className={state.wifiOn ? undefined : 'bad'}>Wi-Fi {state.wifiOn ? 'up' : 'down'}</li>
      </ul>

      <section className="hud-tasks" aria-label="Before 11:59">
        <h2>Before 11:59</h2>
        <ul>
          {state.tasks.map((task) => (
            <li key={task.id} className={task.done ? 'done' : undefined}>
              <span className="tick" aria-hidden="true" />
              {task.label}
              {task.done && <span className="sr-only"> (done)</span>}
            </li>
          ))}
        </ul>
      </section>

      <div className="hud-notices" aria-live="polite">
        {state.disaster && <p className="alert">{alerts[state.disaster]}</p>}
        {state.murphy && (
          <p className="murphy">
            <span>Murphy</span> {state.murphy.line}
          </p>
        )}
        {toast && (
          <p key={toast.id} className="toast">
            {toast.text}
          </p>
        )}
      </div>

      <div className="hud-bottom">
        {state.prompt && (
          <div className="hud-prompt">
            <PromptText label={state.prompt.label} />
            {state.prompt.progress > 0 && (
              <progress value={state.prompt.progress} max={1} aria-label={state.prompt.label} />
            )}
          </div>
        )}

        <div className={hunger < 25 ? 'hud-food low' : 'hud-food'}>
          <p>
            <span>Food</span>
            <span>{hunger < 25 ? 'Hungry: work is slow' : `${hunger}%`}</span>
          </p>
          <div
            className="bar"
            role="progressbar"
            aria-label="Food"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={hunger}
          >
            <i className="food" style={{ width: `${hunger}%` }} />
          </div>
        </div>

        <div className="hud-work">
          <p>
            <span>Assignment {work}%</span>
            <span>Saved {saved}%</span>
          </p>
          {/* Hatched part is what a crash would take. */}
          <div
            className="bar"
            role="progressbar"
            aria-label="Assignment"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={work}
            aria-valuetext={`${work}% done, ${saved}% saved`}
          >
            <i className="unsaved" style={{ width: `${work}%` }} />
            <i className="saved" style={{ width: `${saved}%` }} />
          </div>
        </div>
      </div>

      <ul className="hud-controls" aria-label="Controls">
        <li>
          <kbd>WASD</kbd> Move
        </li>
        <li>
          <kbd>E</kbd> Use
        </li>
        <li>
          <kbd>Q</kbd> Save
        </li>
        <li>
          <kbd>M</kbd> Mute
        </li>
        {!state.openStation && (
          <li>
            <kbd>Scroll</kbd> Zoom
          </li>
        )}
      </ul>
    </div>
  );
}

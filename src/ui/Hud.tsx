import type { DisasterId, GameState } from '../types/game';

const alerts: Record<DisasterId, string> = {
  power_cut: 'Power cut. Reset the breaker.',
  wifi_down: 'Wi-Fi down. Restart the router.',
  file_crash: 'File crashed. Recover it at the desk.',
};

export function Hud({ state }: { state: GameState }) {
  const work = Math.round(state.work);
  const saved = Math.round(state.savedWork);
  const battery = Math.round(state.battery);

  return (
    <div className="hud">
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

      <div className="hud-notices" aria-live="polite">
        {state.disaster && <p className="alert">{alerts[state.disaster]}</p>}
        {state.murphy && (
          <p className="murphy">
            <span>Murphy</span> {state.murphy.line}
          </p>
        )}
      </div>

      {state.prompt && (
        <div className="hud-prompt">
          <p>
            <kbd>E</kbd> {state.prompt.label}
          </p>
          <progress value={state.prompt.progress} max={1} aria-label={state.prompt.label} />
        </div>
      )}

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
  );
}

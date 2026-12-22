import type { DisasterId, GameState, TaskId } from '../types/game';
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

const MUST_DO: TaskId[] = ['submit', 'hardcopy'];

/** One half of the to-do list. The first open task is the one to do now. */
function TaskGroup({ title, tasks, washing = false }: { title: string; tasks: GameState['tasks']; washing?: boolean }) {
  const next = tasks.find((task) => !task.done)?.id;
  return (
    <>
      <h3>{title}</h3>
      <ul>
        {tasks.map(({ id, label, hint, done }) => (
          <li key={id} className={done ? 'done' : id === next ? 'next' : undefined}>
            <span className="tick" aria-hidden="true">
              {done && (
                <svg viewBox="0 0 16 16">
                  <path d="M2 9l4 4L15 2" />
                </svg>
              )}
            </span>
            <span className="task-text">
              <span className="task-label">{label}</span>
              {done && <span className="sr-only"> (done)</span>}
              {!done && (id === next || (id === 'laundry' && washing)) && <span className="task-hint">{hint}</span>}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Meter({ name, value, low, lowText }: { name: string; value: number; low: boolean; lowText: string }) {
  return (
    <div className={`meter meter-${name.toLowerCase()} ${low ? 'low' : ''}`}>
      <span>{name}</span>
      <div className="bar" role="progressbar" aria-label={name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
        <i style={{ width: `${value}%` }} />
      </div>
      <span className="meter-value">{low ? lowText : `${value}%`}</span>
    </div>
  );
}

export function Hud({ state }: { state: GameState }) {
  const work = Math.round(state.work);
  const saved = Math.round(state.savedWork);
  const battery = Math.round(state.battery);
  const toast = useToast(state);
  const doneCount = state.tasks.filter((task) => task.done).length;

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
        <h2>
          Tonight <span>{doneCount} of {state.tasks.length}</span>
        </h2>
        <TaskGroup title="Must do" tasks={state.tasks.filter(({ id }) => MUST_DO.includes(id))} />
        <TaskGroup
          title="If there is time"
          tasks={state.tasks.filter(({ id }) => !MUST_DO.includes(id))}
          washing={state.washing.step !== 'empty'}
        />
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

        <div className="hud-meters">
          <Meter name="Food" value={Math.round(state.hunger)} low={state.hunger < 25} lowText="Hungry" />
          <Meter name="Energy" value={Math.round(state.energy)} low={state.energy < 25} lowText="Sleepy" />
          <Meter name="Stamina" value={Math.round(state.stamina)} low={state.stamina < 25} lowText="Puffed" />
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
          <kbd>Shift</kbd> Sprint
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

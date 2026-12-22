import type { ReactNode } from 'react';
import type { DisasterId, GameActions, GameState, TaskId } from '../types/game';
import { BoostBadge } from './BoostBadge';
import { KnockAlert } from './KnockAlert';
import { RageMeter } from './RageMeter';
import { TwistBadge } from './TwistBadge';
import { useToast } from './useToast';
import '../styles/pause.css';

/** Each disaster arrives as a notification from the thing that broke. */
const alerts: Record<DisasterId, { app: string; title: string; text: string; icon: ReactNode }> = {
  power_cut: {
    app: 'Electricity',
    title: 'Power cut',
    text: 'Reset the breaker.',
    icon: <path d="M13 2 5 13.5h5.5L9.5 22 19 9.5h-6z" fill="currentColor" />,
  },
  wifi_down: {
    app: 'Network',
    title: 'Wi-Fi down',
    text: 'Restart the router.',
    icon: (
      <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M3 9.5a13 13 0 0 1 18 0M6.5 13.3a8 8 0 0 1 11 0M4 20 20 4" />
        <circle cx="12" cy="17.8" r="0.9" fill="currentColor" />
      </g>
    ),
  },
  file_crash: {
    app: 'Editor',
    title: 'assignment-final.doc crashed',
    text: 'Reopen it at the desk.',
    icon: (
      <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2.8h8l4.5 4.5v13.9H6zM14 2.8v4.5h4.5" />
        <path d="m9.5 12 5 5M14.5 12l-5 5" />
      </g>
    ),
  },
};

const murphyFace = (
  <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="m6 8.2 4 1.6M18 8.2l-4 1.6" />
    <path d="M6.5 14.5c3 4 8 4 11-.8" />
    <circle cx="8.6" cy="12" r="0.8" fill="currentColor" />
    <circle cx="15.4" cy="12" r="0.8" fill="currentColor" />
  </g>
);

interface NoticeProps {
  kind: 'alert' | 'murphy';
  app: string;
  icon: ReactNode;
  title?: string;
  children: ReactNode;
}

function Notice({ kind, app, icon, title, children }: NoticeProps) {
  return (
    <div className={`notice notice-${kind}`}>
      <svg className="notice-icon" viewBox="0 0 24 24" aria-hidden="true">
        {icon}
      </svg>
      <div className="notice-body">
        <p className="notice-app">
          <span>{app}</span> <span>now</span>
        </p>
        {title && <p className="notice-title">{title}</p>}
        <p>{children}</p>
      </div>
    </div>
  );
}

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

export function Hud({ state, actions }: { state: GameState; actions?: GameActions }) {
  const work = Math.round(state.work);
  const saved = Math.round(state.savedWork);
  const battery = Math.round(state.battery);
  const toast = useToast(state);
  const doneCount = state.tasks.filter((task) => task.done).length;
  const finalMinute = state.phase === 'playing' && state.timeLeft <= 60 && state.hardCopy.step !== 'filed';
  const finalFast = finalMinute && state.timeLeft <= 15;
  const clockClass = finalMinute
    ? finalFast
      ? 'hud-clock final-clock final-clock-fast'
      : 'hud-clock final-clock'
    : 'hud-clock';
  const canPause = Boolean(actions) && state.phase === 'playing' && state.hardCopy.step !== 'filed';

  return (
    <div className={state.openStation ? 'hud hud-closeup' : 'hud'}>
      <div className="pause-clock-row">
        <div className={clockClass}>
          <span className="sr-only">Time </span>
          <strong>{state.clock}</strong>
          <span>{finalMinute ? 'due 11:59. Hurry' : 'due 11:59'}</span>
        </div>
        {canPause && (
          <button
            type="button"
            className="pause-hud-btn"
            aria-label="Pause"
            onClick={() => actions!.pause(true)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <rect x="3" y="2.5" width="3.5" height="11" rx="1" />
              <rect x="9.5" y="2.5" width="3.5" height="11" rx="1" />
            </svg>
          </button>
        )}
      </div>

      <TwistBadge twist={state.twist} />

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
        <RageMeter rage={state.rage} raging={state.secondDisaster !== null} />
        {state.disaster && (
          <Notice key={state.disaster} kind="alert" {...alerts[state.disaster]}>
            {alerts[state.disaster].text}
          </Notice>
        )}
        {state.secondDisaster && (
          <Notice key={state.secondDisaster} kind="alert" {...alerts[state.secondDisaster]}>
            {alerts[state.secondDisaster].text}
          </Notice>
        )}
        <KnockAlert state={state} />
        {state.murphy && (
          <Notice key={state.murphy.line} kind="murphy" app="Murphy" icon={murphyFace}>
            {state.murphy.line}
          </Notice>
        )}
        {toast && (
          <p key={toast.id} className={`toast toast-${toast.tone}`}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d={toast.tone === 'good' ? 'M3 8.5 6.5 12 13 4.5' : 'M8 3v6M8 12.6v.1'} />
            </svg>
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

        <BoostBadge coffee={state.coffee} />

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
        <li>
          <kbd>P</kbd> Pause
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

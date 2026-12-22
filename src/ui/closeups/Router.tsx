import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import '../../styles/closeup-router.css';

type RouterMode = 'fine' | 'down' | 'unplugged' | 'restarting';
type LedColor = 'green' | 'red';
type LedState = 'off' | 'on' | 'blink' | 'boot';
type StepStatus = 'idle' | 'current' | 'done';

interface LedSpec {
  id: string;
  label: string;
  color: LedColor;
}

const LEDS: readonly LedSpec[] = [
  { id: 'power', label: 'Power', color: 'green' },
  { id: 'internet', label: 'Internet', color: 'green' },
  { id: 'wifi', label: 'Wi-Fi', color: 'green' },
  { id: 'regret', label: 'Regret', color: 'red' },
];

const STEPS = ['Unplug', 'Plug back in', 'Wait for the lights'] as const;

const STATUS_LINES: Record<RouterMode, string> = {
  fine: 'The Wi-Fi is fine. For now.',
  down: 'No internet. Unplug it.',
  unplugged: 'Now plug it back in.',
  restarting: 'Restarting. Wait for the lights.',
};

function getMode(router: CloseUpProps['state']['router'], disaster: CloseUpProps['state']['disaster']): RouterMode {
  if (router === 'unplugged') return 'unplugged';
  if (router === 'restarting') return 'restarting';
  if (disaster === 'wifi_down') return 'down';
  return 'fine';
}

function getLedState(id: string, mode: RouterMode): { state: LedState; color: LedColor } {
  const isRegret = id === 'regret';
  if (mode === 'unplugged') return { state: 'off', color: isRegret ? 'red' : 'green' };
  if (mode === 'restarting') return { state: 'boot', color: isRegret ? 'red' : 'green' };
  if (mode === 'down' && (id === 'internet' || id === 'wifi')) return { state: 'blink', color: 'red' };
  return { state: 'on', color: isRegret ? 'red' : 'green' };
}

function getStepStatus(index: number, mode: RouterMode): StepStatus {
  if (mode === 'fine') return 'idle';
  const current = mode === 'down' ? 0 : mode === 'unplugged' ? 1 : 2;
  if (index < current) return 'done';
  if (index === current) return 'current';
  return 'idle';
}

function RouterChassis({ mode }: { mode: RouterMode }) {
  return (
    <div className="router-unit">
      <div className="router-antennas" aria-hidden="true">
        <span className="router-antenna router-antenna-left" />
        <span className="router-antenna router-antenna-right" />
      </div>

      <div className="router-body">
        <div className="router-top-bevel" aria-hidden="true" />
        <div className="router-vents" aria-hidden="true">
          <span className="router-vent" />
          <span className="router-vent" />
          <span className="router-vent" />
          <span className="router-vent" />
        </div>

        <div className="router-sticky">
          <p className="router-sticky-text">Turn it off and on again. - Dad</p>
        </div>

        <div className="router-faceplate">
          <span className="router-badge" aria-hidden="true">NET-204</span>
          <ul className="router-leds" aria-label="Router indicator lights">
            {LEDS.map((led, index) => {
              const { state, color } = getLedState(led.id, mode);
              return (
                <li
                  key={led.id}
                  className={`router-led router-led-${state} router-led-${color} router-led-slot-${index}`}
                >
                  <span className="router-led-lens" aria-hidden="true" />
                  <span className="router-led-label">{led.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="router-port-nub" aria-hidden="true" />
      </div>

      <div className="router-feet" aria-hidden="true">
        <span className="router-foot" />
        <span className="router-foot" />
      </div>
    </div>
  );
}

const CABLE_IN = 'M 0 184 C 46 184, 78 214, 126 168 C 154 140, 154 104, 178 104';
const CABLE_OUT = 'M 0 184 C 24 184, 38 214, 68 192 C 88 176, 86 144, 102 142';

function PowerCordBay({ mode, onPlugClick }: { mode: RouterMode; onPlugClick: () => void }) {
  const isOut = mode === 'unplugged';
  const canAct = mode === 'down' || mode === 'unplugged';
  const cablePath = isOut ? CABLE_OUT : CABLE_IN;
  const buttonLabel =
    mode === 'down'
      ? 'Unplug router power cable'
      : mode === 'unplugged'
        ? 'Plug router power cable back in'
        : 'Router power plug (in use)';
  const actionTag = mode === 'down' ? 'Unplug' : mode === 'unplugged' ? 'Plug in' : null;

  return (
    <div className={`router-cord-bay ${isOut ? 'router-cord-out' : 'router-cord-in'}`}>
      <div className="router-socket" aria-hidden="true">
        <span className="router-socket-screw router-socket-screw-top" />
        <div className="router-socket-face">
          <span className="router-socket-slot" />
          <span className="router-socket-slot" />
          <span className="router-socket-ground" />
        </div>
        <span className="router-socket-screw router-socket-screw-bottom" />
      </div>

      <svg className="router-cable-svg" viewBox="0 0 260 220" aria-hidden="true">
        <path className="router-cable-shadow" d={cablePath} />
        <path className="router-cable-cord" d={cablePath} />
        <path className="router-cable-highlight" d={cablePath} />
      </svg>

      <button
        type="button"
        className={`router-plug-btn ${isOut ? 'router-plug-out' : 'router-plug-in'} ${canAct ? 'router-plug-active' : ''}`}
        onClick={onPlugClick}
        disabled={!canAct}
        aria-label={buttonLabel}
      >
        <span className="router-plug-visual" aria-hidden="true">
          <span className="router-plug-strain" />
          <span className="router-plug-head">
            <span className="router-plug-grip" />
            <span className="router-plug-grip" />
          </span>
          <span className="router-plug-prongs">
            <span className="router-plug-prong" />
            <span className="router-plug-prong" />
          </span>
        </span>
        {actionTag && <span className="router-plug-tag">{actionTag}</span>}
      </button>
    </div>
  );
}

function ResetChecklist({ mode }: { mode: RouterMode }) {
  return (
    <aside className="router-checklist" aria-label="Router reset steps">
      <span className="router-tape" aria-hidden="true" />
      <p className="router-checklist-title">Reset steps</p>
      <ol className="router-checklist-list">
        {STEPS.map((step, index) => {
          const status = getStepStatus(index, mode);
          return (
            <li key={step} className={`router-step router-step-${status}`}>
              <span className="router-step-box" aria-hidden="true">
                {status === 'done' && (
                  <svg className="router-step-tick" viewBox="0 0 16 16">
                    <path d="M3 8.5L6.5 12L13.5 4.5" />
                  </svg>
                )}
              </span>
              <span className="router-step-text">{step}</span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

export function Router({ state, actions }: CloseUpProps) {
  const mode = getMode(state.router, state.wifiOn ? null : 'wifi_down');

  function handlePlugClick() {
    if (mode === 'down') actions.act('router_unplug');
    else if (mode === 'unplugged') actions.act('router_plug');
  }

  return (
    <CloseUp title="Router" backdrop="shelf" onClose={actions.close}>
      <div className={`router-scene router-mode-${mode}`}>
        <div className="router-workspace">
          <div className="router-rig">
            <RouterChassis mode={mode} />
            <PowerCordBay mode={mode} onPlugClick={handlePlugClick} />
          </div>
          <ResetChecklist mode={mode} />
          <div className="router-shelf" aria-hidden="true" />
        </div>

        <p className="router-status" aria-live="polite">
          {STATUS_LINES[mode]}
        </p>
      </div>
    </CloseUp>
  );
}

import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import '../../styles/closeup-printer.css';

type PrinterMode = 'locked' | 'ready' | 'printing' | 'no_power' | 'printed' | 'done';

const STATUS_LINES: Record<PrinterMode, string> = {
  locked: 'Nothing to print yet. Submit first.',
  ready: 'Print from the laptop first.',
  printing: 'Printing. Do not look it in the eye.',
  no_power: 'No power. Reset the breaker.',
  printed: 'Take your pages.',
  done: 'All printed. Staple them at the desk.',
};

function getMode(
  step: CloseUpProps['state']['hardCopy']['step'],
  disaster: CloseUpProps['state']['disaster'],
): PrinterMode {
  if (step === 'locked') return 'locked';
  if (step === 'ready') return 'ready';
  if (step === 'printing') return disaster === 'power_cut' ? 'no_power' : 'printing';
  if (step === 'printed') return 'printed';
  return 'done';
}

function PageLinesSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 140 112" aria-hidden="true" focusable="false">
      <rect x="16" y="14" width="62" height="7" rx="2" fill="#8b9099" />
      <rect x="16" y="29" width="108" height="4.5" rx="2" fill="#b4b8bf" />
      <rect x="16" y="39" width="100" height="4.5" rx="2" fill="#b4b8bf" />
      <rect x="16" y="49" width="106" height="4.5" rx="2" fill="#b4b8bf" />
      <rect x="16" y="59" width="84" height="4.5" rx="2" fill="#b4b8bf" />
      <rect x="16" y="73" width="108" height="4.5" rx="2" fill="#b4b8bf" />
      <rect x="16" y="83" width="94" height="4.5" rx="2" fill="#b4b8bf" />
      <rect x="16" y="93" width="68" height="4.5" rx="2" fill="#b4b8bf" />
    </svg>
  );
}

function StatusPanel({ mode, pct }: { mode: PrinterMode; pct: number }) {
  const screenOff = mode === 'no_power';
  const screenText =
    mode === 'printing' ? `${pct}%` : mode === 'printed' ? 'Done' : screenOff ? '' : 'Idle';

  return (
    <div className="printer-panel">
      <div
        className={`printer-screen printer-screen-${mode}`}
        aria-label={screenOff ? 'Printer screen off' : `Printer status: ${screenText}`}
      >
        {!screenOff && (
          <>
            <span className="printer-screen-text">{screenText}</span>
            {mode === 'printing' && (
              <span className="printer-screen-bar" aria-hidden="true">
                <span className="printer-screen-fill" style={{ width: `${pct}%` }} />
              </span>
            )}
          </>
        )}
      </div>

      <div className="printer-lamp-row" aria-hidden="true">
        <span className={`printer-lamp printer-lamp-${mode}`} />
        <span className="printer-bezel-dots">
          <span className="printer-bezel-btn" />
          <span className="printer-bezel-btn" />
        </span>
      </div>
    </div>
  );
}

function OutputTray({
  mode,
  progress,
  onTakePages,
}: {
  mode: PrinterMode;
  progress: number;
  onTakePages: () => void;
}) {
  const isEmerging = mode === 'printing' || mode === 'no_power';
  const slideOffset = -(1 - progress) * 76;

  return (
    <div className="printer-tray-bay">
      <div className="printer-slot" aria-hidden="true">
        <span className="printer-roller" />
        <span className="printer-roller" />
        <span className="printer-roller" />
      </div>

      <div className="printer-tray">
        <div className="printer-tray-surface" aria-hidden="true">
          <span className="printer-tray-rib" />
          <span className="printer-tray-rib" />
          <span className="printer-tray-rib" />
        </div>

        {isEmerging && (
          <div className="printer-emerging-clip" aria-hidden="true">
            <div
              className={`printer-sheet-moving${mode === 'printing' ? ' printer-sheet-active' : ''}`}
              style={{ transform: `translateY(${slideOffset.toFixed(1)}%)` }}
            >
              <PageLinesSvg className="printer-page-svg" />
            </div>
          </div>
        )}

        {mode === 'printed' && (
          <button
            type="button"
            className="printer-pages-btn"
            onClick={onTakePages}
            aria-label="Take your printed pages"
          >
            <span className="printer-stack" aria-hidden="true">
              <span className="printer-stack-sheet printer-stack-sheet-3" />
              <span className="printer-stack-sheet printer-stack-sheet-2" />
              <span className="printer-stack-sheet printer-stack-sheet-1">
                <PageLinesSvg className="printer-page-svg" />
              </span>
            </span>
            <span className="printer-take-tag">Take pages</span>
          </button>
        )}

        <div className="printer-tray-lip" aria-hidden="true" />
      </div>
    </div>
  );
}

export function Printer({ state, actions }: CloseUpProps) {
  const mode = getMode(state.hardCopy.step, state.powerOn ? null : 'power_cut');
  const progress = Math.max(0, Math.min(1, state.hardCopy.progress));
  const pct = Math.round(progress * 100);
  const feederLow = mode === 'printed' || mode === 'done';

  return (
    <CloseUp title="Printer" backdrop="shelf" onClose={actions.close}>
      <div className={`printer-scene printer-mode-${mode}`}>
        <div className="printer-stage-wrap">
          <div className="printer-board">
            <div className="printer-rig">
              <div className="printer-feeder" aria-hidden="true">
                <div className="printer-feeder-back">
                  <span className="printer-feeder-guide printer-feeder-guide-l" />
                  <span className="printer-feeder-guide printer-feeder-guide-r" />
                  <div className={`printer-feeder-paper${feederLow ? ' printer-feeder-paper-low' : ''}`}>
                    <span className="printer-feeder-sheet printer-feeder-sheet-back" />
                    <span className="printer-feeder-sheet printer-feeder-sheet-front" />
                  </div>
                </div>
              </div>

              <div className="printer-chassis">
                <div className="printer-lid" aria-hidden="true">
                  <span className="printer-lid-handle" />
                </div>

                <div className="printer-face">
                  <div className="printer-face-left">
                    <div className="printer-vents" aria-hidden="true">
                      <span className="printer-vent" />
                      <span className="printer-vent" />
                      <span className="printer-vent" />
                      <span className="printer-vent" />
                    </div>
                    <div className="printer-sticker">
                      <span className="printer-sticker-text">Works sometimes</span>
                    </div>
                    <span className="printer-badge" aria-hidden="true">
                      INK-204
                    </span>
                  </div>

                  <StatusPanel mode={mode} pct={pct} />
                </div>

                <OutputTray
                  mode={mode}
                  progress={progress}
                  onTakePages={() => actions.act('take_pages')}
                />
              </div>

              <div className="printer-feet" aria-hidden="true">
                <span className="printer-foot" />
                <span className="printer-foot" />
              </div>
            </div>

            <div className="printer-shelf" aria-hidden="true" />
          </div>
        </div>

        <p
          className={`printer-caption printer-caption-${mode}`}
          role="status"
          aria-live="polite"
        >
          {STATUS_LINES[mode]}
        </p>
      </div>
    </CloseUp>
  );
}

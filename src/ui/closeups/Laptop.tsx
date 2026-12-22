import { useEffect, useRef } from 'react';
import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import { FocusBadge, FocusKeyboard, FocusPages } from './FocusKeyboard';
import { GoldenKey } from './GoldenKey';
import { useHold } from './useHold';
import type { GameActions } from '../../types/game';
import '../../styles/closeup-laptop.css';

const ESSAY_TITLE = 'Why I should have started earlier';

const ESSAY_TEXT = [
  "At nine o'clock I had a solid plan. I opened a blank document, typed the title, bolded it, unbolded it, and spent twenty minutes picking a font that looked like someone who reads the syllabus. That felt like real momentum, so I rewarded myself with a quick break.",
  'By ten, my desk was cleaner than it has been since orientation. I alphabetized three notebooks, wiped dust off a lamp I forgot I owned, and researched whether owls have knees. They do, apparently, which is fascinating and completely unrelated to this paper.',
  'At eleven I finally stared at the blinking cursor and realized the hardest part of writing is not the research. It is convincing yourself that a messy first sentence is better than a spotless outline that exists only in your head while the clock quietly judges you.',
  'Now it is nearly midnight, the laptop fan sounds like a tiny helicopter, and every paragraph is powered by panic and lukewarm noodles. Next time I will start on Tuesday. Probably. Right after I clean my desk again.',
].join('\n\n');

function WriteButton({ actions }: { actions: GameActions }) {
  const holdProps = useHold(actions, 'write');
  return (
    <button
      type="button"
      className="laptop-action laptop-action-write"
      {...holdProps}
    >
      <span className="laptop-action-label">Hold to write</span>
    </button>
  );
}

function SubmitButton({ actions, progress }: { actions: GameActions; progress: number }) {
  const holdProps = useHold(actions, 'submit');
  const pct = Math.max(0, Math.min(1, progress)) * 100;
  return (
    <button
      type="button"
      className="laptop-action laptop-action-submit"
      {...holdProps}
    >
      <span
        className="laptop-action-fill"
        style={{ width: `${pct}%` }}
        aria-hidden="true"
      />
      <span className="laptop-action-label">Hold to submit</span>
    </button>
  );
}

function PrintPanel({ sent, onPrint }: { sent: boolean; onPrint: () => void }) {
  return (
    <button type="button" className="laptop-action laptop-action-write" disabled={sent} onClick={onPrint}>
      <span className="laptop-action-label">{sent ? 'Sent to the printer' : 'Print it'}</span>
    </button>
  );
}

function DeadScreen() {
  return (
    <div className="laptop-screen laptop-dead" role="status">
      <svg
        className="laptop-battery-icon"
        viewBox="0 0 96 52"
        width="96"
        height="52"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="6"
          width="78"
          height="40"
          rx="7"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
        />
        <rect x="86" y="17" width="7" height="18" rx="3" fill="currentColor" />
        <rect
          x="12"
          y="14"
          width="10"
          height="24"
          rx="2"
          fill="currentColor"
          opacity="0.3"
        />
        <line
          x1="28"
          y1="38"
          x2="60"
          y2="14"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <p className="laptop-dead-text">Out of battery. Plug in the charger.</p>
    </div>
  );
}

function CrashScreen({ onReopen }: { onReopen: () => void }) {
  return (
    <div className="laptop-screen laptop-crash" role="alert">
      <svg
        className="laptop-crash-icon"
        viewBox="0 0 72 72"
        width="72"
        height="72"
        aria-hidden="true"
      >
        <path
          d="M16 8h28l14 14v42a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M44 8v14h14"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <circle cx="28" cy="37" r="2.6" fill="currentColor" />
        <circle cx="44" cy="37" r="2.6" fill="currentColor" />
        <path
          d="M27 52c3.5-4.5 14.5-4.5 18 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
      <p className="laptop-crash-title">Your document editor stopped responding.</p>
      <p className="laptop-crash-sub">Unsaved work is gone.</p>
      <button type="button" className="laptop-reopen" onClick={onReopen}>
        Reopen file
      </button>
    </div>
  );
}

export function Laptop({ state, actions }: CloseUpProps) {
  const pageRef = useRef<HTMLDivElement>(null);

  const isDead = state.prompt?.label.startsWith('Laptop is dead') ?? false;
  const isCrashed = !isDead && (state.disaster === 'file_crash' || state.secondDisaster === 'file_crash');

  const workPct = Math.max(0, Math.min(100, state.work));
  const savedPct = Math.max(0, Math.min(workPct, state.savedWork));
  const totalChars = ESSAY_TEXT.length;
  const visibleChars = Math.round((workPct / 100) * totalChars);
  const savedChars = Math.round((savedPct / 100) * totalChars);

  const savedText = ESSAY_TEXT.slice(0, savedChars);
  const unsavedText = ESSAY_TEXT.slice(savedChars, visibleChars);

  const unsavedRaw = Math.max(0, state.work - state.savedWork);
  const hasUnsaved = unsavedRaw > 0;
  const unsavedRounded = hasUnsaved ? Math.max(1, Math.round(unsavedRaw)) : 0;
  const isSubmitted = state.hardCopy.step !== 'locked';
  const isReady = state.work >= 100;
  const submitProgress = state.prompt?.progress ?? 0;
  const isNormalWriting = !isDead && !isCrashed && !isReady && !isSubmitted;
  const isFullFocus = isNormalWriting && state.focus >= 0.98;
  const hasGolden = isNormalWriting && state.golden !== null;

  useEffect(() => {
    const el = pageRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [visibleChars, isDead, isCrashed, hasGolden]);

  return (
    <CloseUp title="Laptop" backdrop="desk" onClose={actions.close}>
      <div className="laptop-shell focus-shell">
        <FocusPages active={isFullFocus} />
        <div className={isFullFocus ? 'laptop-lid focus-lid focus-lid-full' : 'laptop-lid focus-lid'}>
          <div className="laptop-camera" aria-hidden="true">
            <span className="laptop-camera-lens" />
            <span
              className={
                isDead
                  ? 'laptop-camera-led laptop-camera-led-off'
                  : 'laptop-camera-led'
              }
            />
          </div>

          {isDead ? (
            <DeadScreen />
          ) : isCrashed ? (
            <CrashScreen onReopen={() => actions.act('reopen')} />
          ) : (
            <div className="laptop-screen laptop-editor">
              <header className="laptop-toolbar">
                <div className="laptop-file">
                  <svg
                    className="laptop-file-icon"
                    viewBox="0 0 20 20"
                    width="18"
                    height="18"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 2h8l4 4v12H4V2z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M7 9h6M7 12.5h6M7 16h4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="laptop-filename">assignment-final.doc</span>
                </div>

                {isFullFocus && <FocusBadge />}

                <div className="laptop-toolbar-right">
                  <span
                    className={
                      hasUnsaved
                        ? 'laptop-status laptop-status-unsaved'
                        : 'laptop-status laptop-status-saved'
                    }
                  >
                    {isSubmitted
                      ? 'Submitted'
                      : hasUnsaved
                        ? `Unsaved changes: ${unsavedRounded}%`
                        : 'Saved'}
                  </span>
                  <button
                    type="button"
                    className="laptop-save"
                    disabled={!hasUnsaved}
                    onClick={() => actions.act('save')}
                  >
                    Save
                  </button>
                </div>
              </header>

              <div className="laptop-workspace">
                <div className="laptop-page-wrap golden-anchor">
                  <article
                    ref={pageRef}
                    className={hasGolden ? 'laptop-page golden-page-pad' : 'laptop-page'}
                  >
                    <h1 className="laptop-doc-title">{ESSAY_TITLE}</h1>
                    <div className="laptop-doc-body">
                      <span>{savedText}</span>
                      {unsavedText && (
                        <mark className="laptop-unsaved">{unsavedText}</mark>
                      )}
                      <span className="laptop-caret" aria-hidden="true" />
                    </div>
                  </article>
                  <GoldenKey
                    golden={isNormalWriting ? state.golden : null}
                    work={state.work}
                    normalWriting={isNormalWriting}
                    actions={actions}
                  />
                </div>

                <aside className="laptop-side">
                  {isSubmitted ? (
                    <PrintPanel
                      sent={state.hardCopy.step !== 'ready'}
                      onPrint={() => actions.act('print')}
                    />
                  ) : !isReady ? (
                    <WriteButton actions={actions} />
                  ) : state.wifiOn ? (
                    <SubmitButton actions={actions} progress={submitProgress} />
                  ) : (
                    <button
                      type="button"
                      className="laptop-action laptop-action-offline"
                      disabled
                    >
                      <svg
                        className="laptop-offline-icon"
                        viewBox="0 0 28 24"
                        width="28"
                        height="24"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 9c6.5-5.5 15.5-5.5 22 0M7.5 13.5c4-3.4 9-3.4 13 0M12 18c1.2-1 2.8-1 4 0"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <line
                          x1="4"
                          y1="21"
                          x2="24"
                          y2="3"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="laptop-action-label">
                        No Wi-Fi. Restart the router.
                      </span>
                    </button>
                  )}
                </aside>
              </div>
            </div>
          )}
        </div>

        <FocusKeyboard focus={state.focus} active={isNormalWriting} />
      </div>
    </CloseUp>
  );
}

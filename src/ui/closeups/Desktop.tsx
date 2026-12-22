import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import '../../styles/closeup-desktop.css';

interface Point {
  x: number;
  y: number;
}

type StepStatus = 'idle' | 'current' | 'done';

const BOARD_W = 860;
const BOARD_H = 484;
const PAGES_REST: Point = { x: 424, y: 170 };
const DRAG_THRESHOLD_PX = 6;
const DRAWER_HIT_PAD_PX = 8;

const CHECKLIST_ITEMS = ['Staple', 'File it'] as const;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function getStepStatus(index: number, step: CloseUpProps['state']['hardCopy']['step']): StepStatus {
  if (step === 'filed') return 'done';
  if (step === 'stapled') return index === 0 ? 'done' : 'current';
  return index === 0 ? 'current' : 'idle';
}

function PaperChecklist({ step }: { step: CloseUpProps['state']['hardCopy']['step'] }) {
  return (
    <aside className="desktop-checklist" aria-label="Final steps">
      <span className="desktop-tape" aria-hidden="true" />
      <ol className="desktop-checklist-list">
        {CHECKLIST_ITEMS.map((label, index) => {
          const status = getStepStatus(index, step);
          return (
            <li key={label} className={`desktop-check desktop-check-${status}`}>
              <span className="desktop-check-box" aria-hidden="true">
                {status === 'done' && (
                  <svg className="desktop-check-tick" viewBox="0 0 16 16" focusable="false">
                    <path d="M3 8.5L6.5 12L13.5 4.5" />
                  </svg>
                )}
              </span>
              <span className="desktop-check-text">{label}</span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

function StaplerIcon() {
  return (
    <svg className="desktop-stapler-svg" viewBox="0 0 180 120" aria-hidden="true" focusable="false">
      {/* Desk cast shadow */}
      <ellipse cx="92" cy="102" rx="74" ry="12" fill="rgb(10 12 20 / 0.45)" />

      {/* Rubber base pad */}
      <rect x="20" y="76" width="142" height="24" rx="10" fill="#1c212e" stroke="var(--ink)" strokeWidth="3.5" />
      <rect x="28" y="82" width="126" height="6" rx="3" fill="#323a4f" />

      {/* Chrome anvil plate at the front */}
      <rect x="28" y="69" width="38" height="10" rx="4" fill="#c7d0df" stroke="var(--ink)" strokeWidth="2.5" />
      <line x1="36" y1="74" x2="58" y2="74" stroke="#6f7b91" strokeWidth="2" strokeLinecap="round" />

      {/* Inner metal magazine channel */}
      <path
        d="M36 58 L138 58 L142 74 L36 74 Z"
        fill="#9aa5b8"
        stroke="var(--ink)"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Pressable chunky red top arm */}
      <g className="desktop-stapler-arm">
        <path
          d="M24 44 C24 27, 40 20, 66 20 L146 24 C159 25, 165 34, 165 46 L165 62 C165 68, 160 72, 152 72 L134 72 L134 54 L28 54 C25 54, 24 50, 24 44 Z"
          fill="var(--red)"
          stroke="var(--ink)"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Top bevel highlight */}
        <path
          d="M38 30 L144 33"
          stroke="var(--red-light)"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.55"
        />
        {/* Recessed finger pad */}
        <rect x="34" y="34" width="44" height="12" rx="6" fill="#8f1c16" />
        {/* Hinge rivet */}
        <circle cx="147" cy="54" r="6" fill="#d9e0ec" stroke="var(--ink)" strokeWidth="2.5" />
      </g>
    </svg>
  );
}

export function Desktop({ state, actions }: CloseUpProps) {
  const step = state.hardCopy.step;
  const canStaple = step === 'carrying';
  const canFile = step === 'stapled';
  const isStapled = step === 'stapled' || step === 'filed';

  const boardRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLButtonElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    moved: boolean;
  } | null>(null);
  const dragPosRef = useRef<Point | null>(null);
  const suppressClickRef = useRef(false);
  const springFrameRef = useRef<number | null>(null);

  const [dragPos, setDragPos] = useState<Point | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [overDrawer, setOverDrawer] = useState(false);

  const updateDragPos = (pos: Point | null) => {
    dragPosRef.current = pos;
    setDragPos(pos);
  };

  const cancelSpring = () => {
    if (springFrameRef.current !== null) {
      window.cancelAnimationFrame(springFrameRef.current);
      springFrameRef.current = null;
    }
  };

  useEffect(() => {
    if (!canFile) {
      cancelSpring();
      dragRef.current = null;
      setIsDragging(false);
      setOverDrawer(false);
      updateDragPos(null);
    }
  }, [canFile]);

  useEffect(() => cancelSpring, []);

  const springBack = (from: Point) => {
    cancelSpring();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      updateDragPos(null);
      return;
    }
    const startTime = performance.now();
    const duration = 260;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const c1 = 1.4;
      const c3 = c1 + 1;
      const eased = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      updateDragPos({
        x: from.x + (PAGES_REST.x - from.x) * eased,
        y: from.y + (PAGES_REST.y - from.y) * eased,
      });
      if (t < 1) {
        springFrameRef.current = window.requestAnimationFrame(tick);
      } else {
        springFrameRef.current = null;
        updateDragPos(null);
      }
    };

    springFrameRef.current = window.requestAnimationFrame(tick);
  };

  const clientToBoard = (clientX: number, clientY: number): Point | null => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    const x = ((clientX - rect.left) / rect.width) * BOARD_W;
    const y = ((clientY - rect.top) / rect.height) * BOARD_H;
    return {
      x: clamp(x, 84, BOARD_W - 84),
      y: clamp(y, 72, BOARD_H - 54),
    };
  };

  const isClientOverDrawer = (clientX: number, clientY: number): boolean => {
    const rect = drawerRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return (
      clientX >= rect.left - DRAWER_HIT_PAD_PX &&
      clientX <= rect.right + DRAWER_HIT_PAD_PX &&
      clientY >= rect.top - DRAWER_HIT_PAD_PX &&
      clientY <= rect.bottom + DRAWER_HIT_PAD_PX
    );
  };

  const handlePagesPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!canFile || e.button !== 0) return;
    suppressClickRef.current = false;
    cancelSpring();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePagesPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const active = dragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;
    const dist = Math.hypot(
      e.clientX - active.startClientX,
      e.clientY - active.startClientY,
    );
    if (dist > DRAG_THRESHOLD_PX) {
      active.moved = true;
    }
    if (!active.moved) return;
    const pos = clientToBoard(e.clientX, e.clientY);
    if (pos) updateDragPos(pos);
    setOverDrawer(isClientOverDrawer(e.clientX, e.clientY));
  };

  const finishPagesDrag = (e: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const active = dragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    setIsDragging(false);
    setOverDrawer(false);
    // Browsers send a click after pointerup even after a drag that missed.
    suppressClickRef.current = !cancelled;

    if (cancelled) {
      if (dragPosRef.current) springBack(dragPosRef.current);
      else updateDragPos(null);
      return;
    }

    if (!active.moved) {
      updateDragPos(null);
      actions.act('file_copy');
      return;
    }

    if (isClientOverDrawer(e.clientX, e.clientY)) {
      updateDragPos(null);
      actions.act('file_copy');
    } else {
      const dropPos = clientToBoard(e.clientX, e.clientY) ?? dragPosRef.current ?? PAGES_REST;
      springBack(dropPos);
    }
  };

  const handlePagesClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (!canFile) return;
    actions.act('file_copy');
  };

  const pagesPos = dragPos ?? PAGES_REST;
  const statusLine = canStaple
    ? 'Staple the pages.'
    : canFile
      ? 'Put it in the drawer.'
      : 'Filed in the drawer.';

  return (
    <CloseUp title="Desk" backdrop="desk" onClose={actions.close}>
      <div className={`desktop-scene desktop-step-${step}`}>
        <div className="desktop-stage-wrap">
          <div ref={boardRef} className="desktop-board">
            {/* Warm desk lamp glow and wood grain */}
            <div className="desktop-wood" aria-hidden="true" />
            <div className="desktop-pen" aria-hidden="true" />

            <PaperChecklist step={step} />

            {/* Chunky red stapler */}
            <button
              type="button"
              className={[
                'desktop-target',
                'desktop-stapler',
                canStaple ? 'desktop-active' : 'desktop-idle',
              ].join(' ')}
              disabled={!canStaple}
              aria-label={canStaple ? 'Staple the pages' : 'Red stapler'}
              onClick={() => {
                if (canStaple) actions.act('staple');
              }}
            >
              <StaplerIcon />
              {canStaple && <span className="desktop-action-tag">Staple</span>}
            </button>

            {/* Wide desk drawer along the bottom */}
            <button
              ref={drawerRef}
              type="button"
              className={[
                'desktop-target',
                'desktop-drawer',
                canFile ? 'desktop-drawer-open desktop-active' : 'desktop-drawer-shut',
                overDrawer ? 'desktop-drawer-hot' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={!canFile}
              aria-label={canFile ? 'Put the stapled pages in the drawer' : 'Desk drawer, shut'}
              onClick={() => {
                if (canFile) actions.act('file_copy');
              }}
            >
              <span className="desktop-drawer-cavity" aria-hidden="true">
                {canFile && (
                  <span className="desktop-drawer-slot">
                    <span className="desktop-drawer-hint">
                      {overDrawer ? 'Drop to file' : 'File it'}
                    </span>
                  </span>
                )}
              </span>
              <span className="desktop-drawer-front" aria-hidden="true">
                <span className="desktop-drawer-handle" />
              </span>
            </button>

            {/* Three printed pages */}
            {step !== 'filed' && (
              <button
                type="button"
                className={[
                  'desktop-target',
                  'desktop-pages',
                  isStapled ? 'desktop-pages-neat' : 'desktop-pages-messy',
                  canFile ? 'desktop-pages-ready' : '',
                  isDragging ? 'desktop-pages-dragging' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{
                  left: `${(pagesPos.x / BOARD_W) * 100}%`,
                  top: `${(pagesPos.y / BOARD_H) * 100}%`,
                }}
                disabled={!canFile}
                aria-label={
                  canFile
                    ? 'Stapled pages, click or drag into the drawer'
                    : 'Loose printed pages, staple them first'
                }
                onPointerDown={handlePagesPointerDown}
                onPointerMove={handlePagesPointerMove}
                onPointerUp={(e) => finishPagesDrag(e, false)}
                onPointerCancel={(e) => finishPagesDrag(e, true)}
                onClick={handlePagesClick}
              >
                <span className="desktop-sheet desktop-sheet-back" aria-hidden="true" />
                <span className="desktop-sheet desktop-sheet-mid" aria-hidden="true" />
                <span className="desktop-sheet desktop-sheet-top" aria-hidden="true">
                  {isStapled && <span className="desktop-staple" />}
                  <span className="desktop-page-kicker">Final copy</span>
                  <span className="desktop-page-title">Why I should have started earlier</span>
                  <span className="desktop-page-rule" />
                  <span className="desktop-page-lines">
                    <span className="desktop-page-line" />
                    <span className="desktop-page-line desktop-page-line-short" />
                    <span className="desktop-page-line" />
                    <span className="desktop-page-line desktop-page-line-med" />
                  </span>
                  <span className="desktop-page-footer">1 / 3</span>
                </span>
              </button>
            )}
          </div>
        </div>

        <p
          className={`desktop-status ${canStaple || canFile ? 'desktop-status-active' : ''}`}
          aria-live="polite"
        >
          {statusLine}
        </p>
      </div>
    </CloseUp>
  );
}

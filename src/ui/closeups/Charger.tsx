import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { CloseUp } from './CloseUp';
import type { CloseUpProps } from './CloseUp';
import '../../styles/closeup-charger.css';

interface Point {
  x: number;
  y: number;
}

const BOARD_W = 800;
const BOARD_H = 450;
const SOCKET_POS: Point = { x: 298, y: 216 };
const REST_POS: Point = { x: 634, y: 238 };
const CABLE_ANCHOR: Point = { x: 752, y: 472 };
const SNAP_RADIUS = 115;
const DRAG_THRESHOLD_PX = 6;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function buildCablePath(plug: Point): string {
  const startX = plug.x;
  const startY = plug.y + 46;
  const dx = CABLE_ANCHOR.x - startX;
  const sag = Math.max(70, Math.abs(dx) * 0.28);
  const cp1x = startX + dx * 0.12;
  const cp1y = startY + sag;
  const cp2x = CABLE_ANCHOR.x - dx * 0.25;
  const cp2y = Math.min(BOARD_H + 30, Math.max(startY + 80, CABLE_ANCHOR.y - 90));
  return `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${CABLE_ANCHOR.x} ${CABLE_ANCHOR.y}`;
}

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function Charger({ state, actions }: CloseUpProps) {
  const powerCut = state.disaster === 'power_cut';
  const charging = state.charging;
  const canUse = !powerCut && !charging;

  const boardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const springFrameRef = useRef<number | null>(null);

  const [dragPos, setDragPos] = useState<Point | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const cancelSpring = () => {
    if (springFrameRef.current !== null) {
      window.cancelAnimationFrame(springFrameRef.current);
      springFrameRef.current = null;
    }
  };

  useEffect(() => {
    if (!canUse) {
      cancelSpring();
      dragRef.current = null;
      setIsDragging(false);
      setDragPos(null);
    }
  }, [canUse]);

  useEffect(() => cancelSpring, []);

  const springBack = (from: Point) => {
    cancelSpring();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDragPos(null);
      return;
    }
    const startTime = performance.now();
    const duration = 260;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Ease-out back curve for a gentle spring return
      const c1 = 1.4;
      const c3 = c1 + 1;
      const eased = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      setDragPos({
        x: from.x + (REST_POS.x - from.x) * eased,
        y: from.y + (REST_POS.y - from.y) * eased,
      });
      if (t < 1) {
        springFrameRef.current = window.requestAnimationFrame(step);
      } else {
        springFrameRef.current = null;
        setDragPos(null);
      }
    };

    springFrameRef.current = window.requestAnimationFrame(step);
  };

  const clientToBoard = (clientX: number, clientY: number): Point | null => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    const x = ((clientX - rect.left) / rect.width) * BOARD_W;
    const y = ((clientY - rect.top) / rect.height) * BOARD_H;
    return {
      x: clamp(x, 56, BOARD_W - 56),
      y: clamp(y, 56, BOARD_H - 64),
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!canUse || e.button !== 0) return;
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

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const active = dragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;
    const movedDist = Math.hypot(
      e.clientX - active.startClientX,
      e.clientY - active.startClientY,
    );
    if (movedDist > DRAG_THRESHOLD_PX) {
      active.moved = true;
    }
    if (!active.moved) return;
    const pos = clientToBoard(e.clientX, e.clientY);
    if (pos) setDragPos(pos);
  };

  const finishDrag = (e: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const active = dragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    setIsDragging(false);
    // The browser sends a click after every release, even after a drag that missed.
    suppressClickRef.current = !cancelled;

    if (cancelled) {
      if (dragPos) springBack(dragPos);
      else setDragPos(null);
      return;
    }

    if (!active.moved) {
      setDragPos(null);
      actions.act('plug_charger');
      return;
    }

    const dropPos = clientToBoard(e.clientX, e.clientY) ?? dragPos ?? REST_POS;
    if (distance(dropPos, SOCKET_POS) <= SNAP_RADIUS) {
      setDragPos(null);
      actions.act('plug_charger');
    } else {
      springBack(dropPos);
    }
  };

  const handleClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (!canUse) return;
    actions.act('plug_charger');
  };

  const plugPos: Point = charging ? SOCKET_POS : (dragPos ?? REST_POS);
  const nearSocket = isDragging && dragPos !== null && distance(dragPos, SOCKET_POS) <= SNAP_RADIUS;
  const cablePath = buildCablePath(plugPos);
  const lampOn = charging && !powerCut;

  const caption = powerCut
    ? 'No power. Reset the breaker first.'
    : charging
      ? 'Charging. You can walk away.'
      : 'Drag the plug into the socket.';

  const plugLabel = powerCut
    ? 'Charger plug unavailable, no power'
    : charging
      ? 'Charger plugged in'
      : 'Plug in laptop charger';

  return (
    <CloseUp title="Wall charger" backdrop="wall" onClose={actions.close}>
      <div className={`charger-scene${powerCut ? ' charger-scene-dim' : ''}`}>
        <div className="charger-stage-wrap">
          <div ref={boardRef} className="charger-board">
            {/* Wall plate with Indian Type D three-pin socket and left switch */}
            <div className="charger-plate">
              <span className="charger-screw charger-screw-l" aria-hidden="true" />
              <span className="charger-screw charger-screw-r" aria-hidden="true" />

              <div className="charger-plate-inner">
                <div className="charger-switch-col" aria-hidden="true">
                  <span
                    className={`charger-lamp${lampOn ? ' charger-lamp-on' : ''}`}
                  />
                  <div className="charger-wall-switch">
                    <span className="charger-wall-switch-rocker" />
                  </div>
                </div>

                <div
                  className={[
                    'charger-socket',
                    canUse ? 'charger-socket-ready' : '',
                    nearSocket ? 'charger-socket-hot' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-hidden="true"
                >
                  <svg
                    className="charger-socket-svg"
                    viewBox="0 0 160 160"
                    focusable="false"
                  >
                    <circle
                      cx="80"
                      cy="80"
                      r="72"
                      fill="#e5dfd0"
                      stroke="#b9b19f"
                      strokeWidth="4"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="58"
                      fill="#d8d1c0"
                      stroke="#aca492"
                      strokeWidth="2.5"
                    />
                    {/* Top earth pin hole (larger, Type D) */}
                    <circle cx="80" cy="46" r="13.5" fill="var(--ink)" />
                    <circle cx="80" cy="46" r="10" fill="#0c0e12" />
                    {/* Bottom-left & bottom-right live/neutral pin holes */}
                    <circle cx="52" cy="100" r="11" fill="var(--ink)" />
                    <circle cx="52" cy="100" r="8" fill="#0c0e12" />
                    <circle cx="108" cy="100" r="11" fill="var(--ink)" />
                    <circle cx="108" cy="100" r="8" fill="#0c0e12" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Cable SVG following the plug */}
            <svg
              className="charger-cable-svg"
              viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
              aria-hidden="true"
              focusable="false"
            >
              <path
                className="charger-cable-shadow"
                d={cablePath}
                transform="translate(4 8)"
              />
              <path className="charger-cable-outer" d={cablePath} />
              <path className="charger-cable-sheen" d={cablePath} />
              {lampOn && <path className="charger-cable-pulse" d={cablePath} />}
            </svg>

            {/* Draggable / clickable laptop charger plug */}
            <button
              type="button"
              className={[
                'charger-plug',
                charging ? 'charger-plug-in' : 'charger-plug-out',
                isDragging ? 'charger-plug-dragging' : '',
                powerCut ? 'charger-plug-disabled' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{
                left: `${(plugPos.x / BOARD_W) * 100}%`,
                top: `${(plugPos.y / BOARD_H) * 100}%`,
              }}
              disabled={!canUse}
              aria-label={plugLabel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={(e) => finishDrag(e, false)}
              onPointerCancel={(e) => finishDrag(e, true)}
              onClick={handleClick}
            >
              <svg
                className="charger-plug-svg"
                viewBox="0 0 120 144"
                aria-hidden="true"
                focusable="false"
              >
                {/* Brass pins peeking slightly when unplugged */}
                {!charging && (
                  <g className="charger-plug-pins">
                    <rect x="6" y="42" width="16" height="9" rx="4" fill="#d9a441" stroke="var(--ink)" strokeWidth="2" />
                    <rect x="10" y="66" width="14" height="8" rx="4" fill="#d9a441" stroke="var(--ink)" strokeWidth="2" />
                  </g>
                )}
                {/* Moulded 3-pin plug body */}
                <path
                  d="M60 12 C88 12 104 34 102 64 C100 88 86 102 60 102 C34 102 20 88 18 64 C16 34 32 12 60 12 Z"
                  fill="#262c38"
                  stroke="var(--ink)"
                  strokeWidth="4"
                />
                {/* Top recessed grip face */}
                <path
                  d="M60 22 C80 22 92 38 90 61 C88 79 78 90 60 90 C42 90 32 79 30 61 C28 38 40 22 60 22 Z"
                  fill="#343c4d"
                />
                {/* Tactile grip ribs */}
                <line x1="44" y1="48" x2="76" y2="48" stroke="#1a1f29" strokeWidth="4" strokeLinecap="round" />
                <line x1="42" y1="59" x2="78" y2="59" stroke="#1a1f29" strokeWidth="4" strokeLinecap="round" />
                <line x1="46" y1="70" x2="74" y2="70" stroke="#1a1f29" strokeWidth="4" strokeLinecap="round" />
                {/* Accent collar & cable strain relief boot */}
                <rect x="46" y="98" width="28" height="10" rx="3" fill={lampOn ? '#34c769' : 'var(--amber)'} stroke="var(--ink)" strokeWidth="2.5" />
                <path
                  d="M49 108 L71 108 L68 138 Q60 142 52 138 Z"
                  fill="#202530"
                  stroke="var(--ink)"
                  strokeWidth="3"
                />
                <line x1="52" y1="118" x2="68" y2="118" stroke="#394254" strokeWidth="2.5" />
                <line x1="53" y1="127" x2="67" y2="127" stroke="#394254" strokeWidth="2.5" />
              </svg>
            </button>
          </div>
        </div>

        <p
          className={[
            'charger-caption',
            powerCut ? 'charger-caption-alert' : '',
            lampOn ? 'charger-caption-ok' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          role="status"
        >
          {caption}
        </p>
      </div>
    </CloseUp>
  );
}

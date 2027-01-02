import { type PointerEvent, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import { DEVTOOLS_CSS } from "./devtools.css";
import {
  DEFAULT_SCENARIO,
  labelOf,
  opensSameForm,
  readScenario,
  type Scenario,
  SCENARIO_GROUPS,
} from "./scenarios";

type Corner = { x: "left" | "right"; y: "top" | "bottom" };
type Saved = { isOpen: boolean; corner: Corner };

const STORAGE_KEY = "recruit-devtools";
/** 이보다 적게 움직였으면 끌기가 아니라 누르기다 */
const DRAG_THRESHOLD = 6;

/** 도구가 새로고침하는 중이면 지원서가 나갈지 묻지 않게 한다 */
let isReloading = false;

const readSaved = (): Saved => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "");
    if (saved?.corner?.x && saved.corner.y) return saved;
  } catch {
    // 처음이거나 읽을 수 없으면 기본 자리에서 시작한다
  }
  return { isOpen: false, corner: { x: "right", y: "bottom" } };
};

const Devtools = () => {
  const [{ isOpen, corner }, setSaved] = useState(readSaved);
  const [scenario, setScenario] = useState(() => readScenario(document.cookie));
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const wasDragged = useRef(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ isOpen, corner }));
  }, [isOpen, corner]);

  const setIsOpen = (next: boolean) =>
    setSaved((saved) => ({ ...saved, isOpen: next }));

  const choose = (next: Scenario) => {
    document.cookie = `mock=${next}; path=/`;
    setScenario(next);
    // 제출 상황만 바꿀 때는 쓰던 답을 지우지 않는다
    if (opensSameForm(scenario, next)) return;
    isReloading = true;
    window.location.reload();
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    startRef.current = { x: event.clientX, y: event.clientY };
    wasDragged.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent) => {
    const start = startRef.current;
    if (!start) return;
    const moved = { x: event.clientX - start.x, y: event.clientY - start.y };
    if (Math.hypot(moved.x, moved.y) < DRAG_THRESHOLD && !wasDragged.current) {
      return;
    }
    wasDragged.current = true;
    setDrag(moved);
  };

  /** 놓은 곳에서 가까운 모서리로 간다 */
  const handlePointerUp = (event: PointerEvent) => {
    startRef.current = null;
    if (!wasDragged.current) return;
    setDrag(null);
    setSaved((saved) => ({
      ...saved,
      corner: {
        x: event.clientX < window.innerWidth / 2 ? "left" : "right",
        y: event.clientY < window.innerHeight / 2 ? "top" : "bottom",
      },
    }));
  };

  const isChanged = scenario !== DEFAULT_SCENARIO;

  return (
    <div
      className="root"
      data-x={corner.x}
      data-y={corner.y}
      data-dragging={drag ? "" : undefined}
      style={drag ? { translate: `${drag.x}px ${drag.y}px` } : undefined}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isOpen) return;
        setIsOpen(false);
        triggerRef.current?.focus();
      }}
    >
      {isOpen && !drag && (
        <section id="panel" className="panel" aria-label="개발 도구">
          <header>
            <h2>가짜 API</h2>
            <div>
              <button
                type="button"
                className="tool"
                disabled={!isChanged}
                onClick={() => choose(DEFAULT_SCENARIO)}
              >
                초기화
              </button>
              <button
                type="button"
                className="tool"
                aria-label="개발 도구 닫기"
                onClick={() => setIsOpen(false)}
              >
                ✕
              </button>
            </div>
          </header>
          {SCENARIO_GROUPS.map(({ title, scenarios }) => (
            <fieldset key={title}>
              <legend>{title}</legend>
              {Object.entries(scenarios).map(([id, { label, description }]) => (
                <label key={id}>
                  <input
                    type="radio"
                    name="scenario"
                    checked={id === scenario}
                    onChange={() => choose(id as Scenario)}
                  />
                  <span className="name">{label}</span>
                  <span className="hint">{description}</span>
                </label>
              ))}
            </fieldset>
          ))}
          <footer>버튼을 끌면 다른 모서리로 옮길 수 있습니다.</footer>
        </section>
      )}
      <button
        ref={triggerRef}
        type="button"
        className="trigger"
        aria-expanded={isOpen}
        aria-controls={isOpen ? "panel" : undefined}
        aria-label={`개발 도구, 지금 상황: ${labelOf(scenario)}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={() => {
          // 끌고 놓을 때도 click 이 온다
          if (wasDragged.current) {
            wasDragged.current = false;
            return;
          }
          setIsOpen(!isOpen);
        }}
      >
        <span className="dot" data-changed={isChanged ? "" : undefined} />
        {isChanged ? labelOf(scenario) : "Mock"}
      </button>
    </div>
  );
};

/** 개발할 때만 뜨는 도구. 배포한 사이트에는 들어가지 않는다 */
export const mountDevtools = () => {
  // 지원서보다 먼저 등록해야 먼저 불린다
  window.addEventListener("beforeunload", (event) => {
    if (isReloading) event.stopImmediatePropagation();
  });

  const host = document.createElement("div");
  host.dataset.devtools = "";
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = DEVTOOLS_CSS;
  const container = document.createElement("div");
  shadow.append(style, container);
  document.body.append(host);
  createRoot(container).render(<Devtools />);
};

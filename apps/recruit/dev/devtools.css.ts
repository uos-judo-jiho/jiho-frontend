/** 사이트의 스타일과 섞이지 않게 shadow root 안에 넣는다 */
export const DEVTOOLS_CSS = `
:host { all: initial; }
* { box-sizing: border-box; margin: 0; font: inherit; }

.root {
  --bg: #17181c; --raised: #24262c; --line: #34373f;
  --text: #f2f3f5; --muted: #a3a8b4; --on: #f5b34a;
  position: fixed; z-index: 2147483647;
  color: var(--text); color-scheme: dark;
  font: 13px/1.4 ui-sans-serif, system-ui, sans-serif;
}
.root[data-y="bottom"] { bottom: 12px; }
.root[data-y="top"] { top: 12px; }
/* 휴대폰 크기에서는 아래에 고정된 버튼을 가리지 않는다 */
@media (width < 1024px) { .root[data-y="bottom"] { bottom: 96px; } }
.root[data-x="right"] { right: 12px; }
.root[data-x="left"] { left: 12px; }

button { border: 0; background: none; color: inherit; cursor: pointer; text-align: start; }
button:focus-visible { outline: 2px solid var(--on); outline-offset: 2px; }

.trigger {
  display: flex; align-items: center; gap: 7px;
  height: 36px; padding: 0 13px; border: 1px solid var(--line); border-radius: 999px;
  background: var(--bg); box-shadow: 0 6px 20px rgb(0 0 0 / 28%);
  font-weight: 600; touch-action: none; user-select: none;
}
.trigger:hover { background: var(--raised); }
.root[data-dragging] .trigger { cursor: grabbing; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #55c08a; }
.dot[data-changed] { background: var(--on); }

.panel {
  position: absolute; width: min(300px, calc(100vw - 24px));
  max-height: min(520px, calc(100dvh - 170px)); overflow-y: auto; overscroll-behavior: contain;
  border: 1px solid var(--line); border-radius: 12px; background: var(--bg);
  box-shadow: 0 16px 48px rgb(0 0 0 / 38%);
}
.root[data-y="bottom"] .panel { bottom: 44px; }
.root[data-y="top"] .panel { top: 44px; }
.root[data-x="right"] .panel { right: 0; }
.root[data-x="left"] .panel { left: 0; }

header {
  position: sticky; top: 0; display: flex; align-items: center; justify-content: space-between;
  padding: 8px 8px 8px 14px; border-bottom: 1px solid var(--line); background: var(--bg);
}
h2 { font-weight: 600; }
.tool { padding: 6px 9px; border-radius: 6px; color: var(--muted); }
.tool:hover:not(:disabled) { background: var(--raised); color: var(--text); }
.tool:disabled { opacity: 0.45; cursor: default; }

fieldset { padding: 10px 6px 4px; border: 0; }
legend { float: left; width: 100%; padding: 0 8px 4px; color: var(--muted); font-size: 11px; font-weight: 600; }
label {
  clear: both; display: flex; align-items: center; gap: 10px;
  min-height: 36px; padding: 5px 8px; border-radius: 7px; cursor: pointer;
}
label:hover { background: var(--raised); }
label:has(:checked) { background: var(--raised); }
label:has(:focus-visible) { outline: 2px solid var(--on); outline-offset: -2px; }
input { width: 14px; height: 14px; accent-color: var(--on); outline: none; }
.name { flex: 1; }
.hint { color: var(--muted); font-size: 11px; text-align: end; }
footer { padding: 8px 14px 11px; border-top: 1px solid var(--line); margin-top: 6px; color: var(--muted); font-size: 11px; }
`;

import { SCENARIOS } from "./scenarios";

/** 화면 오른쪽 위에서 상황을 고르는 개발용 도구. 배포한 사이트에는 들어가지 않는다 */
export const mountMockPanel = () => {
  const select = document.createElement("select");
  select.setAttribute("aria-label", "개발용: 서버 상황");
  select.dataset.mockPanel = "";
  select.style.cssText =
    "position:fixed;top:4px;left:50%;translate:-50%;z-index:99;max-width:9rem;padding:2px 6px;border:1px dashed #b45309;border-radius:6px;background:#fffbeb;color:#78350f;font-size:12px";

  const current = /(?:^|;\s*)mock=([\w-]+)/.exec(document.cookie)?.[1];
  for (const [value, label] of Object.entries(SCENARIOS)) {
    select.add(new Option(label, value, false, value === current));
  }
  select.addEventListener("change", () => {
    document.cookie = `mock=${select.value}; path=/`;
    window.location.reload();
  });
  document.body.append(select);
};

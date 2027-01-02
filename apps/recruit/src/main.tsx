import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";

import { App } from "@/app";
import "@/index.css";

const JoinPage = lazy(() =>
  import("@/pages/join/join-page").then(({ JoinPage }) => ({
    default: JoinPage,
  })),
);

const isJoin = /^\/join\/?$/.test(window.location.pathname);

if (isJoin) {
  // 같은 탭에서 새로 받은 링크를 열면 # 뒤만 바뀌어 페이지를 다시 읽지 않는다
  window.addEventListener("hashchange", () => window.location.reload());
} else {
  // 답은 메모리에만 있어 새로고침하면 사라진다. 주소에 남은 단계도 지우고 처음부터 시작한다
  window.history.replaceState(null, "", window.location.pathname);
}

if (import.meta.env.DEV && import.meta.env.VITE_MOCK === "1") {
  void import("../dev/devtools").then(({ mountDevtools }) => mountDevtools());
}

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

createRoot(root).render(
  <StrictMode>
    {isJoin ? (
      <Suspense>
        <JoinPage token={window.location.hash.slice(1)} />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);

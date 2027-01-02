import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "@/app";
import "@/index.css";

// 답은 메모리에만 있어 새로고침하면 사라진다. 주소에 남은 단계도 지우고 처음부터 시작한다
window.history.replaceState(null, "", window.location.pathname);

if (import.meta.env.DEV && import.meta.env.VITE_MOCK === "1") {
  void import("../dev/mock-panel").then(({ mountMockPanel }) =>
    mountMockPanel(),
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ClosedPage } from "@/closed-page";
import "@/index.css";

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

createRoot(root).render(
  <StrictMode>
    <ClosedPage />
  </StrictMode>,
);

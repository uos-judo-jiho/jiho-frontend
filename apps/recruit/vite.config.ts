import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { mockApi } from "./dev/mock-api";

/** 실제 API 로 시험할 때만 적는다. 없으면 가짜 서버를 쓴다 */
const apiTarget = process.env.VITE_API_PROXY_TARGET;

export default defineConfig({
  plugins: [tailwindcss(), react(), !apiTarget && mockApi()],
  define: {
    "import.meta.env.VITE_MOCK": JSON.stringify(apiTarget ? "0" : "1"),
  },
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  server: {
    port: 3004,
    proxy: apiTarget
      ? { "/api": { target: apiTarget, changeOrigin: true } }
      : undefined,
  },
  preview: { port: 3004 },
  test: { environment: "happy-dom" },
});

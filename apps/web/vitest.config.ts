import path from "path";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/**
 * 테스트 전용 vite 설정.
 *
 * `vite.config.ts` 를 그대로 쓰지 않는 이유: 그쪽은 `tanstackStart()` 와
 * `nitroV2Plugin()` 을 싣는다. 둘은 라우트 파일을 훑어 `routeTree.gen.ts` 를
 * 다시 쓰고 SSR·Nitro 빌드 파이프라인을 붙이는데, 테스트에는 필요 없고 테스트를
 * 돌릴 때마다 생성 파일이 바뀌는 부작용만 남는다. 여기서는 JSX 변환(react)과
 * `@` 별칭만 있으면 된다.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    globals: true,
    environment: "happy-dom",
    setupFiles: "./src/test/setup.ts",
  },
});

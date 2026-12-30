import { createFileRoute } from "@tanstack/react-router";

/**
 * 배포가 새 이미지로 바뀌었는지 확인하는 주소. `commit` 은 이미지에 새겨진 커밋이다.
 * 백엔드는 보지 않는다 — API 장애로 멀쩡한 web 배포를 되돌리지 않기 위해서다.
 */
export const Route = createFileRoute("/healthz")({
  server: {
    handlers: {
      GET: () =>
        Response.json(
          { ok: true, commit: process.env.GIT_SHA || null },
          {
            headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
          },
        ),
    },
  },
});

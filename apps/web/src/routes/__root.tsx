import { MotionProvider } from "@packages/jds/interactions/motion";
import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { OverlayProvider } from "overlay-kit";

import { NotFoundPage } from "@/pages/not-found-page";
import { adsQueryOptions } from "@/features/ads";
import { newsArchiveQueryOptions } from "@/features/news";
import { SITE } from "@/shared/config/site";
import { gaScript } from "@/features/seo/analytics";

// side-effect import: Start 가 client 매니페스트 기준으로 <link> 를 주입하므로
// SSR 번들이 자체 계산한 (client 와 어긋날 수 있는) asset URL 을 참조하지 않는다
import "@/app/index.css";

export interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  // SSR HTML 은 해시된 자산 URL 을 참조하므로 절대 stale 하게 재사용되면
  // 안 된다 (옛 HTML 이 캐시되면 배포 후 사라진 옛 해시 자산을 요청해 404).
  // no-cache = 캐시하되 매 사용 전 서버 재검증.
  headers: () => ({ "cache-control": "no-cache" }),
  // 헤더(메뉴의 연도 목록)와 푸터가 모든 페이지에서 지호지 아카이브를 참조한다.
  // 여기서 한 번 채워 두지 않으면 페이지마다 SSR 중에 서스펜스 워터폴이 생긴다.
  // /news 도 같은 쿼리를 그대로 쓰므로 아카이브 요청은 방문당 한 번뿐이다.
  //
  // 광고 목록도 같은 이유로 여기서 받는다 — 응답이 작고 이용자별로 다르지 않아
  // 구좌가 몇 개든 방문당 한 번이면 된다. 둘 다 실패해도 페이지는 떠야 하므로
  // 각각 따로 감싸고(하나의 실패가 다른 하나를 막지 않는다), 광고는 비어 있으면
  // 구좌가 조용히 사라진다.
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient
        .ensureQueryData(newsArchiveQueryOptions())
        .catch((error) => {
          console.error("[SSR] News archive prefetch error:", error);
        }),
      context.queryClient.ensureQueryData(adsQueryOptions()).catch((error) => {
        console.error("[SSR] Ads prefetch error:", error);
      }),
    ]);
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "서울시립대학교 유도부 지호" },
      { name: "title", content: "서울시립대학교 유도부 지호" },
      { name: "description", content: SITE.description },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "서울시립대학교 유도부 지호" },
      { property: "og:site_name", content: SITE.name },
      { property: "og:locale", content: "ko_KR" },
      { property: "og:description", content: SITE.description },
      { property: "og:url", content: "https://uosjudo.com" },
      { property: "og:image", content: `${SITE.url}/og.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "msapplication-TileColor", content: "#ffffff" },
      { name: "msapplication-TileImage", content: "/ms-icon-144x144.png" },
      { name: "theme-color", content: "#fcfcfb" },
      {
        name: "google-site-verification",
        content: "yneFuEywicpsOuZx6g_znGWaJqeBxHf267BC1odklrw",
      },
      {
        name: "naver-site-verification",
        content: "107d360f3a1b219ad68f5cde4458b99197e72711",
      },
    ],
    links: [
      // Pretendard Variable — 동적 서브셋이라 실제 쓰인 글리프만 내려받는다
      { rel: "preconnect", href: "https://cdn.jsdelivr.net", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css",
      },
      { hrefLang: "ko-KR", rel: "alternate", href: "http://uosjudo.com" },
      {
        rel: "apple-touch-icon",
        sizes: "57x57",
        href: "/apple-icon-57x57.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "60x60",
        href: "/apple-icon-60x60.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "72x72",
        href: "/apple-icon-72x72.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "76x76",
        href: "/apple-icon-76x76.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "114x114",
        href: "/apple-icon-114x114.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "120x120",
        href: "/apple-icon-120x120.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "144x144",
        href: "/apple-icon-144x144.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "152x152",
        href: "/apple-icon-152x152.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "180x180",
        href: "/apple-icon-180x180.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "192x192",
        href: "/android-icon-192x192.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "32x32",
        href: "/favicon-32x32.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "96x96",
        href: "/favicon-96x96.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "16x16",
        href: "/favicon-16x16.png",
      },
      { rel: "manifest", href: "/manifest.json" },
    ],
    // 운영 도메인에서만 방문 통계를 모은다 (로컬 · IP 접속은 잡히지 않는다)
    scripts: [{ children: gaScript }],
  }),
  notFoundComponent: NotFoundPage,
  component: RootComponent,
  shellComponent: RootDocument,
});

/**
 * overlay-kit 프로바이더를 라우터 트리 안쪽에 둔다 — 여기서 열린 모달도
 * `<Link>` 나 `useNavigate` 같은 라우터 훅을 그대로 쓸 수 있다.
 * 서버 렌더에서는 열린 오버레이가 없으므로 children 만 그대로 통과한다.
 */
function RootComponent() {
  return (
    // 인터랙션 애니메이션 기능은 첫 화면을 그린 뒤 따로 받는다 (LazyMotion)
    <MotionProvider>
      <OverlayProvider>
        <Outlet />
      </OverlayProvider>
    </MotionProvider>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

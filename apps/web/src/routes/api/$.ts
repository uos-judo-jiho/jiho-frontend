import { createFileRoute } from "@tanstack/react-router";

import { getBackendBaseUrl, serverConsole } from "@/server/config";

/**
 * 백엔드 API 프록시 (기존 express server/index.ts 의 /api 미들웨어 이식).
 * dev/prod 동일하게 server route 가 처리한다.
 */
const proxyApiRequest = async (request: Request, splat: string) => {
  try {
    const backendBaseUrl = getBackendBaseUrl();
    const requestUrl = new URL(request.url);

    const targetUrl = `${backendBaseUrl}/api/${splat}${requestUrl.search}`;

    serverConsole.info(`[${request.method}] ${targetUrl}`);

    const bodyText = ["GET", "HEAD"].includes(request.method)
      ? undefined
      : await request.text();
    const hasBody = !!bodyText && bodyText.length > 0;

    const authorization = request.headers.get("authorization");
    const cookie = request.headers.get("cookie");
    // nginx 가 $proxy_add_x_forwarded_for 로 붙여 준 값을 손대지 않고 넘긴다.
    // API 는 오른쪽부터 "믿지 않는 첫 주소" 를 방문자 IP 로 고르므로, 클라이언트가
    // 앞쪽에 위조해 넣은 값은 쓰이지 않는다. 이걸 빼면 API 가 web 방문자 전체를
    // web 서버 IP 하나로 보고 IP 당 제한(광고 이벤트 60회/분 등)을 함께 쓴다. (#214)
    const forwardedFor = request.headers.get("x-forwarded-for");
    // 브라우저가 저장해 둔 응답이 그대로인지 API 가 판단해 304 로 답하게 한다
    const ifNoneMatch = request.headers.get("if-none-match");

    const response = await fetch(targetUrl, {
      method: request.method,
      redirect: "manual",
      headers: {
        // 본문 없는 POST(logout/refresh 등)에 Content-Type 을 붙이면
        // Fastify 가 "빈 본문"으로 거부하므로 본문이 있을 때만 전달한다.
        ...(hasBody && {
          "Content-Type":
            request.headers.get("content-type") || "application/json",
        }),
        "User-Agent": request.headers.get("user-agent") || "proxy",
        ...(authorization && { Authorization: authorization }),
        ...(cookie && { Cookie: cookie }),
        ...(forwardedFor && { "X-Forwarded-For": forwardedFor }),
        ...(ifNoneMatch && { "If-None-Match": ifNoneMatch }),
      },
      body: hasBody ? bodyText : undefined,
    });

    const location = response.headers.get("location");

    // Convert 302 redirects to 401 for CORS compatibility
    if (response.status === 302 || response.status === 301) {
      if (location?.includes("/admin") || location?.includes("/login")) {
        // 본문을 쓰지 않고 빠져나가므로 스트림을 닫아 커넥션을 돌려준다
        void response.body?.cancel();
        return Response.json(
          {
            error: "Unauthorized",
            message: "Authentication required",
            redirectTo: location,
          },
          { status: 401, headers: { "X-Robots-Tag": "noindex, nofollow" } },
        );
      }
    }

    const headers = new Headers({ "X-Robots-Tag": "noindex, nofollow" });

    const contentType = response.headers.get("content-type");
    if (contentType) {
      headers.set("Content-Type", contentType);
    }

    // 파일 다운로드는 이 헤더가 있어야 원래 파일명으로 저장된다
    const contentDisposition = response.headers.get("content-disposition");
    if (contentDisposition) {
      headers.set("Content-Disposition", contentDisposition);
    }

    // 요청 횟수 제한(429)일 때 브라우저가 언제 다시 시도할지 알 수 있게 한다
    const retryAfter = response.headers.get("retry-after");
    if (retryAfter) {
      headers.set("Retry-After", retryAfter);
    }

    // 저장 여부는 API 가 정한다 (공개 조회는 no-cache + ETag, 나머지는 no-store)
    for (const name of ["Cache-Control", "ETag"]) {
      const value = response.headers.get(name);
      if (value) headers.set(name, value);
    }

    // 401 로 바꾸지 않은 리다이렉트는 Location 이 없으면 의미가 없다
    if (location) {
      headers.set("Location", location);
    }

    // Set-Cookie 전달 (인증에 필수)
    const setCookies =
      typeof response.headers.getSetCookie === "function"
        ? response.headers.getSetCookie()
        : [response.headers.get("set-cookie")].filter((v): v is string => !!v);
    for (const value of setCookies) {
      headers.append("Set-Cookie", value);
    }

    // 본문은 읽지 않고 그대로 흘려보낸다.
    // 이전에는 `await response.text()` 로 받아 문자열로 다시 내보냈는데,
    // 그 과정에서 바이너리(이미지·첨부파일)가 UTF-8 로 디코딩됐다 재인코딩되며
    // 깨졌다. 게다가 응답 전체가 메모리에 올라가고 스트리밍도 사라졌다.
    // 204/304 처럼 본문이 없는 상태 코드에서는 fetch 가 body 를 null 로 주므로
    // Response 생성자도 그대로 받아들인다.
    return new Response(response.body, { status: response.status, headers });
  } catch (error) {
    serverConsole.error("Proxy error:", error);
    return Response.json({ error: "Proxy error" }, { status: 500 });
  }
};

export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      ANY: ({ request, params }) =>
        proxyApiRequest(request, params._splat ?? ""),
    },
  },
});

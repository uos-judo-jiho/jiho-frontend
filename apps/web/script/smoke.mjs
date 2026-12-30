/**
 * 띄운 web 서버가 정상인지 확인한다. 이미지에 함께 담겨 CI 와 배포가 같은 확인을 한다.
 *
 *   docker exec <컨테이너> node apps/web/script/smoke.mjs <커밋 SHA>
 *
 * 1. /healthz 가 이 커밋이라고 답하는가 (옛 이미지가 떠 있는 채로 성공하지 않게)
 * 2. 페이지가 서버에서 그려지는가
 * 3. 그 HTML 이 가리키는 /assets 파일이 실제로 있는가 (#127)
 */
const [expectedCommit] = process.argv.slice(2);
const BASE = `http://127.0.0.1:${process.env.PORT || 3000}`;
const TIMEOUT_MS = 60_000;
const RETRY_MS = 2_000;

/** 백엔드가 잠시 내려가도 그려지는 정적인 페이지 */
const PAGE = "/privacy";

const get = async (path) => {
  const response = await fetch(BASE + path, {
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`${path} → ${response.status}`);
  return response;
};

const check = async () => {
  const { commit } = await (await get("/healthz")).json();
  if (commit !== expectedCommit) {
    throw new Error(`커밋이 다릅니다: ${commit} (기대 ${expectedCommit})`);
  }

  const html = await (await get(PAGE)).text();
  const assets = [...new Set(html.match(/\/assets\/[\w.-]+\.(?:css|js)/g))];
  if (!assets.some((path) => path.endsWith(".css"))) {
    throw new Error(`${PAGE} 에 스타일시트가 없습니다`);
  }
  await Promise.all(
    assets.map(async (path) => (await get(path)).body?.cancel()),
  );
  return assets.length;
};

if (!expectedCommit) {
  console.error("사용법: node smoke.mjs <커밋 SHA>");
  process.exit(2);
}

const deadline = Date.now() + TIMEOUT_MS;
for (;;) {
  try {
    const assetCount = await check();
    console.log(`정상: ${expectedCommit}, ${PAGE} 와 자산 ${assetCount}개`);
    process.exit(0);
  } catch (error) {
    if (Date.now() + RETRY_MS > deadline) {
      console.error(`확인 실패: ${error.message}`);
      process.exit(1);
    }
    await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
  }
}

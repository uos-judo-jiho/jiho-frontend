import type { v2AdminModel } from "@packages/api/model";

export type AdPlacement = v2AdminModel.AdminAdProductPlacementsItem;

/**
 * 구좌 이름. 서버의 `AD_PLACEMENTS` 와 같은 값이어야 한다 — 서버가 구좌를 더하면
 * 생성 타입이 바뀌어 여기서 타입 오류가 나므로 빠뜨릴 수 없다.
 * 폼·상품 목록·성과 화면이 모두 이 이름을 쓴다.
 */
export const PLACEMENT_LABELS: Record<AdPlacement, string> = {
  "article-end": "글 상세 하단 (지호지·훈련일지)",
  "waza-end": "유도 기술 페이지 하단 (/waza)",
};

export const PLACEMENT_OPTIONS = (
  Object.entries(PLACEMENT_LABELS) as [AdPlacement, string][]
).map(([value, label]) => ({ value, label }));

/** 서버가 이 화면보다 먼저 새 구좌를 내려보내도 숫자가 사라지지 않게 값을 그대로 보인다 */
export const placementLabel = (placement: string) =>
  PLACEMENT_LABELS[placement as AdPlacement] ?? placement;

import type { v2AdminModel } from "@packages/api/model";

import type { AdPlacement } from "./placements";

type Item = v2AdminModel.AdminAdStats["items"][number];

export type PlacementSummary = {
  placement: AdPlacement;
  impressions: number;
  clicks: number;
  ctr: number | null;
};

/** 상품별 행을 구좌별로 합친다. 노출 많은 순 */
export const summarizePlacements = (
  items: Pick<Item, "placement" | "impressions" | "clicks">[],
): PlacementSummary[] => {
  const rows = new Map<AdPlacement, PlacementSummary>();
  for (const { placement, impressions, clicks } of items) {
    const row = rows.get(placement) ?? {
      placement,
      impressions: 0,
      clicks: 0,
      ctr: null,
    };
    row.impressions += impressions;
    row.clicks += clicks;
    row.ctr =
      row.impressions === 0 ? null : (row.clicks / row.impressions) * 100;
    rows.set(placement, row);
  }
  return [...rows.values()].sort((a, b) => b.impressions - a.impressions);
};

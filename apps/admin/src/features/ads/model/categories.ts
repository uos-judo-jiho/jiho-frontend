import type { v2AdminModel } from "@packages/api/model";

/** 서버의 `AD_CATEGORIES` 와 같은 값. */
export const AD_CATEGORY_LABELS: Record<
  v2AdminModel.AdminAdProduct["category"],
  string
> = {
  uniform: "도복·가방",
  "training-gear": "훈련 용품",
  recovery: "회복 용품",
  nutrition: "보충제·음료",
};

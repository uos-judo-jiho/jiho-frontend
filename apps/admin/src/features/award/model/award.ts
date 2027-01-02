import type { Award } from "../api";

export const AWARD_COUNTS = [
  { key: "gold", label: "금" },
  { key: "silver", label: "은" },
  { key: "bronze", label: "동" },
  { key: "menGroup", label: "남단체" },
  { key: "womenGroup", label: "여단체" },
  { key: "group", label: "단체" },
] as const;

export type AwardValues = Pick<
  Award,
  "title" | (typeof AWARD_COUNTS)[number]["key"]
>;

export const EMPTY_AWARD: AwardValues = {
  title: "",
  gold: 0,
  silver: 0,
  bronze: 0,
  menGroup: 0,
  womenGroup: 0,
  group: 0,
};

/** "금 1 · 은 2". 0인 것은 뺀다 */
export const awardSummary = (award: AwardValues) =>
  AWARD_COUNTS.filter(({ key }) => award[key] > 0)
    .map(({ key, label }) => `${label} ${award[key]}`)
    .join(" · ");

/** 지금 보이는 순서를 서버에 보낼 번호로 바꾼다. 서버는 작은 번호를 먼저 보여 준다 */
export const toOrderItems = (awards: Pick<Award, "id">[]) =>
  awards.map(({ id }, index) => ({ id, seq: index + 1 }));

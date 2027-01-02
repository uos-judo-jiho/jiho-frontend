import { format } from "date-fns";

import type { FormSummary } from "../api";

export type Status = FormSummary["status"];

export const STATUS_LABELS: Record<Status, string> = {
  draft: "준비 중",
  scheduled: "모집 예정",
  open: "모집 중",
  closed: "모집 끝남",
};

/** 기간 입력칸의 값 (`datetime-local`, 분까지) */
export type PeriodInput = { opensAt: string; closesAt: string };

const toInput = (iso: string | null) =>
  iso ? format(new Date(iso), "yyyy-MM-dd'T'HH:mm") : "";

export const toPeriodInput = (form: {
  opensAt: string | null;
  closesAt: string | null;
}): PeriodInput => ({
  opensAt: toInput(form.opensAt),
  closesAt: toInput(form.closesAt),
});

/**
 * 서버로 보낼 모양. 마감은 고른 1분이 끝날 때까지 받는다.
 * 지원자에게 "23:59까지"라고 보이는데 23:59:00 에 닫히면 안 된다.
 */
export const toPeriod = ({ opensAt, closesAt }: PeriodInput) => ({
  opensAt: opensAt ? new Date(opensAt).toISOString() : null,
  closesAt: closesAt ? new Date(`${closesAt}:59`).toISOString() : null,
});

export const findPeriodError = (
  { opensAt, closesAt }: PeriodInput,
  questionCount: number,
): { field: "opensAt" | "closesAt"; message: string } | null => {
  if (!opensAt && !closesAt) return null;
  if (!opensAt) return { field: "opensAt", message: "시작을 정해 주세요." };
  if (!closesAt) return { field: "closesAt", message: "마감을 정해 주세요." };
  if (opensAt >= closesAt) {
    return { field: "closesAt", message: "마감은 시작보다 늦어야 합니다." };
  }
  if (questionCount === 0) {
    return {
      field: "opensAt",
      message: "기간을 정하려면 질문이 하나 이상 있어야 합니다.",
    };
  }
  return null;
};

const show = (iso: string) => format(new Date(iso), "yyyy.MM.dd HH:mm");

export const formatPeriod = ({
  opensAt,
  closesAt,
}: {
  opensAt: string | null;
  closesAt: string | null;
}) =>
  opensAt && closesAt
    ? `${show(opensAt)} ~ ${show(closesAt)}`
    : "기간을 정하지 않음";

/** 다음에 모집할 학기. 1학기 신입은 3월, 2학기 신입은 9월에 뽑는다 */
export const nextSemesterName = (today = new Date()): string => {
  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  if (month <= 3) return `${year}년 1학기`;
  return month <= 9 ? `${year}년 2학기` : `${year + 1}년 1학기`;
};

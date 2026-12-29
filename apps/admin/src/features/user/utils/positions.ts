import type { v2AdminModel } from "@packages/api/model";

type Position = v2AdminModel.Position;

/** 드롭다운 한 줄 — 트리를 펼치면서 깊이를 들고 온다. */
export type PositionOption = {
  id: number;
  name: string;
  role: v2AdminModel.PositionRole;
  depth: number;
};

/**
 * 직책 트리(`GET /v2/admin/positions`)를 드롭다운용 한 줄짜리 목록으로 펼친다.
 * 부모를 먼저, 자식은 그 뒤에 깊이를 하나 더해서 둔다.
 */
export const flattenPositions = (
  positions: readonly Position[],
  depth = 0,
): PositionOption[] =>
  positions.flatMap((position) => [
    { id: position.id, name: position.name, role: position.role, depth },
    ...flattenPositions(position.children ?? [], depth + 1),
  ]);

/** 화면에 쓰는 직책 이력 한 줄. */
export type PositionHistoryRow = {
  positionId: number;
  positionName: string;
  /** YYYY-MM */
  startDate: string;
  /** YYYY-MM. null 이면 현직. */
  endDate: string | null;
};

const YEAR_MONTH = /^\d{4}-\d{2}$/;

export const isYearMonth = (value: string): boolean => YEAR_MONTH.test(value);

/**
 * 직책 이력을 검사한다. 문제가 있으면 사람이 읽을 메시지를, 없으면 null 을 준다.
 *
 * 서버는 (회원, 직책, 시작 년월) 로 같은 줄인지 가려내므로, 같은 조합이 두 번
 * 있으면 뒤의 줄이 앞의 줄을 덮어써 버린다. 그래서 여기서 먼저 막는다.
 */
export const validatePositionRows = (
  rows: readonly PositionHistoryRow[],
): string | null => {
  const seen = new Set<string>();

  for (const row of rows) {
    if (!row.positionId) {
      return "직책을 선택해주세요.";
    }

    if (!isYearMonth(row.startDate)) {
      return "시작 년월을 입력해주세요.";
    }

    if (row.endDate !== null && !isYearMonth(row.endDate)) {
      return "종료 년월을 올바르게 입력해주세요.";
    }

    if (row.endDate !== null && row.endDate < row.startDate) {
      return "종료 년월은 시작 년월보다 빠를 수 없습니다.";
    }

    const key = `${row.positionId}:${row.startDate}`;

    if (seen.has(key)) {
      return "같은 직책을 같은 시작 년월로 두 번 넣을 수 없습니다.";
    }

    seen.add(key);
  }

  return null;
};

/**
 * 요청 본문에 담을 직책 목록.
 *
 * 서버는 받은 줄을 (직책, 시작 년월) 기준으로 추가하거나 종료 년월만 고친다
 * (api `adminUsersRepository.updateUserPositions`) — 빠진 줄을 지우지는 않으므로
 * 이 화면에서도 줄을 없앨 수는 없다. 그래서 목록을 통째로 보낸다.
 */
export const toPositionsPayload = (
  rows: readonly PositionHistoryRow[],
): v2AdminModel.UpdateAdminUserBodyPositionsItem[] =>
  rows.map((row) => ({
    positionId: row.positionId,
    startDate: row.startDate,
    endDate: row.endDate,
  }));

/** 바뀐 줄이 하나라도 있는지 — 없으면 요청을 보내지 않는다. */
export const hasPositionChanges = (
  initial: readonly PositionHistoryRow[],
  next: readonly PositionHistoryRow[],
): boolean => {
  if (initial.length !== next.length) {
    return true;
  }

  return next.some((row, index) => {
    const before = initial[index];

    return (
      before?.positionId !== row.positionId ||
      before.startDate !== row.startDate ||
      before.endDate !== row.endDate
    );
  });
};

/** `2026-03` → `2026년 3월`. 빈 값은 "현직" 으로 읽는다. */
export const formatYearMonth = (value: string | null): string => {
  if (value === null || !isYearMonth(value)) {
    return "현직";
  }

  const [year, month] = value.split("-");

  return `${year}년 ${Number(month)}월`;
};

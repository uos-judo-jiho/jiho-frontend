import {
  formatTransactionAt,
  formatWon,
  RECORD_METHOD_LABELS,
  RECORD_TYPE_LABELS,
} from "@/features/accounting";
import { AD_CATEGORY_LABELS, placementLabel } from "@/features/ads";
import { getUserRole } from "@/features/user/utils/get-user-role";
import { format } from "date-fns";

import type { AuditAction, AuditLog, AuditTargetType } from "../api";

export const TARGET_LABELS: Record<AuditTargetType, string> = {
  ACCOUNTING: "회계",
  USER: "회원",
  AD_PRODUCT: "광고 상품",
  HIGHLIGHT: "하이라이트",
  VIDEO: "영상",
  ROSTER: "부원 명부",
};

export const ACTION_LABELS: Record<AuditAction, string> = {
  ACCOUNTING_CREATE: "회계 기록 작성",
  ACCOUNTING_UPDATE: "회계 기록 수정",
  ACCOUNTING_DELETE: "회계 기록 삭제",
  ACCOUNTING_IMPORT: "거래내역 가져오기",
  SIGNUP_APPROVE: "가입 승인",
  SIGNUP_REJECT: "가입 거절",
  ROLE_REQUEST_APPROVE: "승격 요청 승인",
  ROLE_REQUEST_REJECT: "승격 요청 거절",
  USER_ROLE_CHANGE: "권한 변경",
  USER_UPDATE: "회원 정보 수정",
  USER_PASSWORD_RESET: "비밀번호 초기화",
  USER_DELETE: "회원 삭제",
  AD_PRODUCT_CREATE: "광고 상품 등록",
  AD_PRODUCT_UPDATE: "광고 상품 수정",
  AD_PRODUCT_DELETE: "광고 상품 삭제",
  HIGHLIGHT_DELETE: "하이라이트 삭제",
  VIDEO_DELETE: "영상 삭제",
  ROSTER_UPDATE: "명부 수정",
  ROSTER_LINK: "명부와 회원 연결",
  ROSTER_UNLINK: "명부와 회원 연결 풀기",
  ROSTER_MERGE: "명부 합치기",
};

/** 입력 화면의 칸 이름과 맞춘다 */
const FIELD_LABELS: Record<string, string> = {
  type: "구분",
  amount: "금액",
  transactionAt: "거래일시",
  category: "분류",
  counterparty: "내용",
  method: "거래구분",
  description: "메모",
  imageUrl: "이미지",
  from: "시작일",
  to: "종료일",
  newCount: "새 기록",
  linkedIds: "기존 기록과 연결",
  carriedOver: "이월",
  status: "상태",
  role: "권한",
  requestedRole: "요청한 권한",
  name: "이름",
  generation: "기수",
  entryYear: "입학연도",
  userId: "회원 번호",
  graduationYear: "졸업년도",
  positions: "직책",
  privateFields: "바뀐 개인정보",
  linkUrl: "링크",
  placements: "노출 위치",
  priority: "노출 순서",
  isActive: "상태",
  startsAt: "게재 시작",
  endsAt: "게재 종료",
  jobId: "영상 번호",
  startSec: "시작",
  endSec: "끝",
  filename: "파일",
  highlightCount: "하이라이트",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "대기",
  approved: "승인",
  rejected: "거절",
};

const labelIn = (labels: Record<string, string>) => (value: unknown) =>
  labels[String(value)] ?? String(value);
const dateTime = (value: unknown) =>
  format(new Date(String(value)), "yyyy.MM.dd HH:mm");
const role = (value: unknown) =>
  getUserRole(value as Parameters<typeof getUserRole>[0]);
const won = (value: unknown) => formatWon(Number(value));

const FORMATTERS: Record<string, (value: unknown) => string> = {
  type: labelIn(RECORD_TYPE_LABELS),
  amount: won,
  carriedOver: won,
  transactionAt: (value) => formatTransactionAt(String(value)),
  method: labelIn(RECORD_METHOD_LABELS),
  category: labelIn(AD_CATEGORY_LABELS),
  // 바뀐 이미지는 지워져 열 수 없으니 주소 대신 있고 없음만 보인다
  imageUrl: () => "있음",
  newCount: (value) => `${value}건`,
  linkedIds: (value) => `${(value as unknown[]).length}건`,
  highlightCount: (value) => `${value}개`,
  status: labelIn(STATUS_LABELS),
  role,
  requestedRole: role,
  generation: (value) => `${value}기`,
  startSec: (value) => `${value}초`,
  endSec: (value) => `${value}초`,
  isActive: (value) => (value ? "노출 중" : "중단"),
  startsAt: dateTime,
  endsAt: dateTime,
  placements: (value) => (value as string[]).map(placementLabel).join(", "),
};

const EMPTY = "없음";

/** 서버가 이 화면보다 먼저 새 항목이나 값을 내려보내도 화면이 깨지지 않게 값을 그대로 보인다 */
const display = (key: string, value: unknown): string => {
  if (value === undefined || value === null || value === "") return EMPTY;
  if (Array.isArray(value) && value.length === 0) return EMPTY;
  try {
    const formatter = FORMATTERS[key];
    if (formatter) return formatter(value);
  } catch {
    // 아래에서 그대로 보인다
  }
  if (Array.isArray(value)) return value.join(", ");
  return typeof value === "object" ? JSON.stringify(value) : String(value);
};

export type Change = {
  key: string;
  label: string;
  /** 수정이 아니면 없다 */
  before?: string;
  value: string;
};

/** 수정은 이전 값과 새 값을, 만들기·지우기는 그때의 값만 보인다 (빈 항목은 뺀다) */
export const describeChanges = ({
  before,
  after,
}: Pick<AuditLog, "before" | "after">): Change[] => {
  const label = (key: string) => FIELD_LABELS[key] ?? key;

  if (before && after) {
    return [...new Set([...Object.keys(before), ...Object.keys(after)])].map(
      (key) => {
        const change = {
          key,
          label: label(key),
          value: display(key, after[key]),
        };
        if (key === "privateFields") return change;
        const previous = display(key, before[key]);
        // 이미지끼리 바꾼 것처럼 표시가 같으면 바뀌었다고만 적는다
        return previous === change.value
          ? { ...change, value: "바뀜" }
          : { ...change, before: previous };
      },
    );
  }

  return Object.entries(after ?? before ?? {})
    .map(([key, value]) => ({
      key,
      label: label(key),
      value: display(key, value),
    }))
    .filter(({ value }) => value !== EMPTY);
};

/** `ACCOUNTING_DELETE` 처럼 되돌리기 어려운 작업은 눈에 띄게 한다 */
export const isDestructive = (action: AuditAction) =>
  action.endsWith("_DELETE");

export const actorName = ({ actor }: Pick<AuditLog, "actor">) =>
  actor?.name ?? (actor ? `회원 #${actor.id}` : "알 수 없음");

import { isAxiosError } from "axios";

type ErrorBody = {
  code?: string;
  message?: string;
  fields?: Record<string, string>;
};

/**
 * 서버 문구가 영어인 오류의 한국어 문구. 서버가 한국어로 답하면 그 문구가 더
 * 구체적이므로 그것을 쓴다. 모르는 코드는 무시한다.
 */
const MESSAGE_BY_CODE: Record<string, string> = {
  UNAUTHORIZED: "로그인이 만료되었습니다. 다시 로그인해 주세요.",
  FORBIDDEN: "이 작업을 할 권한이 없습니다.",
  USER_NOT_FOUND: "회원을 찾을 수 없습니다. 이미 삭제되었을 수 있습니다.",
  ROLE_CHANGE_NOT_ALLOWED: "이 등급으로 바꿀 권한이 없습니다.",
  USER_NOT_MANAGEABLE: "나와 등급이 같거나 높은 회원은 바꿀 수 없습니다.",
  LAST_ROOT_ACCOUNT: "하나 남은 root 계정은 바꾸거나 삭제할 수 없습니다.",
  AWARD_NOT_FOUND: "이미 삭제되었거나 없는 수상 이력입니다.",
  FILE_REQUIRED: "파일을 선택해 주세요.",
  VIDEO_JOB_NOT_FOUND: "이미 삭제되었거나 없는 영상입니다.",
  HIGHLIGHT_NOT_FOUND: "이미 삭제되었거나 없는 하이라이트입니다.",
  HIGHLIGHT_ALREADY_LABELED: "이미 라벨을 단 하이라이트입니다.",
};

const isKorean = (text: string | undefined): text is string =>
  !!text && /[가-힣]/.test(text);

/**
 * 요청이 실패한 이유를 사용자가 읽을 문구로 바꾼다. 알 수 없으면 fallback.
 *
 * 순서: 연결 실패 → 칸별 이유 → 서버의 한국어 문구 → 코드별 문구.
 * 영어 문구는 개발자용이므로 보여 주지 않는다.
 */
export const extractMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError(error) && !error.response) {
    return error.code === "ERR_CANCELED"
      ? fallback
      : `${fallback} 서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.`;
  }

  const data = (error as { response?: { data?: ErrorBody } } | null)?.response
    ?.data;

  const reasons = Object.values(data?.fields ?? {}).filter(isKorean);
  if (reasons.length > 0) return [...new Set(reasons)].join("\n");

  if (isKorean(data?.message)) return data.message;
  return (data?.code && MESSAGE_BY_CODE[data.code]) || fallback;
};

/** 개발용 가짜 서버가 흉내 내는 상황. 고른 값은 `mock` 쿠키에 담는다 */
export const SCENARIOS = {
  open: "지원 기간",
  closed: "기간 아님",
  scheduled: "기간 아님, 다음 모집 있음",
  error: "불러오기 실패",
  slow: "느린 연결 (3초)",
  "submit-invalid": "제출: 서버가 첫 답을 거절",
  "submit-changed": "제출: 질문이 바뀜",
  "submit-closed": "제출: 모집이 끝남",
  "submit-failed": "제출: 서버 오류",
} as const;

export type Scenario = keyof typeof SCENARIOS;

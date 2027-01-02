type ScenarioInfo = {
  label: string;
  description: string;
};

/** 페이지를 열 때의 상황 */
const LOAD = {
  open: { label: "지원 기간", description: "지원서를 쓰고 제출합니다" },
  closed: { label: "기간 아님", description: "다음 모집이 정해지지 않음" },
  scheduled: { label: "모집 예정", description: "다음 모집 날짜를 보여 줌" },
  slow: { label: "느린 연결", description: "모든 응답이 3초 걸림" },
  error: { label: "불러오기 실패", description: "500" },
} satisfies Record<string, ScenarioInfo>;

/** 제출했을 때의 상황. 그 전까지는 지원 기간과 같다 */
const SUBMIT = {
  "submit-invalid": { label: "답을 거절", description: "400, 첫 질문" },
  "submit-changed": { label: "질문이 바뀜", description: "409" },
  "submit-closed": { label: "모집이 끝남", description: "403" },
  "submit-failed": { label: "서버 오류", description: "500" },
} satisfies Record<string, ScenarioInfo>;

export type Scenario = keyof typeof LOAD | keyof typeof SUBMIT;

export const DEFAULT_SCENARIO: Scenario = "open";

export const SCENARIO_GROUPS = [
  { title: "열 때", scenarios: LOAD },
  { title: "제출할 때", scenarios: SUBMIT },
];

const ALL: Record<string, ScenarioInfo> = { ...LOAD, ...SUBMIT };

export const labelOf = (scenario: Scenario) => ALL[scenario].label;

/** 고른 상황은 `mock` 쿠키에 담아 가짜 서버에 알린다 */
export const readScenario = (cookie = ""): Scenario => {
  const value = /(?:^|;\s*)mock=([\w-]+)/.exec(cookie)?.[1];
  return value && value in ALL ? (value as Scenario) : DEFAULT_SCENARIO;
};

/** 지원서가 똑같이 열리는 상황끼리는 새로고침하지 않고 바꿀 수 있다 */
export const opensSameForm = (a: Scenario, b: Scenario) =>
  [a, b].every((scenario) => scenario === "open" || scenario in SUBMIT);

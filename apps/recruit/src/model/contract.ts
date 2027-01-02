import type { InputSpec } from "@packages/jds/ui";

/**
 * 지원자용 API 의 계약.
 *
 * TODO: API 가 배포되면 `@packages/api` 가 만든 타입으로 바꾼다.
 */
export type Question = {
  id: string;
  label: string;
  required: boolean;
  /** 입력 방법. 화면은 질문의 종류를 몰라도 이대로 그린다 */
  input: InputSpec;
};

export type QuestionGroup = {
  id: string;
  title: string;
  questions: Question[];
};

export type OpenForm = {
  status: "open";
  formId: number;
  /** 예: 2027년 1학기 */
  name: string;
  closesAt: string;
  /** 모집이 끝나고 지원서를 보관하는 개월 수 */
  retentionMonths: number;
  version: number;
  groups: QuestionGroup[];
};

export type ClosedForm = {
  status: "closed";
  /** 다음 모집이 정해져 있으면 */
  next: { name: string; opensAt: string } | null;
};

export type RecruitmentForm = OpenForm | ClosedForm;

export type Application = {
  /** 화면이 만든다. 같은 지원서를 두 번 보내도 하나만 남는다 */
  applicationId: string;
  formId: number;
  formVersion: number;
  consent: true;
  answers: Record<string, string>;
};

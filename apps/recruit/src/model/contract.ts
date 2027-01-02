import type { v2ApiModel } from "@packages/api/model";

/**
 * 지원자용 API 의 계약. 서버 명세에서 만든 타입에 짧은 이름만 붙인다.
 *
 * 타입만 가져온다. 요청 함수까지 가져오면 axios 와 TanStack Query 가 따라온다.
 */
export type Question = v2ApiModel.ApplyQuestion;
export type QuestionGroup = v2ApiModel.ApplyQuestionGroup;
export type OpenForm = v2ApiModel.OpenRecruitment;
export type ClosedForm = v2ApiModel.ClosedRecruitment;
export type RecruitmentForm = OpenForm | ClosedForm;
export type Application = v2ApiModel.SubmitApplicationBody;

export type JoinPreview = v2ApiModel.JoinPreview;
export type JoinRequest = v2ApiModel.JoinWithLinkBody;

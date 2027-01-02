import type { v2AdminModel } from "@packages/api/model";

export type Question = v2AdminModel.RecruitmentQuestion;
export type QuestionGroup = v2AdminModel.RecruitmentQuestionGroup;
/** 고를 수 있는 답변 형식. 이름과 입력 방법까지 서버가 정한다 */
export type FieldTypeOption = v2AdminModel.FieldTypeOption;

/** 서버가 받는 길이와 개수 (api 의 `recruitmentFormDto`) */
export const MAX_GROUPS = 20;
export const MAX_QUESTIONS = 30;
export const MAX_TITLE_LENGTH = 100;
export const MAX_LABEL_LENGTH = 300;

export const newQuestion = (): Question => ({
  id: crypto.randomUUID(),
  label: "",
  type: "text",
  required: true,
});

/** 그룹을 만들면 바로 질문을 쓸 수 있게 빈 질문 하나를 넣어 둔다 */
export const newGroup = (): QuestionGroup => ({
  id: crypto.randomUUID(),
  title: "",
  questions: [newQuestion()],
});

/** 한 칸 위(-1)나 아래(1)로 옮긴다. 더 갈 곳이 없으면 그대로 둔다 */
export const move = <T extends { id: string }>(
  items: T[],
  id: string,
  offset: -1 | 1,
): T[] => {
  const from = items.findIndex((item) => item.id === id);
  const to = from + offset;
  if (from < 0 || to < 0 || to >= items.length) return items;

  const moved = [...items];
  [moved[from], moved[to]] = [moved[to], moved[from]];
  return moved;
};

/** 저장할 모양. 앞뒤 공백은 서버도 지우므로 바뀐 것으로 치지 않는다 */
export const normalize = (groups: QuestionGroup[]): QuestionGroup[] =>
  groups.map(({ id, title, questions }) => ({
    id,
    title: title.trim(),
    questions: questions.map(({ id, label, type, required }) => ({
      id,
      label: label.trim(),
      type,
      required,
    })),
  }));

export const isSameForm = (a: QuestionGroup[], b: QuestionGroup[]) =>
  JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));

/** 비어 있는 그룹 이름과 질문의 id. 화면에 보이는 순서다 */
export const findBlankIds = (groups: QuestionGroup[]): string[] =>
  normalize(groups).flatMap((group) => [
    ...(group.title ? [] : [group.id]),
    ...group.questions.filter(({ label }) => !label).map(({ id }) => id),
  ]);

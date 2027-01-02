import { toNestErrors } from "@hookform/resolvers";
import { validateSpec } from "@packages/jds/ui";
import type { FieldError, Resolver } from "react-hook-form";

import type { Question, QuestionGroup } from "./contract";

export type FormValues = { answers: Record<string, string> };
export type AnswerPath = `answers.${string}`;

export const pathOf = (questionId: string): AnswerPath =>
  `answers.${questionId}`;

/** 질문 id → 답이 규칙에 맞지 않는 이유 */
export const findErrors = (
  questions: Question[],
  answers: Record<string, string>,
): Record<string, string> => {
  const errors: Record<string, string> = {};
  for (const { id, input, required } of questions) {
    const message = validateSpec(input, answers[id] ?? "", { required });
    if (message) errors[id] = message;
  }
  return errors;
};

/**
 * 폼 전체를 한 번에 검사한다.
 *
 * 칸마다 `rules` 를 붙이면 안 된다. React Hook Form 은 화면에서 사라진 칸을
 * 검사하지 않아, 지나간 단계의 틀린 답이 그대로 제출된다.
 */
export const makeResolver =
  (questions: Question[]): Resolver<FormValues> =>
  async (values, _context, options) => {
    const flat: Record<string, FieldError> = {};
    for (const [id, message] of Object.entries(
      findErrors(questions, values.answers),
    )) {
      flat[pathOf(id)] = { type: "spec", message };
    }
    return Object.keys(flat).length
      ? { values: {}, errors: toNestErrors(flat, options) }
      : { values, errors: {} };
  };

/** 새 질문에 맞춘 처음 값. 전에 쓴 답은 질문 id 가 같으면 남긴다 */
export const initialAnswers = (
  questions: Question[],
  previous: Record<string, string> = {},
): Record<string, string> =>
  Object.fromEntries(questions.map(({ id }) => [id, previous[id] ?? ""]));

/** 이 질문들이 있는 단계 중 가장 앞 */
export const firstGroupWith = (
  groups: QuestionGroup[],
  questionIds: string[],
): QuestionGroup | undefined =>
  groups.find((group) =>
    group.questions.some(({ id }) => questionIds.includes(id)),
  );

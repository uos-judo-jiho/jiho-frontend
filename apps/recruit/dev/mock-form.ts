import type { OpenForm, Question } from "../src/model/contract";

const text: Question["input"] = {
  multiline: false,
  inputMode: "text",
  digitsOnly: false,
  mask: null,
  maxLength: 200,
  pattern: null,
  patternMessage: null,
  placeholder: "답변을 입력해 주세요",
  hint: null,
  autoComplete: null,
};
const longText = { ...text, multiline: true, maxLength: 2000 };
const phone: Question["input"] = {
  ...text,
  inputMode: "tel",
  digitsOnly: true,
  mask: "###-####-####",
  maxLength: 11,
  pattern: "^010\\d{8}$",
  patternMessage: "010으로 시작하는 11자리 번호를 입력해 주세요.",
  placeholder: "010-0000-0000",
  autoComplete: "tel-national",
};
const studentId: Question["input"] = {
  ...text,
  inputMode: "numeric",
  digitsOnly: true,
  maxLength: 10,
  pattern: "^(\\d{2}|\\d{10})$",
  patternMessage: "학번 10자리나 입학 연도 2자리를 입력해 주세요.",
  placeholder: "2027000000",
  hint: "아직 학번이 없으면 입학 연도 두 자리만 써 주세요. 예: 27",
};

const uuid = (n: number) =>
  `1e5b0000-0000-4000-8000-${`${n}`.padStart(12, "0")}`;

export const MOCK_FORM: OpenForm = {
  status: "open",
  formId: 3,
  name: "2027년 1학기",
  closesAt: "2027-03-14T23:59:59+09:00",
  version: 7,
  retentionMonths: 3,
  groups: [
    {
      id: uuid(1),
      title: "기본 정보",
      questions: [
        { id: uuid(11), label: "이름", required: true, input: text },
        { id: uuid(12), label: "학번", required: true, input: studentId },
        { id: uuid(13), label: "연락처", required: true, input: phone },
      ],
    },
    {
      id: uuid(2),
      title: "유도 경험",
      questions: [
        {
          id: uuid(21),
          label: "유도나 다른 운동을 해 본 적이 있나요?",
          required: false,
          input: longText,
        },
      ],
    },
    {
      id: uuid(3),
      title: "하고 싶은 말",
      questions: [
        {
          id: uuid(31),
          label: "지호에 지원한 이유를 알려 주세요",
          required: true,
          input: longText,
        },
        {
          id: uuid(32),
          label: "궁금한 점",
          required: false,
          input: text,
        },
      ],
    },
  ],
};

/** 운영진이 쓰는 동안 질문 하나를 더한 폼 */
export const CHANGED_FORM: OpenForm = {
  ...MOCK_FORM,
  version: MOCK_FORM.version + 1,
  groups: MOCK_FORM.groups.map((group, index) =>
    index === 1
      ? {
          ...group,
          questions: [
            ...group.questions,
            {
              id: uuid(22),
              label: "도복이 있나요? (새로 생긴 질문)",
              required: true,
              input: text,
            },
          ],
        }
      : group,
  ),
};

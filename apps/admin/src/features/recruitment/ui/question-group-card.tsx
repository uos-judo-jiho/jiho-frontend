import { SpecInput } from "@packages/jds/ui";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  type FieldTypeOption,
  MAX_LABEL_LENGTH,
  MAX_QUESTIONS,
  MAX_TITLE_LENGTH,
  move,
  newQuestion,
  type Question,
  type QuestionGroup,
} from "../model/form";

type QuestionGroupCardProps = {
  group: QuestionGroup;
  fieldTypes: FieldTypeOption[];
  index: number;
  isLast: boolean;
  /** 비어 있어 저장하지 못한 칸 */
  invalidIds: string[];
  /** 방금 추가해 커서를 둘 칸 */
  focusId: string | null;
  onChange: (group: QuestionGroup) => void;
  onAdded: (id: string) => void;
  onMove: (offset: -1 | 1) => void;
  onRemove: () => void;
};

export const QuestionGroupCard = ({
  group,
  fieldTypes,
  index,
  isLast,
  invalidIds,
  focusId,
  onChange,
  onAdded,
  onMove,
  onRemove,
}: QuestionGroupCardProps) => {
  const name = `그룹 ${index + 1}`;
  const { questions } = group;
  const isFull = questions.length >= MAX_QUESTIONS;

  const setQuestions = (next: Question[]) =>
    onChange({ ...group, questions: next });

  const updateQuestion = (id: string, changes: Partial<Question>) =>
    setQuestions(
      questions.map((question) =>
        question.id === id ? { ...question, ...changes } : question,
      ),
    );

  const addQuestionAt = (position: number) => {
    if (isFull) return;
    const question = newQuestion();
    setQuestions([
      ...questions.slice(0, position),
      question,
      ...questions.slice(position),
    ]);
    onAdded(question.id);
  };

  return (
    <section
      aria-label={name}
      className="flex flex-col gap-4 rounded-lg border border-neutral-200 bg-white p-4"
    >
      <div className="flex flex-col gap-1.5" data-field={group.id}>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-neutral-500">{name}</span>
          <ItemActions
            name={name}
            isFirst={index === 0}
            isLast={isLast}
            onMove={onMove}
            onRemove={onRemove}
          />
        </div>
        <Input
          autoFocus={focusId === group.id}
          aria-label={`${name} 이름`}
          aria-invalid={invalidIds.includes(group.id)}
          value={group.title}
          maxLength={MAX_TITLE_LENGTH}
          placeholder="그룹 이름 (예: 기본 정보)"
          className="scroll-mb-28 font-semibold"
          onChange={(event) =>
            onChange({ ...group, title: event.target.value })
          }
        />
        {invalidIds.includes(group.id) && (
          <p className="text-xs text-red-600">그룹 이름을 입력해 주세요.</p>
        )}
      </div>

      {questions.length > 0 && (
        <ol className="flex flex-col gap-3">
          {questions.map((question, position) => {
            const label = `${name} 질문 ${position + 1}`;
            const isInvalid = invalidIds.includes(question.id);
            const spec = fieldTypes.find(
              ({ type }) => type === question.type,
            )?.input;

            return (
              <li
                key={question.id}
                data-field={question.id}
                className="flex flex-col gap-2 rounded-md bg-neutral-50 p-3"
              >
                <Input
                  autoFocus={focusId === question.id}
                  aria-label={label}
                  aria-invalid={isInvalid}
                  value={question.label}
                  maxLength={MAX_LABEL_LENGTH}
                  placeholder="질문 (예: 유도를 해 본 적이 있나요?)"
                  className="scroll-mb-28 bg-white"
                  onChange={(event) =>
                    updateQuestion(question.id, { label: event.target.value })
                  }
                  onKeyDown={(event) => {
                    // 한글을 조합하는 중의 Enter 는 글자를 확정하는 것이다
                    if (event.key !== "Enter" || event.nativeEvent.isComposing)
                      return;
                    event.preventDefault();
                    addQuestionAt(position + 1);
                  }}
                />
                {isInvalid && (
                  <p className="text-xs text-red-600">질문을 입력해 주세요.</p>
                )}
                {/* 지원자에게 보일 입력칸 그대로. 고른 형식에 따라 바뀐다 */}
                {spec && (
                  <SpecInput
                    disabled
                    aria-label={`${label} 답변 미리보기`}
                    spec={spec}
                    value=""
                    onChange={() => {}}
                  />
                )}
                <div className="flex items-center gap-3">
                  <select
                    aria-label={`${label} 답변 형식`}
                    className="h-9 rounded-md border border-input bg-white px-2 text-sm"
                    value={question.type}
                    onChange={(event) =>
                      updateQuestion(question.id, {
                        type: event.target.value as Question["type"],
                      })
                    }
                  >
                    {fieldTypes.map((option) => (
                      <option key={option.type} value={option.type}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <label className="mr-auto flex cursor-pointer items-center gap-2 py-2 text-sm">
                    <input
                      type="checkbox"
                      className="size-4"
                      checked={question.required}
                      onChange={(event) =>
                        updateQuestion(question.id, {
                          required: event.target.checked,
                        })
                      }
                    />
                    필수
                  </label>
                  <ItemActions
                    name={label}
                    isFirst={position === 0}
                    isLast={position === questions.length - 1}
                    onMove={(offset) =>
                      setQuestions(move(questions, question.id, offset))
                    }
                    onRemove={() =>
                      setQuestions(
                        questions.filter(({ id }) => id !== question.id),
                      )
                    }
                  />
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <Button
        type="button"
        variant="ghost"
        className="self-start"
        disabled={isFull}
        onClick={() => addQuestionAt(questions.length)}
      >
        <Plus /> {isFull ? `질문은 ${MAX_QUESTIONS}개까지` : "질문 추가"}
      </Button>
    </section>
  );
};

const ItemActions = ({
  name,
  isFirst,
  isLast,
  onMove,
  onRemove,
}: {
  name: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (offset: -1 | 1) => void;
  onRemove: () => void;
}) => (
  <div className="-mr-2 flex text-neutral-500">
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`${name} 위로`}
      disabled={isFirst}
      onClick={() => onMove(-1)}
    >
      <ArrowUp />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`${name} 아래로`}
      disabled={isLast}
      onClick={() => onMove(1)}
    >
      <ArrowDown />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`${name} 삭제`}
      onClick={onRemove}
    >
      <X />
    </Button>
  </div>
);

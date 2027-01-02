import { type FormEvent, useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";

import { type FormValues, pathOf } from "@/model/answers";
import type { QuestionGroup } from "@/model/contract";
import { Button } from "@/ui/button";
import { Actions, Content } from "@/ui/layout";
import { QuestionField } from "@/ui/question-field";
import { Title } from "@/ui/title";

import { StepHeader } from "./step-header";

export const QuestionStep = ({
  group,
  index,
  total,
  isEditing,
  onBack,
  onNext,
}: {
  group: QuestionGroup;
  index: number;
  total: number;
  /** 확인 화면에서 고치러 왔는지 */
  isEditing: boolean;
  onBack: () => void;
  onNext: () => void;
}) => {
  const { getFieldState, setFocus, trigger } = useFormContext<FormValues>();
  const paths = group.questions.map(({ id }) => pathOf(id));

  // 서버가 돌려보낸 답이 있으면 제목 대신 그 칸에서 시작한다
  const [wrongPath] = useState(() =>
    paths.find((path) => getFieldState(path).error),
  );
  useEffect(() => {
    if (wrongPath) setFocus(wrongPath);
  }, [setFocus, wrongPath]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await trigger(paths, { shouldFocus: true })) onNext();
  };

  return (
    <form noValidate onSubmit={submit} className="contents">
      {/* 확인 화면까지가 전체 단계다 */}
      <StepHeader current={index + 1} total={total + 1} onBack={onBack} />
      <main className="contents">
        <Content isFilled={group.questions.some((q) => q.input.multiline)}>
          <Title autoFocus={!wrongPath}>{group.title}</Title>
          <div className="flex flex-1 flex-col gap-8">
            {group.questions.map((question) => (
              <QuestionField key={question.id} question={question} />
            ))}
          </div>
        </Content>
        <Actions>
          <Button type="submit">{isEditing ? "고치기 완료" : "다음"}</Button>
        </Actions>
      </main>
    </form>
  );
};

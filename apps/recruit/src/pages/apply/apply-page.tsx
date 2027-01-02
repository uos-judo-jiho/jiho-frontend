import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import {
  findErrors,
  firstGroupWith,
  type FormValues,
  initialAnswers,
  makeResolver,
  pathOf,
} from "@/model/answers";
import { submitApplication } from "@/model/api";
import type { OpenForm } from "@/model/contract";
import { useApplyFunnel } from "@/model/use-apply-funnel";
import { Layout } from "@/ui/layout";
import { Notice } from "@/ui/notice";

import { DoneStep } from "./done-step";
import { IntroStep } from "./intro-step";
import { ProgressAside } from "./progress-aside";
import { QuestionStep } from "./question-step";
import { ReviewStep } from "./review-step";

type ApplyPageProps = {
  form: OpenForm;
  /** 질문이 바뀌어 다시 시작할 때, 전에 쓴 답 */
  previousAnswers?: Record<string, string>;
  /** 쓰는 동안 질문이 바뀌었다 */
  onChanged: (answers: Record<string, string>) => void;
  /** 쓰는 동안 모집이 끝났다 */
  onClosed: () => void;
};

export const ApplyPage = ({
  form,
  previousAnswers,
  onChanged,
  onClosed,
}: ApplyPageProps) => {
  const groups = useMemo(
    () => form.groups.filter((group) => group.questions.length > 0),
    [form],
  );
  const questions = groups.flatMap((group) => group.questions);

  const [applicationId] = useState(() => crypto.randomUUID());
  const [hasFailed, setHasFailed] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const methods = useForm<FormValues>({
    defaultValues: { answers: initialAnswers(questions, previousAnswers) },
    resolver: makeResolver(questions),
    // 단계를 옮긴 뒤에 그 화면이 직접 초점을 준다
    shouldFocusError: false,
  });
  const { isDirty } = methods.formState;

  const { step, context, history } = useApplyFunnel({
    // 질문이 바뀌면 예전 폼의 단계를 이어받지 않게 나눈다
    id: `apply-${form.version}`,
    groups,
    isComplete: (before) =>
      Object.keys(
        findErrors(
          before.flatMap((group) => group.questions),
          methods.getValues("answers"),
        ),
      ).length === 0,
  });

  // 답은 메모리에만 있다. 나가면 사라지므로 한 번 묻는다
  useEffect(() => {
    if (!isDirty) return;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [isDirty]);

  const submit = async ({ answers }: FormValues) => {
    setHasFailed(false);
    const result = await submitApplication({
      applicationId,
      formId: form.formId,
      formVersion: form.version,
      consent: true,
      answers,
    });

    if (result.ok) {
      // 이때부터 어느 단계로 가든 완료 화면만 보인다. 뒤로 가서 다시 내지 못한다
      setIsSubmitted(true);
      methods.reset({ answers: initialAnswers(questions) });
      return;
    }
    if (result.reason === "changed") return onChanged(answers);
    if (result.reason === "closed") return onClosed();

    const wrong = result.reason === "invalid" ? result.fields : {};
    const group = firstGroupWith(groups, Object.keys(wrong));
    if (!group) return setHasFailed(true);
    for (const [id, message] of Object.entries(wrong)) {
      methods.setError(pathOf(id), { type: "server", message });
    }
    await history.push(group.id, { fromReview: true });
  };

  const index = groups.findIndex((group) => group.id === step);

  return (
    <FormProvider {...methods}>
      <Layout
        aside={
          <ProgressAside
            form={form}
            groups={groups}
            step={isSubmitted ? "done" : step}
          />
        }
      >
        {previousAnswers && step === "intro" && !isSubmitted && (
          <div className="px-gutter pt-6">
            <Notice>
              쓰는 동안 운영진이 질문을 바꿨습니다. 쓴 답은 남겨 두었으니 다시
              확인해 주세요.
            </Notice>
          </div>
        )}

        {isSubmitted ? (
          <DoneStep name={form.name} />
        ) : index >= 0 ? (
          <QuestionStep
            key={step}
            group={groups[index]}
            index={index}
            total={groups.length}
            isEditing={Boolean(context.fromReview)}
            onBack={() => history.back()}
            onNext={() =>
              history.push(
                context.fromReview
                  ? "review"
                  : (groups[index + 1]?.id ?? "review"),
                { fromReview: false },
              )
            }
          />
        ) : step === "review" ? (
          <ReviewStep
            groups={groups}
            retentionMonths={form.retentionMonths}
            hasFailed={hasFailed}
            onBack={() => history.back()}
            onEdit={(group) => history.push(group.id, { fromReview: true })}
            onSubmit={methods.handleSubmit(submit)}
          />
        ) : (
          <IntroStep
            form={form}
            groups={groups}
            onStart={() => history.push(groups[0].id, { fromReview: false })}
          />
        )}
      </Layout>
    </FormProvider>
  );
};

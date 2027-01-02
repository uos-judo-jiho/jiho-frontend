import { useCallback, useEffect, useState } from "react";

import { fetchForm } from "@/model/api";
import type { RecruitmentForm } from "@/model/contract";
import { ApplyPage } from "@/pages/apply/apply-page";
import { ClosedPage } from "@/pages/closed-page";
import { FailedPage, LoadingPage } from "@/pages/status-page";

type State =
  | { name: "loading" }
  | { name: "failed" }
  | { name: "ready"; form: RecruitmentForm };

export const App = () => {
  const [state, setState] = useState<State>({ name: "loading" });
  const [previousAnswers, setPreviousAnswers] =
    useState<Record<string, string>>();

  const request = useCallback(
    () =>
      fetchForm().then(
        (form) => setState({ name: "ready", form }),
        () => setState({ name: "failed" }),
      ),
    [],
  );

  useEffect(() => {
    void request();
  }, [request]);

  const reload = () => {
    setState({ name: "loading" });
    void request();
  };

  if (state.name === "loading") return <LoadingPage />;
  if (state.name === "failed") return <FailedPage onRetry={reload} />;
  if (state.form.status === "closed") {
    return <ClosedPage next={state.form.next} />;
  }

  return (
    <ApplyPage
      // 질문이 바뀌면 처음부터 다시 그린다
      key={`${state.form.formId}-${state.form.version}`}
      form={state.form}
      previousAnswers={previousAnswers}
      onChanged={(answers) => {
        setPreviousAnswers(answers);
        reload();
      }}
      onClosed={reload}
    />
  );
};

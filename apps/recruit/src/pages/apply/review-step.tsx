import { displayAnswer } from "@packages/jds/ui";
import { type FormEvent, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";

import type { FormValues } from "@/model/answers";
import type { QuestionGroup } from "@/model/contract";
import { Button } from "@/ui/button";
import { Actions, Content } from "@/ui/layout";
import { Notice } from "@/ui/notice";
import { Title } from "@/ui/title";

import { StepHeader } from "./step-header";

const PRIVACY_URL = "https://uosjudo.com/privacy";

export const ReviewStep = ({
  groups,
  retentionMonths,
  hasFailed,
  onBack,
  onEdit,
  onSubmit,
}: {
  groups: QuestionGroup[];
  retentionMonths: number;
  hasFailed: boolean;
  onBack: () => void;
  onEdit: (group: QuestionGroup) => void;
  onSubmit: () => Promise<void>;
}) => {
  const { getValues, formState } = useFormContext<FormValues>();
  const { isSubmitting } = formState;
  const answers = getValues("answers");

  const consentRef = useRef<HTMLInputElement>(null);
  const [hasConsented, setHasConsented] = useState(false);
  const [isConsentMissing, setIsConsentMissing] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (!hasConsented) {
      setIsConsentMissing(true);
      consentRef.current?.focus();
      return;
    }
    void onSubmit();
  };

  return (
    <form noValidate onSubmit={submit} className="contents">
      <StepHeader
        current={groups.length + 1}
        total={groups.length + 1}
        onBack={onBack}
      />
      <main className="contents">
        <Content>
          <Title>
            이대로
            <br />
            제출할까요?
          </Title>

          {groups.map((group) => (
            <section key={group.id} className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-subheading font-bold text-ink-strong">
                  {group.title}
                </h2>
                <button
                  type="button"
                  onClick={() => onEdit(group)}
                  aria-label={`${group.title} 고치기`}
                  className="-mr-3 min-h-11 rounded-md px-3 text-caption font-semibold text-accent-strong hover:bg-surface-subtle"
                >
                  고치기
                </button>
              </div>
              <dl className="flex flex-col gap-4 rounded-lg bg-surface-subtle p-5">
                {group.questions.map(({ id, label, input }) => (
                  <div key={id} className="flex flex-col gap-1">
                    <dt className="text-caption text-ink-muted">{label}</dt>
                    <dd className="break-words whitespace-pre-wrap text-ink-strong">
                      {answers[id]?.trim() ? (
                        displayAnswer(input, answers[id])
                      ) : (
                        <span className="text-ink-subtle">답하지 않음</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}

          <section className="flex flex-col gap-3 border-t border-line pt-8">
            <h2 className="text-subheading font-bold text-ink-strong">
              개인정보 수집과 이용
            </h2>
            <ul className="flex flex-col gap-1 text-caption text-ink-muted">
              <li>항목: 이 지원서에 쓴 내용</li>
              <li>목적: 신입부원 선발과 결과 안내, 선발된 부원 관리</li>
              <li>
                보관: 모집이 끝나고 {retentionMonths}개월 뒤 삭제. 부원이 되면
                탈퇴할 때까지 보관
              </li>
              <li>
                동의하지 않을 수 있습니다. 다만 동의해야 지원할 수 있습니다.
              </li>
            </ul>
            <a
              href={PRIVACY_URL}
              target="_blank"
              rel="noreferrer"
              className="self-start py-1 text-caption text-ink-muted underline underline-offset-4"
            >
              개인정보 처리방침 보기 (새 탭)
            </a>
            <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border border-line px-4 font-semibold text-ink-strong has-checked:border-ink-strong">
              <input
                ref={consentRef}
                type="checkbox"
                checked={hasConsented}
                aria-invalid={isConsentMissing}
                aria-describedby={
                  isConsentMissing ? "consent-error" : undefined
                }
                onChange={(event) => {
                  setHasConsented(event.target.checked);
                  setIsConsentMissing(false);
                }}
                className="size-5 accent-ink-strong"
              />
              동의합니다
            </label>
            {isConsentMissing && (
              <p id="consent-error" className="text-caption text-danger">
                제출하려면 동의해 주세요.
              </p>
            )}
          </section>

          {hasFailed && (
            <Notice>
              제출하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.
            </Notice>
          )}
        </Content>
        <Actions>
          <Button type="submit" aria-disabled={isSubmitting}>
            {isSubmitting ? "제출하는 중" : "제출하기"}
          </Button>
        </Actions>
      </main>
    </form>
  );
};

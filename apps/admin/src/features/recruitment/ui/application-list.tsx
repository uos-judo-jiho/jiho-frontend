import { displayAnswer } from "@packages/jds/ui";
import { format } from "date-fns";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import type { Application } from "../api";
import type { FieldTypeOption } from "../model/form";
import { membershipOf, type MembershipStatus } from "../model/membership";
import { MembershipPanel } from "./membership-panel";

const STATUS_LABEL: Record<MembershipStatus, string | null> = {
  applied: null,
  invited: "가입 기다리는 중",
  expired: "링크 기간 지남",
  joined: "가입함",
};

type Answer = Application["answers"][number];

/** 이름을 묻는 질문을 먼저 찾고, 없으면 첫 답으로 누구인지 보여 준다 */
const titleOf = ({ answers }: Application) =>
  (answers.find(({ label }) => label.includes("이름")) ?? answers[0])?.value ||
  "이름 없음";

const AnswerValue = ({
  answer: { type, value },
  fieldTypes,
}: {
  answer: Answer;
  fieldTypes: FieldTypeOption[];
}) => {
  if (!value) return <span className="text-neutral-400">답하지 않음</span>;

  const input = fieldTypes.find((option) => option.type === type)?.input;
  const shown = input ? displayAnswer(input, value) : value;
  if (type === "phone") {
    return (
      <a href={`tel:${value}`} className="underline underline-offset-2">
        {shown}
      </a>
    );
  }
  if (type === "studentId" && value.length === 2) {
    return <>{value}학번 (학번을 아직 받지 않음)</>;
  }
  return shown;
};

export const ApplicationList = ({
  formId,
  applications,
  fieldTypes,
  disabled,
  onDelete,
}: {
  formId: number;
  applications: Application[];
  fieldTypes: FieldTypeOption[];
  disabled: boolean;
  onDelete: (application: Application, title: string) => void;
}) => {
  const [generation, setGeneration] = useState("");

  return (
    <ul className="flex flex-col divide-y border-y">
      {applications.map((application) => {
        const status = STATUS_LABEL[membershipOf(application)];

        return (
          <li key={application.id}>
            <details>
              <summary className="flex cursor-pointer items-center justify-between gap-3 py-4">
                <strong className="text-sm font-semibold [overflow-wrap:anywhere]">
                  {titleOf(application)}
                  {status && (
                    <span className="ml-2 font-normal text-neutral-500">
                      {status}
                    </span>
                  )}
                </strong>
                <time
                  dateTime={application.submittedAt}
                  className="shrink-0 text-sm text-neutral-500"
                >
                  {format(new Date(application.submittedAt), "MM.dd HH:mm")}
                </time>
              </summary>
              <dl className="flex flex-col gap-4 rounded-lg bg-neutral-50 p-4 text-sm">
                {application.answers.map((answer) => (
                  <div key={answer.questionId} className="flex flex-col gap-1">
                    <dt className="text-neutral-500">{answer.label}</dt>
                    <dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                      <AnswerValue answer={answer} fieldTypes={fieldTypes} />
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="pt-3">
                <MembershipPanel
                  formId={formId}
                  application={application}
                  title={titleOf(application)}
                  generation={generation}
                  onGenerationChange={setGeneration}
                />
              </div>
              <div className="flex justify-end py-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-red-600 hover:text-red-700"
                  aria-label={`${titleOf(application)} 지원서 삭제`}
                  disabled={disabled}
                  onClick={() => onDelete(application, titleOf(application))}
                >
                  삭제
                </Button>
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
};

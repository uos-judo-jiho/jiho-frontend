import type { OpenForm, QuestionGroup } from "@/model/contract";
import { formatDayTime } from "@/model/date";

/** 넓은 화면의 왼쪽 안내판. 지금 어디쯤인지 보여 준다 */
export const ProgressAside = ({
  form,
  groups,
  step,
}: {
  form: OpenForm;
  groups: QuestionGroup[];
  step: string;
}) => {
  const items = [
    ...groups.map(({ id, title }) => ({ id, title })),
    { id: "review", title: "확인하고 제출" },
  ];
  const current =
    step === "done" ? items.length : items.findIndex(({ id }) => id === step);

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <p className="font-semibold text-accent">{form.name}</p>
        <p className="text-title font-bold">신입부원 모집</p>
        <p className="text-on-inverse-muted">
          {formatDayTime(form.closesAt)}까지
        </p>
      </div>
      <ol className="flex flex-col gap-4">
        {items.map(({ id, title }, index) => (
          <li
            key={id}
            aria-current={index === current ? "step" : undefined}
            className={`flex items-center gap-3.5 ${index === current ? "font-semibold" : "text-on-inverse-muted"}`}
          >
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-full text-micro font-bold tabular-nums ${
                index <= current
                  ? "bg-accent text-on-accent"
                  : "border border-inverse-line"
              }`}
            >
              {index < current ? "✓" : index + 1}
            </span>
            {title}
          </li>
        ))}
      </ol>
    </div>
  );
};

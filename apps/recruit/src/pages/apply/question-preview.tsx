import type { Question, QuestionGroup } from "@/model/contract";

const lengthOf = ({ digitsOnly, maxLength }: Question["input"]) =>
  `${digitsOnly ? "숫자 " : ""}${maxLength.toLocaleString("ko-KR")}자 이내`;

/** 시작하기 전에 무엇을 얼마나 쓰는지 펼쳐 볼 수 있다 */
export const QuestionPreview = ({ groups }: { groups: QuestionGroup[] }) => {
  const count = groups.flatMap((group) => group.questions).length;
  if (count === 0) return null;

  return (
    <details className="group rounded-lg bg-surface-subtle">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg p-5 [&::-webkit-details-marker]:hidden">
        <span className="text-ink-muted">질문 미리보기</span>
        <span className="flex items-center gap-2 font-semibold text-ink-strong">
          {count}개
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-5 fill-none stroke-current stroke-2 transition-transform duration-200 ease-brand group-open:rotate-180"
          >
            <path d="m6 9 6 6 6-6" strokeLinecap="round" />
          </svg>
        </span>
      </summary>
      <div className="flex flex-col gap-6 px-5 pb-5">
        {groups.map(({ id, title, questions }) => (
          <section key={id} className="flex flex-col gap-2.5">
            <h2 className="text-caption font-semibold text-accent-strong">
              {title}
            </h2>
            <ul className="flex flex-col gap-2.5">
              {questions.map(({ id, label, required, input }) => (
                <li key={id} className="flex justify-between gap-6">
                  <span>
                    {label}
                    {!required && (
                      <span className="ml-1.5 text-caption text-ink-subtle">
                        선택
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-caption leading-6 text-ink-subtle">
                    {lengthOf(input)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </details>
  );
};

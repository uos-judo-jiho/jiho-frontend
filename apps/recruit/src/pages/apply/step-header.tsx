/** 뒤로 가기와 진행 막대. `current` 는 1부터 센다 */
export const StepHeader = ({
  current,
  total,
  onBack,
}: {
  current: number;
  total: number;
  onBack: () => void;
}) => (
  <header className="sticky top-0 z-10 bg-paper/95 px-gutter pt-3 backdrop-blur-sm lg:static">
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={onBack}
        aria-label="이전"
        className="-ml-3 flex size-12 items-center justify-center rounded-full text-ink-strong hover:bg-surface-subtle"
      >
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
          <path
            d="M15 5l-7 7 7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <p className="text-caption text-ink-subtle tabular-nums">
        <span className="sr-only">전체 {total}단계 중 </span>
        <strong className="text-ink-strong">{current}</strong>
        <span aria-hidden> / {total}</span>
      </p>
    </div>
    <div
      aria-hidden
      className="h-1 overflow-hidden rounded-full bg-line-subtle"
    >
      <div
        className="h-full rounded-full bg-accent transition-[width] duration-300 ease-brand"
        style={{ width: `${(current / total) * 100}%` }}
      />
    </div>
  </header>
);

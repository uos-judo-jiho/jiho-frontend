export const SubmitButton = ({
  pending,
  pendingLabel,
  cooldown = 0,
  children,
}: {
  pending: boolean;
  pendingLabel: string;
  /** 요청 횟수 제한(429)으로 남은 대기 초. 0 보다 크면 버튼을 잠근다. */
  cooldown?: number;
  children: React.ReactNode;
}) => (
  <button
    type="submit"
    disabled={pending || cooldown > 0}
    className="h-11 w-full rounded-lg bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
  >
    {pending
      ? pendingLabel
      : cooldown > 0
        ? `${cooldown}초 후 다시 시도할 수 있어요`
        : children}
  </button>
);

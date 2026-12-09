import { useCallback, useEffect, useState } from "react";

/**
 * 몇 초 동안 동작을 막아 두는 카운트다운. 429 를 받은 폼이 제출 버튼을
 * `Retry-After` 동안 잠그는 데 쓴다.
 */
export const useCooldown = () => {
  const [until, setUntil] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (until === null) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= until) setUntil(null);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [until]);

  const start = useCallback((seconds: number) => {
    const current = Date.now();
    setNow(current);
    setUntil(seconds > 0 ? current + seconds * 1000 : null);
  }, []);

  const remaining =
    until === null ? 0 : Math.max(0, Math.ceil((until - now) / 1000));

  return { remaining, start };
};

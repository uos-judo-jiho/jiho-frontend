/**
 * 광고 카드 하나가 화면에 얼마나 보였는지 재는 곳. React 를 모른다.
 *
 * `react-simplikit` 의 `useImpressionRef` 를 쓰지 않는 이유: 그 훅의
 * `timeThreshold` 는 최소 체류 시간이 아니라 앞쪽(leading) 디바운스 간격이라,
 * 화면에 들어온 **즉시** 콜백이 불린다. 0.05초 스친 광고도 노출로 세어졌다.
 */

/** 노출로 인정하는 최소 면적 비율. 업계 기준(MRC 조회 가능 노출, 일반 배너) */
const VIEW_RATIO = 0.5;

/** 노출로 인정하는 최소 시간(ms). **이어서** 보여야 한다. 같은 기준 */
const VIEWABLE_MS = 1000;

/**
 * "5초 이상 봄" 의 시간(ms). 업계 표준은 없고 우리가 정한 참고값이다.
 * 노출로 인정된 뒤로는 잠깐 벗어났다 돌아와도 시간을 이어서 더한다
 * (IAB·MRC 주목도 지침이 허용하는 방식).
 */
const ENGAGED_MS = 5000;

type ViewHandlers = {
  /** 절반 이상이 1초 이어서 보인 순간. 한 번만 불린다 */
  onViewable: () => void;
  /** 보인 시간이 모두 합쳐 5초가 된 순간. 한 번만 불린다 */
  onEngaged: () => void;
};

/** @returns 측정을 멈추는 함수 */
export const trackAdView = (
  element: Element,
  { onViewable, onEngaged }: ViewHandlers,
): (() => void) => {
  if (typeof IntersectionObserver === "undefined") return () => {};

  let inView = false;
  let viewable = false;
  /** 지난번까지 쌓인 시간. 노출로 인정되기 전에 끊기면 버린다 */
  let accumulated = 0;
  let startedAt: number | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const pause = () => {
    clearTimeout(timer);
    if (startedAt === null) return;
    accumulated = viewable ? accumulated + (performance.now() - startedAt) : 0;
    startedAt = null;
  };

  const waitForNextStage = () => {
    const goal = viewable ? ENGAGED_MS : VIEWABLE_MS;
    timer = setTimeout(() => {
      if (viewable) {
        stop();
        onEngaged();
        return;
      }
      viewable = true;
      accumulated = VIEWABLE_MS;
      startedAt = performance.now();
      onViewable();
      waitForNextStage();
    }, goal - accumulated);
  };

  /** 탭이 가려져 있으면 화면 안에 있어도 보이는 것이 아니다 */
  const update = () => {
    const visible = inView && document.visibilityState === "visible";
    if (visible === (startedAt !== null)) return;
    if (!visible) return pause();

    startedAt = performance.now();
    waitForNextStage();
  };

  const observer = new IntersectionObserver(
    (entries) => {
      // 한 번에 여러 건이 오면 마지막 것이 지금 상태다
      inView = (entries.at(-1)?.intersectionRatio ?? 0) >= VIEW_RATIO;
      update();
    },
    { threshold: VIEW_RATIO },
  );

  const stop = () => {
    clearTimeout(timer);
    observer.disconnect();
    document.removeEventListener("visibilitychange", update);
  };

  observer.observe(element);
  document.addEventListener("visibilitychange", update);

  return stop;
};

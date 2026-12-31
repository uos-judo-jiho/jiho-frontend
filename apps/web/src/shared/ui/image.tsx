import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
} from "react";

import { cn } from "@/shared/lib/utils";

const ASPECT = {
  square: "aspect-square",
  portrait: "aspect-3/4",
  landscape: "aspect-3/2",
  wide: "aspect-16/9",
  auto: "",
} as const;

type ImageAspect = keyof typeof ASPECT;

type ImageProps = {
  src: string;
  alt: string;
  /** 응답에 실려 온 아주 작은 이미지. 요청 없이 첫 화면부터 블러로 보인다 */
  blurDataUrl?: string | null;
  /** `src` 보다 가벼운 같은 사진. 목록에서 이미 받았으면 상세에서 바로 선명하게 깔린다 */
  previewSrc?: string | null;
  aspect?: ImageAspect;
  fit?: "cover" | "contain";
  /** 첫 화면에 보이는 이미지는 지연 로딩을 끄고 우선순위를 올린다 */
  priority?: boolean;
  /** 곧 보일지 부르는 쪽이 정한다 (캐러셀의 옆 장). 없으면 화면과의 거리로 정한다 */
  near?: boolean;
  className?: string;
  imageClassName?: string;
};

const noSubscribe = () => () => {};
/** 서버가 그린 화면을 이어받는 첫 렌더에서만 false */
const useHydrated = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

/** 이번 방문에서 다 받은 사진의 주소. 브라우저에서만 채워진다 */
const loadedSources = new Set<string>();

/** 화면 위아래로 이만큼(화면 높이에 대한 비율)까지 미리 받는다 */
const NEAR_VIEWPORT = 0.5;

/**
 * 화면에 보이거나 곧 보일 위치인지.
 *
 * 브라우저의 `loading="lazy"` 는 화면 아래 1250~2500px 까지 미리 받는다. 앨범에서는 그 안에
 * 거의 모든 사진이 들어가, 보이는 사진이 보이지 않는 사진과 함께 줄을 선다.
 */
const useNearViewport = (
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
) => {
  const [near, setNear] = useState(false);

  // 관찰 결과는 한 프레임 뒤에 온다. 뒤로 왔을 때 이미 받은 사진이 바로 보이도록 먼저 잰다.
  useLayoutEffect(() => {
    if (!enabled || !ref.current) return;
    const { top, bottom } = ref.current.getBoundingClientRect();
    const margin = window.innerHeight * NEAR_VIEWPORT;
    setNear(bottom > -margin && top < window.innerHeight + margin);
  }, [ref, enabled]);

  useEffect(() => {
    if (!enabled || !ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => setNear(entries.at(-1)?.isIntersecting ?? false),
      { rootMargin: `${NEAR_VIEWPORT * 100}% 0px` },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, enabled]);

  return near;
};

/** 사진이 도착하기 전에 까는 배경. 앞의 것이 위에 그려져 블러 → 미리보기 순으로 선명해진다 */
export const placeholderStyle = (
  sources: Array<string | null | undefined>,
  fit: "cover" | "contain" = "cover",
): CSSProperties | undefined => {
  const layers = sources.filter(Boolean).map((src) => `url("${src}")`);
  if (layers.length === 0) return undefined;
  return {
    backgroundImage: layers.join(", "),
    backgroundSize: fit,
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  };
};

/**
 * 사진 한 장을 안정적으로 그리는 기본 단위.
 *
 * 블러 배경 위로 사진이 서서히 나타난다. 배경은 사진이 **다 나타난 뒤에** 걷는다 —
 * 나타나기 시작할 때 걷으면 그 사이 빈 상자가 비쳐 깜빡인다.
 *
 * 이미 받아 둔 사진(뒤로 가기, 목록에서 본 사진)은 기다릴 것이 없으므로 효과 없이 바로 보인다.
 */
export const Image = ({
  src,
  alt,
  blurDataUrl,
  previewSrc,
  aspect = "auto",
  fit = "cover",
  priority = false,
  near,
  className,
  imageClassName,
}: ImageProps) => {
  const [phase, setPhase] = useState<"loading" | "revealing" | "shown">(
    "loading",
  );
  // 이미 본 사진은 저장된 것을 바로 꺼내 쓰므로, 멀리 있어도 부르고 서서히 나타내지 않는다
  const [seen] = useState(() => loadedSources.has(src));
  const boxRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const nearViewport = useNearViewport(
    boxRef,
    !priority && !seen && near === undefined && phase === "loading",
  );
  // 다 받기 전에 지나쳐 멀어지면 주소를 거둬 요청을 취소한다. 지금 보이는 사진이 먼저 온다.
  const requested =
    priority || seen || phase !== "loading" || (near ?? nearViewport);
  const hydrated = useHydrated();

  const reveal = () => {
    const next = seen ? "shown" : "revealing";
    const show = () => setPhase((now) => (now === "loading" ? next : now));
    // 받은 직후에는 아직 픽셀로 풀리지 않았을 수 있다. 풀린 뒤에 나타내야 빈 프레임이 없다.
    // 깨진 이미지라도 자리는 보여야 하므로 실패해도 드러낸다.
    imgRef.current?.decode().then(show, show);
  };

  // SSR 로 내려간 <img> 는 하이드레이션 전에 로드가 끝나 load 이벤트가 이미 지나갔을 수
  // 있고, 캐시된 사진은 마운트하는 순간 끝나 있다. 그래서 상태를 직접 확인한다.
  useLayoutEffect(() => {
    // 주소가 없는 <img> 도 complete 는 true 다
    if (!requested || !imgRef.current?.complete) return;
    loadedSources.add(src);
    if (hydrated) setPhase("shown");
    else reveal();
    // 요청을 시작할 때만 본다. 그 뒤에 끝나는 것은 onLoad 가 알려 준다.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [requested]);

  // CSS 배경은 지연 로딩되지 않으므로 미리보기도 요청할 때가 되면 깐다
  const placeholder = placeholderStyle(
    [requested ? previewSrc : null, blurDataUrl],
    fit,
  );

  return (
    <div
      ref={boxRef}
      className={cn(
        "relative overflow-hidden bg-surface-subtle",
        ASPECT[aspect],
        className,
      )}
      style={phase === "shown" ? undefined : placeholder}
    >
      {phase === "loading" && !placeholder && (
        <div aria-hidden className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 -translate-x-full animate-shimmer bg-linear-to-r from-transparent via-line to-transparent" />
        </div>
      )}
      {/* 투명도는 바깥에서 바꾼다 — 사진 자체의 transition 은 호버 확대가 쓴다 */}
      <div
        className={cn(
          "relative h-full w-full",
          phase === "loading" && !seen && "opacity-0",
          phase === "revealing" &&
            "opacity-100 transition-opacity duration-500 ease-brand",
        )}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget) setPhase("shown");
        }}
      >
        <img
          ref={imgRef}
          src={requested ? src : undefined}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          fetchPriority={priority ? "high" : "auto"}
          onLoad={() => {
            loadedSources.add(src);
            reveal();
          }}
          onError={reveal}
          className={cn(
            "h-full w-full",
            fit === "cover" ? "object-cover" : "object-contain",
            imageClassName,
          )}
        />
      </div>
    </div>
  );
};

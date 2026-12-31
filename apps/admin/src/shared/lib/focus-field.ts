/**
 * `data-field` 로 표시한 입력 항목을 화면에 보이게 하고 커서를 넣는다.
 *
 * 네이티브 입력이 아닌 것(달력, 여러 개 고르기, 마크다운 편집기)이 섞여 있어
 * react-hook-form 이나 브라우저의 기본 동작에만 맡길 수 없다. 라벨과 오류 문구까지
 * 보이도록 입력란이 아니라 항목 전체를 기준으로 스크롤한다.
 */
export const focusField = (name: string) => {
  // 오류 문구가 그려진 다음에 옮겨야 위치가 맞는다
  requestAnimationFrame(() => {
    const field = document.querySelector<HTMLElement>(`[data-field="${name}"]`);
    if (!field) return;

    const tall = field.offsetHeight > window.innerHeight * 0.8;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // 목록은 문서 순서로 찾으므로, 잘못된 입력란을 따로 먼저 찾는다
    const target =
      field.querySelector<HTMLElement>('[aria-invalid="true"]') ??
      field.querySelector<HTMLElement>(
        'input:not([type="hidden"]), textarea, button',
      );
    target?.focus({ preventScroll: true });
    field.scrollIntoView({
      block: tall ? "start" : "center",
      behavior: reduced ? "auto" : "smooth",
    });
  });
};

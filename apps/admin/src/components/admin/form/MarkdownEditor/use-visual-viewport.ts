import { useEffect, useState } from "react";

const read = () => ({
  top: window.visualViewport?.offsetTop ?? 0,
  height: window.visualViewport?.height ?? window.innerHeight,
});

/** 키보드에 가려지지 않고 실제로 보이는 영역 */
export const useVisualViewport = () => {
  const [area, setArea] = useState(read);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => setArea(read());
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, []);

  return area;
};

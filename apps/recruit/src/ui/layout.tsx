import type { ReactNode } from "react";

import logoWhite from "@/assets/logo-white.webp";
import logo from "@/assets/logo.webp";

const CLUB = "서울시립대학교 유도부 지호";

/**
 * 휴대폰은 한 줄, 넓은 화면은 왼쪽에 안내판을 세우고 오른쪽에 같은 화면을 둔다.
 * 오른쪽은 휴대폰과 같은 너비라 화면을 두 벌 만들지 않는다.
 */
export const Layout = ({
  aside,
  children,
}: {
  aside: ReactNode;
  children: ReactNode;
}) => (
  <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(22rem,2fr)_3fr]">
    <aside className="hidden bg-inverse text-on-inverse lg:block">
      <div className="sticky top-0 flex h-dvh flex-col overflow-y-auto p-12 xl:p-16">
        <p className="flex items-center gap-3 text-caption font-semibold">
          <img src={logoWhite} alt="" className="size-10 object-contain" />
          {CLUB}
        </p>
        <div className="my-auto py-10">{aside}</div>
        <p className="text-caption text-on-inverse-muted">Since 1985</p>
      </div>
    </aside>
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col lg:pt-[12vh] lg:pb-12">
      {children}
    </div>
  </div>
);

/** 휴대폰에서만 보이는 윗줄. 넓은 화면은 안내판에 있다 */
export const ClubMark = () => (
  <p className="flex items-center gap-2.5 px-gutter pt-6 text-caption font-semibold text-ink-strong lg:hidden">
    <img src={logo} alt="" className="size-9 object-contain" />
    {CLUB}
  </p>
);

/** 한 단계의 본문. 나타날 때 살짝 올라온다 */
export const Content = ({
  isFilled = false,
  children,
}: {
  /** 넓은 화면에서도 남는 높이를 채울지. 휴대폰에서는 늘 채운다 */
  isFilled?: boolean;
  children: ReactNode;
}) => (
  <div
    className={`flex flex-1 animate-step-in flex-col gap-8 px-gutter pt-6 pb-10 ${isFilled ? "" : "lg:flex-none"}`}
  >
    {children}
  </div>
);

/** 휴대폰에서는 아래에 붙고, 넓은 화면에서는 본문 바로 밑에 온다 */
export const Actions = ({ children }: { children: ReactNode }) => (
  <div className="sticky bottom-0 flex flex-col gap-2.5 bg-paper/95 px-gutter pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] backdrop-blur-sm lg:static">
    {children}
  </div>
);

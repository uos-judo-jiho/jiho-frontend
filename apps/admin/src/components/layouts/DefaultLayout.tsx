import React from "react";
import { cn } from "@/shared/lib/utils";

import { LNB } from "../admin/Main/LNB";

type DefaultLayoutProps = {
  children: React.ReactNode;
  showSidebar?: boolean;
  /** 좁은 화면에서는 사이드바를 숨긴다 */
  mobileFullPage?: boolean;
};

function DefaultLayout({
  children,
  showSidebar = false,
  mobileFullPage = false,
}: DefaultLayoutProps) {
  return (
    <div className="flex bg-neutral-50 min-h-screen">
      {showSidebar && (
        <div className={mobileFullPage ? "hidden md:contents" : "contents"}>
          <LNB />
        </div>
      )}
      <main
        className={cn(
          "min-w-0 flex-1 overflow-x-hidden overflow-y-auto",
          // main 이 스크롤 영역이면 안의 sticky 가 창이 아니라 main 에 붙어 움직이지 않는다
          mobileFullPage && "max-md:overflow-visible",
        )}
      >
        {children}
      </main>
    </div>
  );
}

export default DefaultLayout;

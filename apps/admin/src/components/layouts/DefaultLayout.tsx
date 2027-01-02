import React from "react";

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
    <div className="flex min-h-screen bg-neutral-50 max-md:flex-col">
      {showSidebar && <LNB hiddenOnMobile={mobileFullPage} />}
      {/* hidden 으로 자르면 main 이 스크롤 영역이 되어 안의 sticky 가 붙지 않는다 */}
      <main className="min-w-0 flex-1 overflow-x-clip">{children}</main>
    </div>
  );
}

export default DefaultLayout;

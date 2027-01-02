import { RouteLabels } from "@/app/routers/router-url";
import { cn } from "@/shared/lib/utils";
import React from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Footer } from "../common/Footer";

type SheetWrapperProps = {
  children: React.ReactNode;
  className?: string;
  paddingTop?: number;
  /** 좁은 화면에서는 경로와 푸터를 숨기고 위 여백을 줄인다 */
  mobileFullPage?: boolean;
};

function SheetWrapper({
  children,
  paddingTop = 40,
  className,
  mobileFullPage = false,
}: SheetWrapperProps) {
  const location = useLocation();
  const rawSegments = location.pathname
    .replace(/^\/+|\/+$/g, "")
    .split("/")
    .filter(Boolean);

  const formatSegmentLabel = (segment: string) => {
    if (RouteLabels[segment]) {
      return RouteLabels[segment];
    }

    if (/^\d{4}$/.test(segment)) {
      return `${segment}년`;
    }

    if (/^\d+$/.test(segment)) {
      return segment;
    }

    return decodeURIComponent(segment);
  };

  const crumbs = rawSegments.length === 0 ? ["home"] : ["home", ...rawSegments];

  return (
    <div
      className={cn(
        "relative mx-auto",
        "w-full px-4 md:px-6 max-w-8xl",
        "flex min-h-screen flex-col max-md:min-h-[calc(100dvh-3.5rem)]",
        mobileFullPage ? "max-md:pt-4!" : "max-md:pt-5!",
        className,
      )}
      style={{ paddingTop: `${paddingTop}px` }}
    >
      <div className="flex-1">
        <nav
          className={cn(
            "pb-4 text-md text-neutral-500",
            mobileFullPage && "max-md:hidden",
          )}
        >
          <ol className="flex flex-wrap items-center gap-2">
            {crumbs.map((segment, index) => {
              const path =
                index === 0 ? "/" : `/${crumbs.slice(1, index + 1).join("/")}`;
              const label = formatSegmentLabel(segment);
              const isLast = index === crumbs.length - 1;

              return (
                <li
                  key={`${path}-${label}`}
                  className="flex items-center gap-2"
                >
                  {isLast ? (
                    <span className="text-neutral-800 font-medium">
                      {label}
                    </span>
                  ) : (
                    <Link className="hover:text-neutral-800" to={path}>
                      {label}
                    </Link>
                  )}
                  {!isLast && <span className="text-neutral-400">/</span>}
                </li>
              );
            })}
          </ol>
        </nav>
        {children}
      </div>
      <div className={cn(mobileFullPage && "max-md:hidden")}>
        <Footer />
      </div>
    </div>
  );
}

export default SheetWrapper;

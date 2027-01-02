import { RouterUrl } from "@/app/routers/router-url";
import { AdminCommandPalette } from "@/features/command-palette/admin-command-palette";
import { cn } from "@/shared/lib/utils";
import { v2Admin } from "@packages/api";
import { Border } from "@packages/jds";
import { Link, useLocation } from "@tanstack/react-router";
import { ChevronDown, ChevronLeft, LogOut, Menu } from "lucide-react";
import { Suspense, useCallback, useState } from "react";
import { match, P } from "ts-pattern";

import { useIsMobile } from "@/shared/hooks/use-is-mobile";

import {
  canSee,
  containsPath,
  findActivePath,
  type MenuChild,
  type MenuItem,
  menuItems,
  visibleChildren,
} from "./menu";
import { MobileNav } from "./mobile-nav";

/** 넓은 화면에서는 왼쪽 사이드바, 휴대폰에서는 위쪽 막대와 여는 메뉴 */
export const LNB = ({
  hiddenOnMobile = false,
}: {
  /** 휴대폰에서 메뉴 없이 화면을 다 쓴다 */
  hiddenOnMobile?: boolean;
}) => {
  const isMobile = useIsMobile();
  const [isSidebarCollapsed, setIsCollapsed] = useState(false);
  // 휴대폰에서 여는 메뉴에는 접기가 없다
  const isCollapsed = !isMobile && isSidebarCollapsed;
  const location = useLocation();

  const { data: meData } = v2Admin.useGetMyProfileSuspense({
    axios: { withCredentials: true },
    query: {
      select: (data) => data.data,
    },
  });

  const userRole = meData.user.role;
  const items = menuItems.filter((item) => canSee(item, userRole));
  const activePath = findActivePath(location.pathname, items);

  const menu = (
    <>
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto overflow-x-hidden">
        {!isMobile && (
          <>
            <AdminCommandPalette role={userRole} collapsed={isCollapsed} />
            <Border className="my-2" />
          </>
        )}
        {items.map((item) => (
          <MenuGroup
            key={item.path}
            item={item}
            role={userRole}
            activePath={activePath}
            isCollapsed={isCollapsed}
          />
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <Suspense>
          <UserInfoButton isCollapsed={isCollapsed} />
        </Suspense>
      </div>
    </>
  );

  if (isMobile) {
    return hiddenOnMobile ? null : (
      <MobileNav search={<AdminCommandPalette role={userRole} collapsed />}>
        {menu}
      </MobileNav>
    );
  }

  return (
    <aside
      className={cn(
        "bg-white border-r border-gray-200 h-screen sticky top-0 flex flex-col transition-all duration-300 ease-in-out shrink-0",
        isCollapsed ? "w-20" : "w-64",
      )}
    >
      <div
        className={cn(
          "p-6 border-b border-gray-100 flex items-center",
          isCollapsed ? "justify-center" : "justify-between",
        )}
      >
        <span
          className={cn(
            "text-xl font-bold text-neutral-800 truncate",
            isCollapsed ? "w-0" : "w-auto",
          )}
        >
          지호 관리자
        </span>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 hover:bg-neutral-100 rounded-lg text-neutral-500 transition-colors"
          title={isCollapsed ? "펼치기" : "접기"}
        >
          {isCollapsed ? (
            <Menu className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </button>
      </div>

      {menu}
    </aside>
  );
};

const itemClassName = (active: boolean, isCollapsed: boolean) =>
  cn(
    "flex w-full items-center px-4 py-3 rounded-lg transition-colors group text-sm",
    isCollapsed ? "justify-center px-2" : "justify-start",
    active
      ? "bg-neutral-100 text-neutral-900 font-semibold"
      : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700",
  );

const ItemIcon = ({
  item,
  active,
  isCollapsed,
}: {
  item: MenuItem;
  active: boolean;
  isCollapsed: boolean;
}) => (
  <item.icon
    className={cn(
      "w-5 h-5 shrink-0",
      active
        ? "text-neutral-900"
        : "text-neutral-500 group-hover:text-neutral-700",
      isCollapsed ? "mr-0" : "mr-3",
    )}
  />
);

/**
 * 사이드바 한 줄.
 *
 * 자식이 없으면 바로 이동하는 링크, 자식이 있으면 펼치고 접는 그룹이다.
 * 그룹은 지금 보고 있는 화면이 그 안에 있으면 펼친 채로 시작하고, 이후로는
 * 사용자가 연 대로 둔다. 사이드바를 접었을 때는 펼칠 자리가 없으므로 그룹도
 * 아이콘 하나짜리 링크(첫 화면으로 이동)가 된다.
 */
const MenuGroup = ({
  item,
  role,
  activePath,
  isCollapsed,
}: {
  item: MenuItem;
  role: string | null | undefined;
  activePath: string | null;
  isCollapsed: boolean;
}) => {
  const children = visibleChildren(item, role);
  const inGroup = containsPath(item, activePath);
  const [toggled, setToggled] = useState<boolean | null>(null);
  const isOpen = toggled ?? inGroup;

  if (children.length === 0 || isCollapsed) {
    return (
      <Link
        to={item.path}
        title={isCollapsed ? item.label : ""}
        aria-current={inGroup ? "page" : undefined}
        className={itemClassName(inGroup, isCollapsed)}
      >
        <ItemIcon item={item} active={inGroup} isCollapsed={isCollapsed} />
        <span className={cn("truncate", isCollapsed ? "w-0" : "w-auto")}>
          {item.label}
        </span>
      </Link>
    );
  }

  const listId = `lnb-group-${item.path.replace(/\W+/g, "-")}`;

  return (
    <div>
      <button
        type="button"
        onClick={() => setToggled(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={listId}
        className={cn(
          itemClassName(false, false),
          inGroup && "text-neutral-900 font-semibold",
        )}
      >
        <ItemIcon item={item} active={inGroup} isCollapsed={false} />
        <span className="truncate">{item.label}</span>
        <ChevronDown
          className={cn(
            "ml-auto w-4 h-4 shrink-0 transition-transform",
            isOpen ? "rotate-180" : "rotate-0",
          )}
        />
      </button>

      {isOpen && (
        <ul
          id={listId}
          className="mt-1 mb-2 ml-6 space-y-1 border-l border-gray-100 pl-3"
        >
          {children.map((child) =>
            child.children ? (
              <SubMenuGroup
                key={`${child.path}:${child.label}`}
                child={child}
                role={role}
                activePath={activePath}
              />
            ) : (
              <SubMenuLink
                key={child.path}
                child={child}
                activePath={activePath}
              />
            ),
          )}
        </ul>
      )}
    </div>
  );
};

const subLinkClassName = (active: boolean) =>
  cn(
    "block truncate px-3 py-2 rounded-md text-sm transition-colors",
    active
      ? "bg-neutral-100 text-neutral-900 font-semibold"
      : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700",
  );

const SubMenuLink = ({
  child,
  activePath,
}: {
  child: MenuChild;
  activePath: string | null;
}) => {
  const active = child.path === activePath;
  return (
    <li>
      <Link
        to={child.path}
        aria-current={active ? "page" : undefined}
        className={subLinkClassName(active)}
      >
        {child.label}
      </Link>
    </li>
  );
};

/**
 * 3단계 그룹 (예: 지호지 › 연도별 목록 › 2026년).
 * 2단계 그룹과 같은 규칙으로 펼친다: 지금 화면이 안에 있으면 펼친 채 시작.
 */
const SubMenuGroup = ({
  child,
  role,
  activePath,
}: {
  child: MenuChild;
  role: string | null | undefined;
  activePath: string | null;
}) => {
  const leaves = visibleChildren(child, role);
  // 그룹 경로(/news) 자체가 켜진 것만으로는 펼치지 않는다 — 연도 하나가 켜졌을 때만
  const inGroup = leaves.some((leaf) => leaf.path === activePath);
  const [toggled, setToggled] = useState<boolean | null>(null);
  const isOpen = toggled ?? inGroup;
  const listId = `lnb-sub-${child.path.replace(/\W+/g, "-")}`;

  return (
    <li>
      <button
        type="button"
        onClick={() => setToggled(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={listId}
        className={cn(
          subLinkClassName(child.path === activePath),
          "flex w-full items-center",
        )}
      >
        <span className="truncate">{child.label}</span>
        <ChevronDown
          className={cn(
            "ml-auto w-3.5 h-3.5 shrink-0 transition-transform",
            isOpen ? "rotate-180" : "rotate-0",
          )}
        />
      </button>
      {isOpen && (
        <ul
          id={listId}
          className="mt-1 ml-3 max-h-64 space-y-1 overflow-y-auto border-l border-gray-100 pl-3"
        >
          {leaves.map((leaf) => (
            <SubMenuLink key={leaf.path} child={leaf} activePath={activePath} />
          ))}
        </ul>
      )}
    </li>
  );
};

const UserInfoButton = ({ isCollapsed }: { isCollapsed: boolean }) => {
  const { data: meData } = v2Admin.useGetMyProfileSuspense({
    axios: { withCredentials: true },
    query: {
      select: (data) => data.data,
    },
  });

  const logoutMutation = v2Admin.useAdminLogout({
    axios: { withCredentials: true },
  });

  const handleLogout = useCallback(() => {
    logoutMutation.mutate(undefined, {
      onSuccess: (res) => {
        if (res.status === 200) {
          window.location.reload();
        }
      },
    });
  }, [logoutMutation]);

  const userName = match(meData.user)
    .with(
      { additionalInfo: { name: P.string } },
      (user) => user.additionalInfo.name,
    )
    .with({ email: P.string }, (user) => user.email)
    .otherwise(() => null);

  return (
    <div>
      <Link
        to={RouterUrl.마이페이지.루트}
        title={isCollapsed ? (userName ?? '"사용자 정보"') : ""}
        className={cn(
          "flex items-center gap-3 px-4 py-3 w-full text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700 rounded-lg transition-colors mb-2",
          isCollapsed ? "justify-center px-2" : "justify-start",
        )}
      >
        <div className="w-8 h-8 bg-neutral-200 rounded-full flex items-center justify-center text-sm font-medium text-neutral-600 shrink-0">
          {userName ? userName.charAt(0).toUpperCase() : "U"}
        </div>

        <span className={cn("truncate", isCollapsed ? "w-0 hidden" : "w-auto")}>
          {userName}
        </span>
      </Link>
      <button
        onClick={handleLogout}
        title={isCollapsed ? "로그아웃" : ""}
        className={cn(
          "flex items-center gap-3 px-4 py-3 w-full text-neutral-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors",
          isCollapsed ? "justify-center px-2" : "justify-start",
        )}
      >
        <LogOut className="w-3 h-3 shrink-0" />
        <span className={cn("text-sm", isCollapsed ? "w-0 hidden" : "w-auto")}>
          로그아웃
        </span>
      </button>
    </div>
  );
};

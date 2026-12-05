import {
  Bell,
  BookOpen,
  Film,
  Home,
  Megaphone,
  Newspaper,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";

import { RouterUrl } from "@/app/routers/router-url";
import { RootOnly } from "@/shared/auth/roles";

/**
 * 관리자 메뉴와 역할별 노출 규칙. 사이드바(LNB)와 커맨드 팔레트가 같이 쓴다 —
 * 한쪽에만 고치면 팔레트가 권한 없는 페이지로 보내거나, 메뉴에 있는 페이지를 못 찾는다.
 */
export const StaffAndAbove = ["root", "president", "manager", "staff"];
export const GeneralAndAbove = [...StaffAndAbove, "general"];
export const VideoLabelingRoles = [...GeneralAndAbove, "graduate"];

/** 2단계 메뉴. 부모 아래에 붙는 실제 이동 대상 */
export type MenuChild = {
  label: string;
  path: string;
  /** 없으면 부모의 규칙을 따른다 */
  allowedRoles?: string[];
};

export type MenuItem = {
  icon: LucideIcon;
  label: string;
  /**
   * 부모를 눌렀을 때(사이드바를 접었을 때 포함) 가는 곳.
   * 자식이 있으면 보통 첫 번째 자식과 같다.
   */
  path: string;
  /** 없으면 모두에게 보인다 */
  allowedRoles?: string[];
  /** 있으면 사이드바에서 펼쳐지는 2단계 메뉴가 된다 */
  children?: MenuChild[];
};

export const menuItems: MenuItem[] = [
  { icon: Home, label: "홈", path: RouterUrl.홈 },
  {
    icon: Users,
    label: "회원",
    path: RouterUrl.회원.목록,
    allowedRoles: StaffAndAbove,
  },
  {
    icon: BookOpen,
    label: "훈련일지",
    path: RouterUrl.훈련일지.목록,
    allowedRoles: GeneralAndAbove,
    children: [
      { label: "목록", path: RouterUrl.훈련일지.목록 },
      { label: "작성", path: RouterUrl.훈련일지.작성 },
    ],
  },
  {
    icon: Newspaper,
    label: "지호지",
    path: RouterUrl.뉴스.목록,
    allowedRoles: GeneralAndAbove,
    children: [
      { label: "연도별 목록", path: RouterUrl.뉴스.목록 },
      { label: "갤러리", path: RouterUrl.뉴스.갤러리목록 },
    ],
  },
  {
    icon: Bell,
    label: "공지",
    path: RouterUrl.공지사항.목록,
    allowedRoles: StaffAndAbove,
    children: [
      { label: "목록", path: RouterUrl.공지사항.목록 },
      { label: "작성", path: RouterUrl.공지사항.작성 },
    ],
  },
  {
    icon: Trophy,
    label: "수상내역",
    path: RouterUrl.수상내역,
    allowedRoles: StaffAndAbove,
  },
  {
    icon: Film,
    label: "영상",
    path: RouterUrl.영상.목록,
    allowedRoles: VideoLabelingRoles,
    children: [
      { label: "라벨링", path: RouterUrl.영상.목록 },
      { label: "하이라이트 전체화면", path: RouterUrl.영상.풀페이지.목록 },
    ],
  },
  {
    icon: Megaphone,
    label: "제휴 광고",
    path: RouterUrl.제휴광고.상품,
    allowedRoles: RootOnly,
    children: [
      { label: "상품 관리", path: RouterUrl.제휴광고.상품 },
      { label: "성과", path: RouterUrl.제휴광고.성과 },
    ],
  },
];

export const canSee = (
  item: { allowedRoles?: string[] },
  role: string | null | undefined,
) => !item.allowedRoles || (!!role && item.allowedRoles.includes(role));

/** 이 역할이 볼 수 있는 자식. 자식에 규칙이 없으면 부모 규칙을 따른다 */
export const visibleChildren = (
  item: MenuItem,
  role: string | null | undefined,
): MenuChild[] =>
  (item.children ?? []).filter((child) =>
    canSee(child.allowedRoles ? child : item, role),
  );

const matches = (pathname: string, path: string) =>
  path === "/"
    ? pathname === "/"
    : pathname === path || pathname.startsWith(`${path}/`);

/**
 * 지금 경로에 해당하는 메뉴 경로 하나.
 *
 * 가장 길게 일치하는 것을 고른다 — `/ads/stats` 에서는 `/ads`(상품 관리)가
 * 아니라 `/ads/stats`(성과)만 켜져야 하고, `/training/12` 처럼 메뉴에 없는
 * 상세 화면은 가장 가까운 목록(`/training`)이 켜진다.
 */
export const findActivePath = (
  pathname: string,
  items: MenuItem[],
): string | null => {
  const paths = items.flatMap((item) => [
    item.path,
    ...(item.children ?? []).map((child) => child.path),
  ]);

  return (
    paths
      .filter((path) => matches(pathname, path))
      .sort((a, b) => b.length - a.length)[0] ?? null
  );
};

/** 부모 또는 그 자식 중 하나가 지금 경로인가 */
export const containsPath = (item: MenuItem, activePath: string | null) =>
  activePath !== null &&
  (item.path === activePath ||
    (item.children ?? []).some((child) => child.path === activePath));

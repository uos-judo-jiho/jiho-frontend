import {
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Film,
  History,
  Home,
  Megaphone,
  Newspaper,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { RouterUrl } from "@/app/routers/router-url";
import { ManagerAndAbove, RootOnly } from "@/shared/auth/roles";

/**
 * 관리자 메뉴와 역할별 노출 규칙. 사이드바(LNB)와 커맨드 팔레트가 같이 쓴다 —
 * 한쪽에만 고치면 팔레트가 권한 없는 페이지로 보내거나, 메뉴에 있는 페이지를 못 찾는다.
 */
export const StaffAndAbove = ["root", "president", "manager", "staff"];
export const GeneralAndAbove = [...StaffAndAbove, "general"];
export const VideoLabelingRoles = [...GeneralAndAbove, "graduate"];

/**
 * 하위 메뉴. 자기 자식(`children`)을 가지면 한 단계 더 펼쳐진다 (최대 3단계).
 *
 * 사이드바에는 **화면을 찾아가는 목록**만 둔다. "작성" 같은 동작 화면은 각 목록
 * 화면의 버튼으로 들어간다 — 사이드바에 두면 목록을 거치지 않고 글을 쓰게 되고,
 * 메뉴가 길어져 정작 목록을 찾기 어렵다. (커맨드 팔레트에는 작성 명령이 따로 있다)
 */
export type MenuChild = {
  label: string;
  path: string;
  /** 없으면 부모의 규칙을 따른다 */
  allowedRoles?: string[];
  /** 있으면 이 항목도 펼쳐지는 그룹이 된다 (3단계) */
  children?: MenuChild[];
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
  /** 있으면 사이드바에서 펼쳐지는 하위 메뉴가 된다 */
  children?: MenuChild[];
};

/** 지호지를 연도별로 여는 첫 해 — 관리자 페이지로 올린 가장 오래된 호 */
export const NEWS_FIRST_YEAR = 2022;

/** 지호지 연도 메뉴: 첫 해부터 내년까지 (내년 호를 미리 만들어 둘 수 있게) */
export const newsYears = (now: Date = new Date()): number[] => {
  const last = now.getFullYear() + 1;
  return Array.from(
    { length: last - NEWS_FIRST_YEAR + 1 },
    (_, index) => NEWS_FIRST_YEAR + index,
  );
};

export const buildMenuItems = (now: Date = new Date()): MenuItem[] => [
  { icon: Home, label: "홈", path: RouterUrl.홈 },
  {
    icon: Users,
    label: "회원",
    path: RouterUrl.회원.목록,
    allowedRoles: StaffAndAbove,
  },
  {
    icon: UserPlus,
    label: "신입 모집",
    path: RouterUrl.신입모집,
    allowedRoles: ManagerAndAbove,
  },
  {
    icon: BookOpen,
    label: "훈련일지",
    path: RouterUrl.훈련일지.목록,
    allowedRoles: GeneralAndAbove,
  },
  {
    icon: CalendarCheck,
    label: "출석",
    path: RouterUrl.출석.현황,
    allowedRoles: StaffAndAbove,
  },
  {
    icon: ClipboardList,
    label: "부원 명부",
    path: RouterUrl.부원명부,
    allowedRoles: StaffAndAbove,
  },
  {
    icon: Newspaper,
    label: "지호지",
    path: RouterUrl.뉴스.목록,
    allowedRoles: GeneralAndAbove,
    children: [
      {
        label: "연도별 목록",
        path: RouterUrl.뉴스.목록,
        // 최근 해가 위로 오게 한다 — 대부분 올해·내년 호를 다룬다
        children: newsYears(now)
          .reverse()
          .map((year) => ({
            label: `${year}년`,
            path: RouterUrl.뉴스.년도별({ year }),
          })),
      },
      { label: "갤러리", path: RouterUrl.뉴스.갤러리목록 },
    ],
  },
  {
    icon: Bell,
    label: "공지",
    path: RouterUrl.공지사항.목록,
    allowedRoles: StaffAndAbove,
  },
  {
    icon: Trophy,
    label: "수상내역",
    path: RouterUrl.수상내역,
    allowedRoles: StaffAndAbove,
  },
  {
    icon: Wallet,
    label: "회계",
    path: RouterUrl.회계.결산,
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
  {
    icon: Trash2,
    label: "휴지통",
    path: RouterUrl.휴지통,
    allowedRoles: GeneralAndAbove,
  },
  {
    icon: History,
    label: "변경 이력",
    path: RouterUrl.변경이력,
    allowedRoles: ManagerAndAbove,
  },
];

/** 앱을 연 시각 기준 메뉴. 연도가 바뀌는 순간까지 정확할 필요는 없다 */
export const menuItems: MenuItem[] = buildMenuItems();

export const canSee = (
  item: { allowedRoles?: string[] },
  role: string | null | undefined,
) => !item.allowedRoles || (!!role && item.allowedRoles.includes(role));

/** 이 역할이 볼 수 있는 자식. 자식에 규칙이 없으면 부모 규칙을 따른다 */
export const visibleChildren = (
  item: { allowedRoles?: string[]; children?: MenuChild[] },
  role: string | null | undefined,
): MenuChild[] =>
  (item.children ?? []).filter((child) =>
    canSee(child.allowedRoles ? child : item, role),
  );

/** 항목과 그 아래 모든 단계의 경로 */
const allPaths = (item: { path: string; children?: MenuChild[] }): string[] => [
  item.path,
  ...(item.children ?? []).flatMap(allPaths),
];

const matches = (pathname: string, path: string) =>
  path === "/"
    ? pathname === "/"
    : pathname === path || pathname.startsWith(`${path}/`);

/**
 * 지금 경로에 해당하는 메뉴 경로 하나.
 *
 * 가장 길게 일치하는 것을 고른다 — `/ads/stats` 에서는 `/ads`(상품 관리)가
 * 아니라 `/ads/stats`(성과)만 켜져야 하고, `/training/12` 처럼 메뉴에 없는
 * 상세 화면은 가장 가까운 목록(`/training`)이, `/news/2026/3` 은 `2026년` 이 켜진다.
 */
export const findActivePath = (
  pathname: string,
  items: MenuItem[],
): string | null =>
  items
    .flatMap(allPaths)
    .filter((path) => matches(pathname, path))
    .sort((a, b) => b.length - a.length)[0] ?? null;

/** 항목 또는 그 아래 어느 단계든 지금 경로인가 */
export const containsPath = (
  item: { path: string; children?: MenuChild[] },
  activePath: string | null,
) => activePath !== null && allPaths(item).includes(activePath);

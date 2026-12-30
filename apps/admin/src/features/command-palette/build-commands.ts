import type { Command } from "@packages/jds/interactions";

import { RouterUrl } from "@/app/routers/router-url";
import {
  canSee,
  GeneralAndAbove,
  menuItems,
  StaffAndAbove,
  visibleChildren,
} from "@/components/admin/Main/menu";
import { getUserLabel } from "@/features/user/utils/get-user-label";
import { getUserRole } from "@/features/user/utils/get-user-role";

/** 팔레트가 찾는 회원 — 목록 API 응답에서 쓰는 필드만 */
export type PaletteUser = {
  id: number;
  role: Parameters<typeof getUserRole>[0];
  email?: string | null;
  additionalInfo?: { name?: string | null; generation?: number | null } | null;
};

/**
 * 관리자 커맨드 팔레트의 명령. id 가 곧 이동할 경로다.
 * 메뉴와 같은 역할 규칙을 따른다 — 권한이 없는 페이지로 보내는 명령은 만들지 않는다.
 */
export const buildAdminCommands = ({
  role,
  users = [],
  year = new Date().getFullYear(),
}: {
  role: string | null | undefined;
  users?: readonly PaletteUser[];
  year?: number;
}): Command[] => {
  // 2단계 메뉴는 자식 하나하나가 명령이 된다 ("지호지 · 갤러리").
  // 부모 경로는 첫 자식과 같으므로 따로 넣지 않는다.
  // 3단계(지호지 · 연도별 목록 · 2026년)는 중간 단계와 끝 단계 모두 명령이 된다.
  const menuCommands: Command[] = menuItems
    .filter((item) => canSee(item, role))
    .flatMap((item) =>
      item.children
        ? visibleChildren(item, role).flatMap((child) => [
            {
              id: child.path,
              label: `${item.label} · ${child.label}`,
              group: "이동",
            },
            ...visibleChildren(child, role).map((leaf) => ({
              id: leaf.path,
              label: `${item.label} · ${leaf.label}`,
              group: "이동",
            })),
          ])
        : [{ id: item.path, label: item.label, group: "이동" }],
    );

  const go: Command[] = [
    ...menuCommands,
    { id: RouterUrl.마이페이지.루트, label: "마이페이지", group: "이동" },
    {
      id: RouterUrl.마이페이지.비밀번호변경,
      label: "비밀번호 변경",
      group: "이동",
      keywords: ["password"],
    },
  ];

  const write: Command[] = [
    {
      id: RouterUrl.공지사항.작성,
      label: "공지 작성",
      group: "작성",
      keywords: ["새", "글", "notice"],
      allowedRoles: StaffAndAbove,
    },
    {
      id: RouterUrl.훈련일지.작성,
      label: "훈련일지 작성",
      group: "작성",
      keywords: ["새", "글", "training"],
      allowedRoles: GeneralAndAbove,
    },
    {
      id: RouterUrl.뉴스.작성({ year }),
      label: `${year} 지호지 작성`,
      group: "작성",
      keywords: ["새", "글", "뉴스", "news"],
      allowedRoles: GeneralAndAbove,
    },
    {
      id: RouterUrl.회계.작성,
      label: "회계 기록 작성",
      group: "작성",
      keywords: ["새", "수입", "지출", "영수증", "accounting"],
      allowedRoles: StaffAndAbove,
    },
    {
      id: RouterUrl.회계.가져오기,
      label: "거래내역 가져오기",
      group: "작성",
      keywords: ["회계", "은행", "카카오뱅크", "엑셀", "import"],
      allowedRoles: StaffAndAbove,
    },
  ]
    .filter((command) => canSee(command, role))
    .map(({ allowedRoles: _, ...command }) => command);

  // 회원 상세는 회원 메뉴를 볼 수 있는 역할만
  const members: Command[] = canSee({ allowedRoles: StaffAndAbove }, role)
    ? users.map((user) => {
        return {
          id: RouterUrl.회원.상세({ id: user.id }),
          label: getUserLabel(user),
          hint: getUserRole(user.role),
          keywords: [user.email ?? "", String(user.id)],
          group: "회원",
        };
      })
    : [];

  // 메뉴의 "작성" 자식과 작성 명령이 같은 경로를 가리킨다. 팔레트 id 는 겹치면
  // 안 되므로, 검색어(keywords)가 붙은 작성 명령 쪽을 남긴다.
  const writeIds = new Set(write.map((command) => command.id));

  return [
    ...go.filter((command) => !writeIds.has(command.id)),
    ...write,
    ...members,
  ];
};

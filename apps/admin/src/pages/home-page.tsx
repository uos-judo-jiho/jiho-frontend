import SkeletonItem from "@/components/common/Skeletons/SkeletonItem";
import { RequestUpdradeButton } from "@/features/user/ui/request-updrade-button";
import { WaitedApproval } from "@/features/user/ui/waited-approval-card";
import { WaitedRole } from "@/features/user/ui/waited-role-card";
import { RouterUrl } from "@/app/routers/router-url";
import { GeneralAndAbove, StaffAndAbove } from "@/shared/auth/roles";
import { v2Admin } from "@packages/api";
import { Link } from "@tanstack/react-router";
import { Bell, BookOpen, Wallet } from "lucide-react";
import { Suspense } from "react";

export const HomePage = () => {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<SkeletonItem className="h-20 w-full" />}>
        <CommonSection />
      </Suspense>
      <QuickActions />
      <Inner />
    </div>
  );
};

/** 자주 하는 일을 메뉴를 거치지 않고 시작한다 */
const QUICK_ACTIONS = [
  {
    to: RouterUrl.훈련일지.작성,
    label: "훈련일지 쓰기",
    icon: BookOpen,
    allowedRoles: GeneralAndAbove,
  },
  {
    to: RouterUrl.회계.작성,
    label: "회계 기록 쓰기",
    icon: Wallet,
    allowedRoles: StaffAndAbove,
  },
  {
    to: RouterUrl.공지사항.작성,
    label: "공지 쓰기",
    icon: Bell,
    allowedRoles: StaffAndAbove,
  },
];

const QuickActions = () => {
  const { data: role } = v2Admin.useGetMyProfileSuspense({
    query: { retry: false, select: (data) => data.data.user.role },
    axios: { withCredentials: true },
  });
  const actions = QUICK_ACTIONS.filter(
    ({ allowedRoles }) => role && allowedRoles.includes(role),
  );

  return (
    actions.length > 0 && (
      <nav aria-label="바로 하기" className="grid gap-2 sm:grid-cols-3">
        {actions.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 font-medium outline-none hover:border-neutral-400 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <Icon aria-hidden className="size-5 text-neutral-500" />
            {label}
          </Link>
        ))}
      </nav>
    )
  );
};

const Inner = () => {
  const { data: userRole } = v2Admin.useGetMyProfileSuspense({
    query: { retry: false, select: (data) => data.data.user.role },
    axios: { withCredentials: true },
  });

  const canManageMembers =
    userRole && ["root", "president", "manager", "staff"].includes(userRole);

  if (!canManageMembers) {
    return (
      <Suspense fallback={<SkeletonItem className="h-20 w-full" />}>
        <UnauthorizedSection />
      </Suspense>
    );
  }

  return <AdminSection />;
};

const UnauthorizedSection = () => {
  const { data: meData } = v2Admin.useGetMyProfileSuspense({
    query: { retry: false, select: (data) => data.data },
    axios: { withCredentials: true },
  });

  const hasPendingUpgradeRequest =
    meData?.user.pendingUpgradeRequest?.status === "pending";
  return (
    <div>
      {meData.user.role === "etc" && hasPendingUpgradeRequest === false ? (
        <div className="flex flex-row gap-2 items-center">
          <p className="text-sm text-neutral-900">
            유도부 회원이신가요? 관리자에게 등급 업그레이드를 요청하시면 더
            다양한 기능을 이용하실 수 있어요.
          </p>
          <RequestUpdradeButton />
        </div>
      ) : null}
      {hasPendingUpgradeRequest === true && (
        <div className="flex flex-row gap-2 items-center">
          <p className="text-sm text-yellow-600">
            등급 업그레이드 요청이 관리자 승인 대기 중이에요.
          </p>
        </div>
      )}
    </div>
  );
};

const CommonSection = () => {
  const { data: meData } = v2Admin.useGetMyProfileSuspense({
    query: { retry: false, select: (data) => data.data },
    axios: { withCredentials: true },
  });

  const isGraduate = meData.user.role === "graduate";

  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-xl font-bold">
        안녕하세요, {meData.user.additionalInfo?.name ?? meData.user.email}님
      </h1>
      {isGraduate
        ? "졸업생을 위한 기능은 준비 중이에요. 문의사항은 34기 김영민에게 연락주세요!"
        : null}
    </div>
  );
};

const AdminSection = () => {
  return (
    <div className="flex flex-col gap-6">
      <Suspense>
        <Section title="가입 승인 대기">
          <WaitedApproval />
        </Section>
      </Suspense>
      <Suspense>
        <Section title="등급 업그레이드 대기">
          <WaitedRole />
        </Section>
      </Suspense>
    </div>
  );
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </div>
  );
};

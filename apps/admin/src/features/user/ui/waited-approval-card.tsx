import { extractMessage } from "@/shared/lib/extract-message";
import { RouterUrl } from "@/app/routers/router-url";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { v2Admin } from "@packages/api";
import { v2AdminModel } from "@packages/api/model";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { format } from "date-fns";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { LinkOnApproval, matchesFor, useRoster } from "@/features/roster";
import { getApprovalStatus } from "../utils/get-approval-status";

type WaitedApprovalProps = {
  showAll?: boolean;
};

export const WaitedApproval = ({ showAll = false }: WaitedApprovalProps) => {
  const { data: approvalData } = v2Admin.useListPendingAdminsSuspense({
    query: {
      select: (data) =>
        data.data.admins.filter((admin) => admin.status === "pending"),
    },
    axios: { withCredentials: true },
  });

  if (approvalData.length === 0) {
    return <p>현재 가입 승인 대기 중인 회원이 없어요.</p>;
  }

  return (
    <div>
      <div className="text-sm flex gap-2 items-center">
        <p className="text-neutral-600">
          현재 승인 대기 중인 회원이 {approvalData.length}명 있어요.
        </p>
        {showAll === false ? (
          <Link
            to={RouterUrl.회원.목록}
            className="text-grey-600 hover:underline inline-block"
          >
            {"전체보기 >"}
          </Link>
        ) : null}
      </div>
      <Card className="mt-4 flex flex-col gap-2 p-2 max-h-[400px] overflow-y-auto divide-y divide-gray-200">
        {(showAll ? approvalData : approvalData.slice(0, 3)).map((admin) => (
          <ApprovalItem admin={admin} key={admin.id} />
        ))}
      </Card>
    </div>
  );
};

const ApprovalItem = ({
  admin,
}: {
  admin: v2AdminModel.ListPendingAdmins200AdminsItem;
}) => {
  const queryClient = useQueryClient();
  const { data: roster } = useRoster();
  const matches = matchesFor(roster, admin.id);
  const [rosterId, setRosterId] = useState<number | null>(null);

  const linkMutation = v2Admin.useLinkRosterMember({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: () => toast.success("지난 출석을 연결했습니다."),
      onError: (error) => {
        toast.error(
          `${extractMessage(error, "지난 출석을 연결하지 못했습니다.")} 부원 명부에서 다시 연결해 주세요.`,
        );
      },
      onSettled: () => queryClient.invalidateQueries(),
    },
  });

  const approvMutation = v2Admin.useApproveAdmin({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: () => {
        toast.success("회원이 승인되었습니다.");
        queryClient.invalidateQueries({
          queryKey: v2Admin.getListPendingAdminsQueryKey(),
        });
      },
      onError: (error) => {
        toast.error(extractMessage(error, "회원 승인에 실패했습니다."));
      },
    },
  });

  const rejectMutation = v2Admin.useRejectAdmin({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: () => {
        toast.success("회원이 거절되었습니다.");
        queryClient.invalidateQueries({
          queryKey: v2Admin.getListPendingAdminsQueryKey(),
        });
      },
      onError: (error) => {
        toast.error(extractMessage(error, "회원 거절에 실패했습니다."));
      },
    },
  });

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col p-2 gap-2 justify-between">
        <div className="flex-1 flex gap-1 items-center">
          <Badge theme="blue">{getApprovalStatus(admin.status)}</Badge>
          <p>{format(admin.createdAt, "yyyy-MM-dd HH:mm")}</p>
        </div>
        <p className="font-semibold">{admin.email}</p>
        <ApprovalProfile admin={admin} />
        <LinkOnApproval
          matches={matches}
          selectedId={rosterId}
          onSelect={setRosterId}
        />
      </div>

      <div className="flex shrink-0 gap-2 px-2 pb-2 sm:pb-0">
        <Button
          disabled={approvMutation.isPending}
          onClick={async () => {
            // 승인되면 이 칸이 사라지므로 mutate 의 콜백이 아니라 기다렸다가 잇는다
            try {
              await approvMutation.mutateAsync({ id: admin.id });
            } catch {
              return;
            }
            if (rosterId !== null) {
              linkMutation.mutate({ rosterId, data: { userId: admin.id } });
            }
          }}
        >
          승인
        </Button>
        <Button
          variant="destructive"
          onClick={() => {
            rejectMutation.mutate({
              id: admin.id,
            });
          }}
        >
          거절
        </Button>
      </div>
    </div>
  );
};

/** 가입 시 입력한 추가정보가 있으면 보여준다(없으면 아무것도 렌더하지 않음). */
const ApprovalProfile = ({
  admin,
}: {
  admin: v2AdminModel.ListPendingAdmins200AdminsItem;
}) => {
  const items: { label: string; value: string }[] = [];
  if (admin.name) items.push({ label: "이름", value: admin.name });
  if (admin.major) items.push({ label: "학과", value: admin.major });
  if (admin.year != null)
    items.push({ label: "기수", value: `${admin.year}기` });
  if (admin.studentId) items.push({ label: "학번", value: admin.studentId });
  if (admin.phoneNumber)
    items.push({ label: "연락처", value: admin.phoneNumber });

  if (items.length === 0) return null;

  return (
    <dl className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-neutral-500">
      {items.map((item) => (
        <div key={item.label} className="flex gap-1">
          <dt className="text-neutral-400">{item.label}</dt>
          <dd className="text-neutral-700">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
};

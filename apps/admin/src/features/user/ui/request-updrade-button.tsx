import { extractMessage } from "@/shared/lib/extract-message";
import { CommonModal } from "@/components/common/Modals";
import { Button } from "@/components/ui/button";
import { v2Admin } from "@packages/api";
import { v2AdminModel } from "@packages/api/model";
import { useQueryClient } from "@tanstack/react-query";
import { overlay } from "overlay-kit";
import { useState } from "react";
import { toast } from "sonner";

export const RequestUpdradeButton = () => {
  const queryClient = useQueryClient();

  const upgradeRequestMutation = v2Admin.useRequestRoleUpgrade({
    axios: { withCredentials: true },
  });

  const handleOpenModal = () => {
    overlay.open(({ isOpen, close }) => {
      return (
        <RequestUpgradeModal
          isOpen={isOpen}
          onClose={close}
          onConfirm={(role) => {
            upgradeRequestMutation.mutate(
              {
                data: { requestedRole: role },
              },
              {
                onSuccess: () => {
                  toast.success("권한 업그레이드 요청이 제출되었습니다.");
                  // me 쿼리를 무효화해 '승인 대기 중' 문구가 즉시 보이도록 갱신
                  queryClient.invalidateQueries({
                    queryKey: v2Admin.getGetMyProfileQueryKey(),
                  });
                  close();
                },
                onError: (error) => {
                  toast.error(
                    extractMessage(
                      error,
                      "권한 업그레이드 요청 제출에 실패했습니다.",
                    ),
                  );
                },
              },
            );
          }}
          isPending={upgradeRequestMutation.isPending}
        />
      );
    });
  };

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={handleOpenModal}
      className="h-7 text-xs"
    >
      권한 요청
    </Button>
  );
};

const RequestUpgradeModal = ({
  isOpen,
  onClose,
  onConfirm,
  isPending,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (role: v2AdminModel.RequestRoleUpgradeBodyRequestedRole) => void;
  isPending: boolean;
}) => {
  const [selectedRole, setSelectedRole] = useState<
    v2AdminModel.RequestRoleUpgradeBodyRequestedRole | ""
  >("");

  const roles: {
    value: v2AdminModel.RequestRoleUpgradeBodyRequestedRole;
    label: string;
  }[] = [
    { value: "general", label: "회원" },
    { value: "graduate", label: "졸업생" },
  ];

  return (
    <CommonModal
      isOpen={isOpen}
      onClose={onClose}
      title="권한 업그레이드 요청"
      description="본인의 역할에 맞는 권한을 선택하여 요청해주세요. 관리자 승인 후 반영됩니다."
      footer={
        <div className="flex gap-2 w-full">
          <Button variant="outline" onClick={onClose} className="flex-1">
            취소
          </Button>
          <Button
            onClick={() => selectedRole && onConfirm(selectedRole)}
            disabled={!selectedRole || isPending}
            className="flex-1"
          >
            {isPending ? "제출 중..." : "요청하기"}
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-2 py-4">
        {roles.map((role) => (
          <button
            key={role.value}
            onClick={() => setSelectedRole(role.value)}
            className={`flex items-center justify-between px-4 py-3 rounded-lg border transition-all ${
              selectedRole === role.value
                ? "border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900"
                : "border-neutral-200 hover:border-neutral-300"
            }`}
          >
            <span className="font-medium text-sm">{role.label}</span>
            {selectedRole === role.value && (
              <div className="size-2 rounded-full bg-neutral-900" />
            )}
          </button>
        ))}
      </div>
    </CommonModal>
  );
};

import { v2Admin } from "@packages/api";
import { useState } from "react";
import { toast } from "sonner";

import { openConfirmDialog } from "@/components/common/Modals";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { extractMessage } from "@/shared/lib/extract-message";

import { createTemporaryPassword } from "../utils/temporary-password";

type ResetPasswordButtonProps = { userId: number; label: string };

/** 비밀번호를 잊은 회원에게 임시 비밀번호를 만들어 준다. 전달은 운영진이 직접 한다 */
export const ResetPasswordButton = ({
  userId,
  label,
}: ResetPasswordButtonProps) => {
  // 이 창에서만 볼 수 있다. 서버에는 알아볼 수 없는 값으로 저장된다
  const [password, setPassword] = useState<string>();
  const reset = v2Admin.useResetAdminUserPassword({
    axios: { withCredentials: true },
  });

  const onReset = async () => {
    const confirmed = await openConfirmDialog({
      title: "비밀번호 초기화",
      description: `${label} 회원의 비밀번호를 임시 비밀번호로 바꿀까요? 지금 비밀번호는 쓸 수 없게 되고, 모든 기기에서 로그아웃됩니다.`,
      confirmText: "초기화",
      destructive: true,
    });
    if (!confirmed) return;

    const newPassword = createTemporaryPassword();
    reset.mutate(
      {
        adminId: userId,
        data: { newPassword, newPasswordConfirm: newPassword },
      },
      {
        onSuccess: () => setPassword(newPassword),
        onError: (error) => {
          toast.error(extractMessage(error, "초기화하지 못했습니다."));
        },
      },
    );
  };

  const onCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("임시 비밀번호를 복사했습니다.");
    } catch {
      toast.error("복사하지 못했습니다. 직접 골라 복사해 주세요.");
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={reset.isPending}
        onClick={onReset}
      >
        {reset.isPending ? "초기화하는 중…" : "비밀번호 초기화"}
      </Button>
      {password && (
        <Dialog open onOpenChange={(open) => !open && setPassword(undefined)}>
          <DialogContent
            className="max-w-sm"
            // 전달하기 전에 실수로 바깥을 눌러 닫지 않게 한다
            onInteractOutside={(event) => event.preventDefault()}
          >
            <DialogHeader>
              <DialogTitle>임시 비밀번호</DialogTitle>
              <DialogDescription className="break-keep">
                {label} 회원에게 직접 전해 주세요. 이 창을 닫으면 다시 볼 수
                없습니다.
              </DialogDescription>
            </DialogHeader>
            <output className="rounded-md bg-neutral-100 px-3 py-3 text-center font-mono text-lg select-all">
              {password}
            </output>
            <Button type="button" onClick={() => onCopy(password)}>
              복사
            </Button>
            <p className="text-sm break-keep text-neutral-500">
              이 비밀번호로 로그인하면 새 비밀번호를 정하는 화면이 먼저
              열립니다.
            </p>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

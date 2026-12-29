import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { v2Admin } from "@packages/api";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

/** 서버와 같은 규칙 (`resetPasswordBodySchema`: 8자 이상 + 숫자 포함). */
const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "비밀번호는 8자 이상이어야 합니다.")
      .regex(/[0-9]/, "숫자를 하나 이상 포함해야 합니다."),
    newPasswordConfirm: z.string().min(1, "비밀번호 확인을 입력해주세요."),
  })
  .refine((values) => values.newPassword === values.newPasswordConfirm, {
    message: "새 비밀번호가 일치하지 않습니다.",
    path: ["newPasswordConfirm"],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

type ResetUserPasswordFormProps = {
  userId: number;
  onClose: () => void;
};

/**
 * 관리자가 다른 회원의 비밀번호를 초기화하는 폼
 * (`PATCH /v2/admin/users/{adminId}/password-reset`).
 *
 * 서버는 운영진 이상(`MANAGER_AND_ABOVE`)에게만, 그중에서도 자기보다 낮은
 * 등급에게만 허용한다. 초기화한 비밀번호를 회원에게 알려 주는 것은 사람의
 * 몫이라 — 메일 발송 같은 것은 없다 — 안내 문구를 같이 둔다.
 */
export const ResetUserPasswordForm = ({
  userId,
  onClose,
}: ResetUserPasswordFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", newPasswordConfirm: "" },
  });

  const resetPasswordMutation = v2Admin.useResetAdminUserPassword({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: () => {
        toast.success(
          "비밀번호를 초기화했습니다. 회원에게 새 비밀번호를 직접 전달해주세요.",
        );
        onClose();
      },
      onError: (error) => {
        console.error("admin password reset failed:", error);
        toast.error(
          error.response?.status === 403
            ? "이 회원의 비밀번호를 초기화할 권한이 없습니다."
            : (error.response?.data?.message ??
                "비밀번호 초기화에 실패했습니다."),
        );
      },
    },
  });

  const onSubmit = (values: ResetPasswordFormValues) => {
    resetPasswordMutation.mutate({
      adminId: userId,
      data: {
        newPassword: values.newPassword,
        newPasswordConfirm: values.newPasswordConfirm,
      },
    });
  };

  return (
    <form className="mt-3 space-y-3" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label
          className="text-xs font-medium text-neutral-500"
          htmlFor="newPassword"
        >
          새 비밀번호
        </label>
        <Input
          id="newPassword"
          type="password"
          autoComplete="new-password"
          placeholder="8자 이상, 숫자 포함"
          {...register("newPassword")}
        />
        {errors.newPassword && (
          <p className="mt-1 text-xs text-red-500">
            {errors.newPassword.message}
          </p>
        )}
      </div>

      <div>
        <label
          className="text-xs font-medium text-neutral-500"
          htmlFor="newPasswordConfirm"
        >
          새 비밀번호 확인
        </label>
        <Input
          id="newPasswordConfirm"
          type="password"
          autoComplete="new-password"
          placeholder="새 비밀번호를 다시 입력하세요"
          {...register("newPasswordConfirm")}
        />
        {errors.newPasswordConfirm && (
          <p className="mt-1 text-xs text-red-500">
            {errors.newPasswordConfirm.message}
          </p>
        )}
      </div>

      <p className="text-xs text-neutral-400">
        초기화한 비밀번호는 회원에게 따로 알려 주어야 합니다. 메일이나 문자로
        자동 발송되지 않습니다.
      </p>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={resetPasswordMutation.isPending}
        >
          취소
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={resetPasswordMutation.isPending}
        >
          {resetPasswordMutation.isPending ? "초기화 중..." : "초기화"}
        </Button>
      </div>
    </form>
  );
};

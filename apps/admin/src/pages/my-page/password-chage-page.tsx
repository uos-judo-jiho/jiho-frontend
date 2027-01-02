import { extractMessage } from "@/shared/lib/extract-message";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { v2Admin } from "@packages/api";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "현재 비밀번호를 입력해주세요."),
    newPassword: z
      .string()
      .min(8, "비밀번호는 8자 이상이어야 합니다.")
      .regex(/[0-9]/, "숫자를 하나 이상 포함해야 합니다."),
    confirmPassword: z.string().min(1, "비밀번호 확인을 입력해주세요."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "새 비밀번호가 일치하지 않습니다.",
    path: ["confirmPassword"],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

export const PasswordChangePage = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const changePasswordMutation = v2Admin.useChangeMyPassword({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: () => {
        toast.success("비밀번호를 바꿨습니다. 다른 기기에서는 로그아웃됩니다.");
        reset();
      },
      onError: (error) => {
        toast.error(extractMessage(error, "비밀번호 변경에 실패했습니다."));
      },
    },
  });

  const onSubmit = (values: PasswordFormValues) => {
    changePasswordMutation.mutate({
      data: {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        newPasswordConfirm: values.confirmPassword,
      },
    });
  };

  return (
    <div className="flex max-w-md flex-col gap-6">
      <PageHeader
        title="비밀번호 변경"
        description="바꾸면 이 브라우저를 뺀 모든 기기에서 로그아웃됩니다."
      />
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col items-start gap-4"
      >
        <div className="w-full space-y-2">
          <label htmlFor="currentPassword" className="text-sm font-medium">
            현재 비밀번호
          </label>
          <Input
            type="password"
            placeholder="현재 비밀번호를 입력하세요"
            id="currentPassword"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.currentPassword)}
            {...register("currentPassword")}
          />
          {errors.currentPassword && (
            <p className="text-sm text-red-600">
              {errors.currentPassword.message}
            </p>
          )}
        </div>
        <div className="w-full space-y-2">
          <label htmlFor="newPassword" className="text-sm font-medium">
            새 비밀번호
          </label>
          <Input
            type="password"
            placeholder="새 비밀번호 (8자 이상, 숫자 포함)"
            id="newPassword"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.newPassword)}
            {...register("newPassword")}
          />
          {errors.newPassword && (
            <p className="text-sm text-red-600">{errors.newPassword.message}</p>
          )}
        </div>
        <div className="w-full space-y-2">
          <label htmlFor="confirmPassword" className="text-sm font-medium">
            새 비밀번호 확인
          </label>
          <Input
            type="password"
            placeholder="새 비밀번호를 다시 입력하세요"
            id="confirmPassword"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p className="text-sm text-red-600">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
        <Button type="submit" disabled={changePasswordMutation.isPending}>
          {changePasswordMutation.isPending ? "변경 중…" : "비밀번호 변경하기"}
        </Button>
      </form>
    </div>
  );
};

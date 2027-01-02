import { extractMessage } from "@/shared/lib/extract-message";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Input } from "@/components/ui/input";
import { RouterUrl } from "@/app/routers/router-url";
import { zodResolver } from "@hookform/resolvers/zod";
import { v2Admin } from "@packages/api";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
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
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "지금 쓰는 비밀번호와 다르게 정해주세요.",
    path: ["newPassword"],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

export const PasswordChangePage = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: isTemporary } = v2Admin.useGetMyProfileSuspense({
    axios: { withCredentials: true },
    query: { select: ({ data }) => data.user.mustChangePassword },
  });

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
      onSuccess: async () => {
        toast.success("비밀번호를 바꿨습니다. 다른 기기에서는 로그아웃됩니다.");
        reset();
        if (!isTemporary) return;
        // 라우트가 캐시의 내 정보로 판단하므로, 새로 받은 뒤에 옮겨야 되돌아오지 않는다
        await queryClient.refetchQueries({
          queryKey: v2Admin.getGetMyProfileQueryKey(),
        });
        await navigate({ to: RouterUrl.홈 });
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
        title={isTemporary ? "새 비밀번호 정하기" : "비밀번호 변경"}
        description={
          isTemporary
            ? "지금은 운영진이 만든 임시 비밀번호입니다. 새 비밀번호를 정하면 다른 메뉴를 쓸 수 있습니다."
            : "바꾸면 이 브라우저를 뺀 모든 기기에서 로그아웃됩니다."
        }
      />
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col items-start gap-4"
      >
        <div className="w-full space-y-2">
          <label htmlFor="currentPassword" className="text-sm font-medium">
            {isTemporary ? "임시 비밀번호" : "현재 비밀번호"}
          </label>
          <Input
            type="password"
            placeholder={
              isTemporary
                ? "전달받은 임시 비밀번호"
                : "현재 비밀번호를 입력하세요"
            }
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

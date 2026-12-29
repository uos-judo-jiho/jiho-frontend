import { openConfirmDialog } from "@/components/common/Modals";
import { RouterUrl } from "@/app/routers/router-url";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { v2Admin } from "@packages/api";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const withdrawSchema = z.object({
  password: z.string().min(1, "현재 비밀번호를 입력해주세요."),
});

type WithdrawFormValues = z.infer<typeof withdrawSchema>;

type WithdrawAccountFormProps = {
  onCancel: () => void;
};

/**
 * 회원 탈퇴 폼 (`DELETE /v2/admin/me`).
 *
 * 서버가 본인 확인용으로 현재 비밀번호를 받고, 탈퇴와 동시에 토큰을 무효화하고
 * 인증 쿠키를 지운다. 그래서 성공 뒤에는 라우터로 이동하지 않고 로그인 화면으로
 * 새로 들어간다 — 쿼리 캐시에 남은 내 정보까지 함께 버려야 한다.
 */
export const WithdrawAccountForm = ({ onCancel }: WithdrawAccountFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<WithdrawFormValues>({
    resolver: zodResolver(withdrawSchema),
    defaultValues: { password: "" },
  });

  const withdrawMutation = v2Admin.useWithdrawMyAccount({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: () => {
        toast.success("탈퇴가 완료되었습니다.");
        window.location.replace(RouterUrl.로그인);
      },
      onError: (error) => {
        console.error("withdraw failed:", error);
        toast.error(
          error.response?.status === 400 || error.response?.status === 403
            ? "비밀번호가 올바르지 않습니다."
            : (error.response?.data?.message ?? "탈퇴에 실패했습니다."),
        );
      },
    },
  });

  const onSubmit = async (values: WithdrawFormValues) => {
    const confirmed = await openConfirmDialog({
      title: "회원 탈퇴",
      description:
        "이메일·비밀번호·연락처·학번·학과가 즉시 파기되며 되돌릴 수 없습니다. 작성한 글과 회계 기록의 작성자 표기를 위해 이름과 기수, 직책 이력은 남습니다.",
      confirmText: "탈퇴",
      destructive: true,
    });

    if (!confirmed) return;

    withdrawMutation.mutate({ data: { password: values.password } });
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label
          className="text-xs font-medium text-neutral-500"
          htmlFor="withdrawPassword"
        >
          현재 비밀번호
        </label>
        <Input
          id="withdrawPassword"
          type="password"
          autoComplete="current-password"
          placeholder="본인 확인을 위해 현재 비밀번호를 입력하세요"
          {...register("password")}
        />
        {errors.password && (
          <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          disabled={withdrawMutation.isPending}
        >
          취소
        </Button>
        <Button
          type="submit"
          variant="destructive"
          size="sm"
          disabled={withdrawMutation.isPending}
        >
          {withdrawMutation.isPending ? "탈퇴 중..." : "탈퇴하기"}
        </Button>
      </div>
    </form>
  );
};

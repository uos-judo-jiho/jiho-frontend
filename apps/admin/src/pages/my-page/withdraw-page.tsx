import { RouterUrl } from "@/app/routers/router-url";
import { PageHeader } from "@/components/layouts/PageHeader";
import { WithdrawForm } from "@/features/user/ui/withdraw-form";

/**
 * 앱 안에서 옮기지 않고 페이지를 새로 연다. 메뉴의 이름과 이미 받아 둔 회원·회계
 * 자료가 메모리에 남아, 새로고침할 때까지 로그인된 것처럼 보이기 때문이다.
 * 뒤로 가기로 돌아오지 않도록 기록도 바꾼다.
 */
const leave = () => window.location.replace(RouterUrl.탈퇴완료);

export const WithdrawPage = () => (
  <div className="flex max-w-md flex-col gap-6">
    <PageHeader
      title="회원 탈퇴"
      description="탈퇴하면 바로 처리되고 되돌릴 수 없습니다."
    />
    <WithdrawForm onDone={leave} />
  </div>
);

import { RouterUrl } from "@/app/routers/router-url";
import { PageHeader } from "@/components/layouts/PageHeader";
import { MyInfo } from "@/features/user/ui/my-info";
import { Link } from "@tanstack/react-router";

export const MyPage = () => {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="마이페이지"
        description="내 계정 정보를 확인하고 관리합니다."
      />
      <div className="grid gap-6">
        <MyInfo />
        <div className="flex flex-col items-start gap-4">
          <Link
            to={RouterUrl.마이페이지.비밀번호변경}
            className="text-sm text-neutral-600 hover:underline"
          >
            비밀번호 변경
          </Link>
          <Link
            to={RouterUrl.마이페이지.탈퇴}
            className="text-sm text-neutral-400 hover:underline"
          >
            회원 탈퇴
          </Link>
        </div>
      </div>
    </div>
  );
};

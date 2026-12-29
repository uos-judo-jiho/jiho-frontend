import { RouterUrl } from "@/app/routers/router-url";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MyInfo } from "@/features/user/ui/my-info";
import { WithdrawAccountForm } from "@/features/user/ui/withdraw-account-form";
import { Link } from "@tanstack/react-router";
import { User } from "lucide-react";
import { useState } from "react";

export const MyPage = () => {
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        icon={User}
        title="마이페이지"
        description="내 계정 정보를 확인하고 관리합니다."
      />
      <div className="grid gap-6">
        <MyInfo />
        <div>
          <Link
            to={RouterUrl.마이페이지.비밀번호변경}
            className="text-sm text-neutral-600 hover:underline"
          >
            비밀번호 변경
          </Link>
        </div>

        <Card className="border-red-100">
          <CardHeader>
            <CardTitle className="text-lg text-red-600">회원 탈퇴</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-neutral-500">
              탈퇴하면 이메일·비밀번호·연락처·학번·학과가 즉시 파기됩니다.
              작성한 글과 회계 기록의 작성자 표기를 위해 이름과 기수, 직책
              이력은 남습니다. 파기된 이메일은 다시 가입할 때 쓸 수 있습니다.
            </p>
            {isWithdrawing ? (
              <WithdrawAccountForm onCancel={() => setIsWithdrawing(false)} />
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => setIsWithdrawing(true)}
              >
                탈퇴하기
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

import { useState } from "react";

import { PageHeader } from "@/components/layouts/PageHeader";
import { WithdrawForm } from "@/features/user/ui/withdraw-form";

export const WithdrawPage = () => {
  const [isDone, setIsDone] = useState(false);

  if (isDone) {
    return (
      <div className="flex max-w-md flex-col gap-4" role="status">
        <PageHeader
          title="탈퇴했습니다"
          description="계정과 개인정보를 지웠습니다. 그동안 함께해 주셔서 고맙습니다."
        />
        {/* 로그인이 풀렸으므로 앱 안에서 옮기지 않고 나간다 */}
        <a href="https://uosjudo.com" className="text-sm underline">
          지호 홈페이지로 가기
        </a>
      </div>
    );
  }

  return (
    <div className="flex max-w-md flex-col gap-6">
      <PageHeader
        title="회원 탈퇴"
        description="탈퇴하면 바로 처리되고 되돌릴 수 없습니다."
      />
      <WithdrawForm onDone={() => setIsDone(true)} />
    </div>
  );
};

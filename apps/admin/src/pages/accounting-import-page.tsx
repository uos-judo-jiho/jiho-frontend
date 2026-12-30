import { Link, useNavigate } from "@tanstack/react-router";

import { RouterUrl } from "@/app/routers/router-url";
import { StatementImport } from "@/features/accounting";

export const AccountingImportPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6">
      <Link
        to={RouterUrl.회계.결산}
        className="text-sm text-neutral-500 hover:text-neutral-800"
      >
        ← 회계 결산
      </Link>
      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-bold">거래내역 가져오기</h1>
        <p className="text-sm text-neutral-600">
          카카오뱅크 앱에서 받은 거래내역 엑셀을 그대로 올리세요. 먼저 결과를
          보여주고, 확인한 뒤에만 저장합니다. 기간이 겹쳐도 같은 거래는 한 번만
          들어갑니다.
        </p>
      </div>
      <StatementImport onDone={() => navigate({ to: RouterUrl.회계.결산 })} />
    </div>
  );
};

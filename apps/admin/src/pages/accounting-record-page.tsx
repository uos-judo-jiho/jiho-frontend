import { Link, useNavigate } from "@tanstack/react-router";

import { RouterUrl } from "@/app/routers/router-url";
import { RecordForm, useAccountingRecord } from "@/features/accounting";

const BackToList = () => (
  <Link
    to={RouterUrl.회계.결산}
    className="text-sm text-neutral-500 hover:text-neutral-800"
  >
    ← 회계 결산
  </Link>
);

const useToList = () => {
  const navigate = useNavigate();
  return () => navigate({ to: RouterUrl.회계.결산 });
};

/** 새 기록 — 저장하면 결산 화면으로 돌아간다 */
export const AccountingRecordNewPage = () => {
  const toList = useToList();

  return (
    <div className="flex flex-col gap-6">
      <BackToList />
      <h1 className="text-xl font-bold">회계 기록 작성</h1>
      <RecordForm onDone={toList} onCancel={toList} />
    </div>
  );
};

export const AccountingRecordEditPage = ({
  recordId,
  canSeeHistory,
}: {
  recordId: number;
  /** 변경 이력은 운영진 이상만 본다 */
  canSeeHistory: boolean;
}) => {
  const toList = useToList();
  const { data: record, isLoading } = useAccountingRecord(recordId);

  return (
    <div className="flex flex-col gap-6">
      <BackToList />
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-xl font-bold">회계 기록 수정</h1>
        {canSeeHistory && (
          <Link
            to="/audit-logs"
            search={{ targetType: "ACCOUNTING", targetId: recordId }}
            className="text-sm text-neutral-500 underline hover:text-neutral-800"
          >
            이 기록의 변경 이력
          </Link>
        )}
      </div>
      {isLoading ? (
        <p className="text-sm text-neutral-500">불러오는 중…</p>
      ) : !record ? (
        <p className="text-sm text-red-600">
          기록을 불러오지 못했습니다. 이미 삭제됐을 수 있습니다.
        </p>
      ) : (
        <RecordForm
          key={record.id}
          record={record}
          onDone={toList}
          onCancel={toList}
        />
      )}
    </div>
  );
};

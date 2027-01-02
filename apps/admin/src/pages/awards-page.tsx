import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  AwardForm,
  AwardList,
  AwardReorder,
  EMPTY_AWARD,
  useAwards,
  useCreateAward,
} from "@/features/award";

/** 홈과 소개 화면에 나오는 수상내역 */
export const AwardsPage = () => {
  const { data: awards, isError } = useAwards();
  const create = useCreateAward();
  const [mode, setMode] = useState<"list" | "create" | "reorder">("list");
  const toList = () => setMode("list");

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold">수상내역</h1>
          <p className="text-sm text-neutral-500">
            사이트에 이 순서대로 보입니다. 새로 등록하면 맨 위에 놓입니다.
          </p>
        </div>
        {awards && mode === "list" && (
          <div className="flex gap-2">
            {awards.length > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setMode("reorder")}
              >
                순서 변경
              </Button>
            )}
            <Button type="button" onClick={() => setMode("create")}>
              <Plus />
              수상 등록
            </Button>
          </div>
        )}
      </div>

      {mode === "create" && (
        <AwardForm
          initial={EMPTY_AWARD}
          submitLabel="등록"
          isSaving={create.isPending}
          onCancel={toList}
          onSubmit={(data) => create.mutate({ data }, { onSuccess: toList })}
        />
      )}

      {awards ? (
        awards.length === 0 ? (
          <p className="text-sm text-neutral-500">
            등록한 수상내역이 없습니다.
          </p>
        ) : mode === "reorder" ? (
          <AwardReorder awards={awards} onDone={toList} />
        ) : (
          <AwardList awards={awards} />
        )
      ) : isError ? (
        <p className="text-sm text-red-600">
          수상내역을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
        </p>
      ) : (
        <p className="text-sm text-neutral-500">불러오는 중…</p>
      )}
    </div>
  );
};

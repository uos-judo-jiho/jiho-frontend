import { useState } from "react";

import { openConfirmDialog } from "@/components/common/Modals";
import { Button } from "@/components/ui/button";

import { type Award, useDeleteAward, useUpdateAward } from "../api";
import { awardSummary } from "../model/award";
import { AwardForm } from "./award-form";

export const AwardList = ({ awards }: { awards: Award[] }) => {
  const [editingId, setEditingId] = useState<number | null>(null);
  const update = useUpdateAward();
  const remove = useDeleteAward();

  const confirmRemove = async ({ id, title }: Award) => {
    const confirmed = await openConfirmDialog({
      title: "수상내역 삭제",
      description: `"${title}"을(를) 삭제할까요? 삭제한 뒤에는 되돌릴 수 없습니다.`,
      confirmText: "삭제",
      destructive: true,
    });
    if (confirmed) remove.mutate({ awardId: id });
  };

  return (
    <ul className="divide-y divide-gray-200 border-y border-gray-200">
      {awards.map((award) =>
        award.id === editingId ? (
          <li key={award.id} className="py-3">
            <AwardForm
              initial={award}
              submitLabel="저장"
              isSaving={update.isPending}
              onCancel={() => setEditingId(null)}
              onSubmit={({
                title,
                gold,
                silver,
                bronze,
                menGroup,
                womenGroup,
                group,
              }) =>
                update.mutate(
                  {
                    awardId: award.id,
                    data: {
                      title,
                      gold,
                      silver,
                      bronze,
                      menGroup,
                      womenGroup,
                      group,
                    },
                  },
                  { onSuccess: () => setEditingId(null) },
                )
              }
            />
          </li>
        ) : (
          <li key={award.id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-medium break-keep">{award.title}</p>
              <p className="text-sm text-neutral-500">
                {awardSummary(award) || "메달 기록 없음"}
              </p>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                aria-label={`${award.title} 수정`}
                onClick={() => setEditingId(award.id)}
              >
                수정
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-red-600 hover:text-red-700"
                aria-label={`${award.title} 삭제`}
                disabled={remove.isPending}
                onClick={() => confirmRemove(award)}
              >
                삭제
              </Button>
            </div>
          </li>
        ),
      )}
    </ul>
  );
};

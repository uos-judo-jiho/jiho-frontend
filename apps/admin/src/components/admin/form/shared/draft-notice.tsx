import { Button } from "@/components/ui/button";

import type { ArticleFormController } from "./use-article-form";

/** "1월 1일 04:30" */
const formatSavedAt = (savedAt: number) =>
  new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(savedAt);

/** 쓰던 글을 불러왔을 때만 보이는 안내 */
export const DraftNotice = ({
  form: { restoredAt, discardDraft },
}: {
  form: ArticleFormController;
}) =>
  restoredAt !== undefined && (
    <div
      role="status"
      className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md bg-gray-100 px-4 py-3 text-sm"
    >
      <span>{formatSavedAt(restoredAt)}에 쓰던 글을 불러왔습니다.</span>
      <Button type="button" variant="outline" size="sm" onClick={discardDraft}>
        새로 쓰기
      </Button>
    </div>
  );

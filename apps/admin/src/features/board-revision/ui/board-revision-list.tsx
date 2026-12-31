import { format } from "date-fns";

import { Button } from "@/components/ui/button";

import type { BoardRevision } from "../api";
import {
  type BoardContent,
  describeContentChanges,
  imagesOnlyIn,
} from "../model/changes";

type BoardRevisionListProps = {
  /** 최근에 고친 것부터 */
  revisions: BoardRevision[];
  current: BoardContent;
  /** 되돌리는 중인 이력 */
  restoringId?: number;
  onRestore: (revision: BoardRevision) => void;
};

export const editedAtLabel = ({ editedAt }: Pick<BoardRevision, "editedAt">) =>
  format(new Date(editedAt), "yyyy.MM.dd HH:mm");

export const BoardRevisionList = ({
  revisions,
  current,
  restoringId,
  onRestore,
}: BoardRevisionListProps) => (
  <ol className="flex flex-col divide-y border-y">
    {revisions.map((revision, index) => (
      <BoardRevisionItem
        key={revision.id}
        revision={revision}
        // 이력은 고치기 직전의 내용이라, 고친 결과는 바로 다음 이력이나 지금 글이다
        after={revisions[index - 1] ?? current}
        restoring={restoringId === revision.id}
        disabled={restoringId !== undefined}
        onRestore={() => onRestore(revision)}
      />
    ))}
  </ol>
);

const BoardRevisionItem = ({
  revision,
  after,
  restoring,
  disabled,
  onRestore,
}: {
  revision: BoardRevision;
  after: BoardContent;
  restoring: boolean;
  disabled: boolean;
  onRestore: () => void;
}) => {
  const removedImages = imagesOnlyIn(revision, after);

  return (
    <li className="flex flex-col gap-3 py-4">
      <p className="text-sm">
        <time dateTime={revision.editedAt} className="font-semibold">
          {editedAtLabel(revision)}
        </time>{" "}
        {revision.editedBy?.name ?? "탈퇴한 회원"}님이 고침
      </p>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {describeContentChanges(revision, after).map((change) => (
          <div key={change.label} className="contents">
            <dt className="whitespace-nowrap text-neutral-500">
              {change.label}
            </dt>
            <dd className="[overflow-wrap:anywhere]">
              <del className="text-neutral-500">{change.before}</del>
              <span aria-hidden className="mx-1.5 text-neutral-400">
                →
              </span>
              {change.after}
            </dd>
          </div>
        ))}
      </dl>

      {removedImages.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="뺀 사진">
          {removedImages.map(({ originSrc, smallSrc }) => (
            <li key={originSrc}>
              <img
                src={smallSrc ?? originSrc}
                alt=""
                loading="lazy"
                className="size-16 rounded-md bg-neutral-100 object-cover"
              />
            </li>
          ))}
        </ul>
      )}

      {revision.description !== after.description && (
        <details className="text-sm">
          <summary className="cursor-pointer text-neutral-600">
            고치기 전 본문 보기
          </summary>
          <p className="mt-2 max-h-80 overflow-y-auto rounded-md bg-neutral-100 p-3 whitespace-pre-wrap [overflow-wrap:anywhere]">
            {revision.description || "없음"}
          </p>
        </details>
      )}

      <Button
        type="button"
        variant="outline"
        className="self-start"
        disabled={disabled}
        onClick={onRestore}
      >
        {restoring ? "되돌리는 중…" : "고치기 전으로 되돌리기"}
      </Button>
    </li>
  );
};

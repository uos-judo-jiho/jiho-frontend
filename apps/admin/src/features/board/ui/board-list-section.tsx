import type { v2AdminModel } from "@packages/api/model";
import { useState } from "react";

import { useBoardPage } from "../api";
import { BoardList } from "./board-list";
import { BoardPagination } from "./board-pagination";

type BoardListSectionProps = {
  type: v2AdminModel.ListAdminBoardsType;
  year?: number;
  toHref: (id: number) => string;
  /** 글이 하나도 없을 때 */
  emptyText: string;
};

/** 게시판 하나의 목록과 쪽 이동. 불러오는 중·실패·빈 목록까지 맡는다 */
export const BoardListSection = ({
  type,
  year,
  toHref,
  emptyText,
}: BoardListSectionProps) => {
  const [page, setPage] = useState(0);
  const { data, isError } = useBoardPage({ type, year, page });

  if (!data) {
    return isError ? (
      <p className="text-sm text-red-600">
        글을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
      </p>
    ) : (
      <p className="text-sm text-neutral-500">불러오는 중…</p>
    );
  }
  if (data.total === 0) {
    return <p className="text-sm text-neutral-500">{emptyText}</p>;
  }

  return (
    <div>
      <BoardList boards={data.items} toHref={toHref} />
      <BoardPagination page={page} total={data.total} onChange={setPage} />
    </div>
  );
};

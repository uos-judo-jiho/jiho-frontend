import { getRouteApi } from "@tanstack/react-router";

import {
  BoardSearchBox,
  BoardSearchResults,
  LoadMoreButton,
  useBoardList,
} from "@/features/content";
import { NoticeList } from "@/features/notice";
import { PageHeader } from "@/shared/ui/page-header";
import { PageShell } from "@/widgets/page-shell";

const routeApi = getRouteApi("/notice/");

export const NoticeIndexPage = () => {
  const { q } = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  return (
    <PageShell>
      <div className="flex flex-col gap-12">
        <PageHeader
          eyebrow="Notice"
          title="공지사항"
          description="부 운영과 행사에 관한 안내입니다."
          action={
            <BoardSearchBox
              label="공지사항"
              q={q}
              onSearch={(next) => navigate({ search: { q: next } })}
            />
          }
        />
        {q ? <BoardSearchResults type="notice" q={q} /> : <AllNotices />}
      </div>
    </PageShell>
  );
};

const AllNotices = () => {
  const { items, hasMore, isLoadingMore, loadMore } = useBoardList({
    type: "notice",
  });

  return (
    <>
      <NoticeList notices={items} />
      {hasMore && (
        <LoadMoreButton onClick={loadMore} loading={isLoadingMore}>
          공지사항 더 보기
        </LoadMoreButton>
      )}
    </>
  );
};

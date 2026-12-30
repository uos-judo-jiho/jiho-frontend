import { getRouteApi } from "@tanstack/react-router";

import {
  BoardSearchBox,
  BoardSearchResults,
  LoadMoreButton,
  useBoardList,
} from "@/features/content";
import { TrainingGrid } from "@/features/training";
import { PageHeader } from "@/shared/ui/page-header";
import { PageShell } from "@/widgets/page-shell";

const routeApi = getRouteApi("/photo/");

/**
 * 훈련일지 목록.
 *
 * 예전에는 전체를 한 번에 받아 화면에서 날짜순으로 정렬했다. 이제 서버가
 * 최신순으로 페이지 단위로 주므로(api#41) 정렬은 필요 없고, 뒷 페이지는
 * "더 보기"로 이어 붙인다.
 */
export const TrainingIndexPage = () => {
  const { q } = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  return (
    <PageShell>
      <div className="flex flex-col gap-12">
        <PageHeader
          eyebrow="Training"
          title="훈련일지"
          description="정규 운동과 교류전 등 훈련기록을 남깁니다."
          action={
            <BoardSearchBox
              label="훈련일지"
              q={q}
              onSearch={(next) => navigate({ search: { q: next } })}
            />
          }
        />
        {q ? <BoardSearchResults type="training" q={q} /> : <AllTrainings />}
      </div>
    </PageShell>
  );
};

const AllTrainings = () => {
  const { items, hasMore, isLoadingMore, loadMore } = useBoardList({
    type: "training",
  });

  return (
    <>
      <TrainingGrid trainings={items} />
      {hasMore && (
        <LoadMoreButton onClick={loadMore} loading={isLoadingMore}>
          훈련일지 더 보기
        </LoadMoreButton>
      )}
    </>
  );
};

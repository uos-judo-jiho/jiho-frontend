import { Link, useNavigate } from "@tanstack/react-router";

import { RouterUrl } from "@/app/routers/router-url";
import { Button } from "@/components/ui/button";
import { AdProductTable, useAdProducts } from "@/features/ads";

/**
 * 제휴 광고(쿠팡 파트너스) 상품 목록. root 전용 화면이다.
 *
 * 수수료 수익과 표시 의무가 걸린 데이터라 게시글 작성 권한과 같은 선에 두지
 * 않는다. 라우트의 `requireRole` 과 서버의 `ROLES.ROOT_ONLY` 가 같은 조건으로
 * 두 번 막는다. 등록·수정은 각자의 화면(`/ads/new`, `/ads/:id`)에서 한다.
 */
export const AdsPage = () => {
  const { data: products, isLoading, isError } = useAdProducts();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold">제휴 광고 상품</h1>
          <Button asChild>
            <Link to={RouterUrl.제휴광고.등록}>새 상품 등록</Link>
          </Button>
        </div>
        <p className="text-sm text-neutral-600">
          사이트의 광고 구좌(글 상세 하단, 유도 기술 페이지 하단)에 보이는 쿠팡
          파트너스 상품을 관리합니다. 등록된 상품이 없으면 사이트에 광고 구좌가
          나타나지 않습니다.
        </p>
        <p className="text-xs text-neutral-500">
          링크가 죽었으면 삭제보다 <b>노출 중단</b>을 쓰세요 — 개별 노출·클릭
          기록이 그대로 남습니다. 삭제하면 날짜·구좌·상품별 합계 통계만 남고
          개별 기록은 사라집니다.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        {isLoading && <p className="text-sm text-neutral-500">불러오는 중…</p>}
        {isError && (
          <p className="text-sm text-red-600">
            광고 상품을 불러오지 못했습니다. 권한(root)과 로그인 상태를 확인해
            주세요.
          </p>
        )}
        {products && (
          <AdProductTable
            products={products}
            onEdit={(product) =>
              navigate({ to: RouterUrl.제휴광고.수정({ id: product.id }) })
            }
          />
        )}
      </section>
    </div>
  );
};

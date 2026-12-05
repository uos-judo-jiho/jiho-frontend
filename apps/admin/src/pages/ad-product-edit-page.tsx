import { Link, useNavigate } from "@tanstack/react-router";

import { RouterUrl } from "@/app/routers/router-url";
import { AdProductForm, useAdProducts } from "@/features/ads";

/** 등록 화면에서 운영진이 먼저 읽어야 할 규칙 */
const AdProductRules = () => (
  <ul className="list-disc pl-5 text-xs text-neutral-500">
    <li>상품 링크는 쿠팡 파트너스의 '블로그용 링크'만 등록됩니다.</li>
    <li>
      상품명에 가격·할인율을 넣지 않습니다. 쿠팡 가격은 실시간으로 바뀌어서 적어
      두는 것 자체가 정책 위반 소지가 있습니다.
    </li>
    <li>
      체중 감량 보조제, 주류·도박, 효능 표현이 필요한 의약외품은 올리지
      않습니다.
    </li>
  </ul>
);

const BackToList = () => (
  <Link
    to={RouterUrl.제휴광고.상품}
    className="text-sm text-neutral-500 hover:text-neutral-800"
  >
    ← 상품 목록
  </Link>
);

/** 새 상품 등록 — 저장하면 목록으로 돌아간다 */
export const AdProductNewPage = () => {
  const navigate = useNavigate();
  const toList = () => navigate({ to: RouterUrl.제휴광고.상품 });

  return (
    <div className="flex flex-col gap-6">
      <BackToList />
      <section className="flex flex-col gap-2">
        <h1 className="text-xl font-bold">새 상품 등록</h1>
        <AdProductRules />
      </section>
      <AdProductForm onDone={toList} onCancel={toList} />
    </div>
  );
};

/**
 * 상품 수정. 관리자 API 에 단건 조회가 없어 목록 쿼리에서 찾는다 — 목록에서
 * 들어오면 이미 캐시에 있어 요청이 더 생기지 않는다.
 */
export const AdProductEditPage = ({ adProductId }: { adProductId: number }) => {
  const navigate = useNavigate();
  const toList = () => navigate({ to: RouterUrl.제휴광고.상품 });
  const { data: products, isLoading, isError } = useAdProducts();
  const product = products?.find((item) => item.id === adProductId);

  return (
    <div className="flex flex-col gap-6">
      <BackToList />
      {isLoading ? (
        <p className="text-sm text-neutral-500">불러오는 중…</p>
      ) : isError ? (
        <p className="text-sm text-red-600">광고 상품을 불러오지 못했습니다.</p>
      ) : !product ? (
        <p className="text-sm text-neutral-500">
          상품을 찾을 수 없습니다. 이미 삭제됐을 수 있습니다.
        </p>
      ) : (
        <>
          <section className="flex flex-col gap-2">
            <h1 className="text-xl font-bold">"{product.name}" 수정</h1>
            <AdProductRules />
          </section>
          <AdProductForm
            key={product.id}
            product={product}
            onDone={toList}
            onCancel={toList}
          />
        </>
      )}
    </div>
  );
};

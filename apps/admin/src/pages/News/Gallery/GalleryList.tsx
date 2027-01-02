import { v2Api } from "@packages/api";

import { PageHeader } from "@/components/layouts/PageHeader";

import { YearGrid } from "../year-grid";

/**
 * 갤러리 연도 선택.
 *
 * 예전에는 연도마다 갤러리를 따로 불러 사진 수를 셌다. 갤러리 목록 엔드포인트가
 * 연도별 사진 수를 한 번에 주므로(api#41) 호출이 하나로 줄었다.
 *
 * 연도 목록 자체는 여전히 상수에서 온다 — 아직 사진이 한 장도 없는 연도에도
 * 새로 올릴 수 있어야 하기 때문이다.
 */
export const GalleryList = () => {
  const { data: imageCountByYear } = v2Api.useListGalleries(
    { limit: 100, perYear: 0 },
    {
      query: {
        select: (response) =>
          new Map(
            response.data.items.map((gallery) => [
              String(gallery.year),
              gallery.imageCount,
            ]),
          ),
      },
    },
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="지호지 갤러리" description="관리할 연도를 고르세요." />
      <YearGrid
        to="/news/$year/gallery"
        describe={(year) => {
          const count = imageCountByYear?.get(year) ?? 0;
          return count > 0 ? `사진 ${count}장` : "사진 없음";
        }}
      />
    </div>
  );
};

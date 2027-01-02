import DetailImageModal from "@/components/common/Modals/DetailImageModal/DetailImageModal";
import SkeletonItem from "@/components/common/Skeletons/SkeletonItem";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Button } from "@/components/ui/button";
import { v2Api } from "@packages/api";
import { Suspense, useState } from "react";
import { Link, useParams } from "@tanstack/react-router";

/** 한 해 사진을 받는 최대 장수 (서버 상한) */
const GALLERY_IMAGE_LIMIT = 200;

const Gallery = () => {
  const { year = "" } = useParams({ strict: false });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`${year}년 갤러리`}
        rightElement={
          <Button asChild>
            <Link to="/news/$year/gallery/write" params={{ year }}>
              사진 고치기
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<SkeletonItem />}>
        <Inner />
      </Suspense>
    </div>
  );
};

const Inner = () => {
  const { year } = useParams({ strict: false });
  // 갤러리는 별도 엔드포인트로 갈라졌다 (api#41)
  const { data: images } = v2Api.useGetGallerySuspense(
    Number(year),
    { limit: GALLERY_IMAGE_LIMIT },
    { query: { select: (response) => response.data.items } },
  );
  return (
    <>
      {images.length > 0 ? (
        <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {images.map((imgSrc, index) => (
            <GalleryImage
              key={`${imgSrc}-${index}`}
              src={imgSrc.originSrc}
              smallSrc={imgSrc.smallSrc}
            />
          ))}
        </div>
      ) : (
        <p className="text-sm text-neutral-500">
          이 해에 올린 사진이 없습니다.
        </p>
      )}
    </>
  );
};

const GalleryImage = ({
  src,
  smallSrc,
}: {
  src: string;
  smallSrc?: string | null;
}) => {
  const [detailIsOpen, setDetailIsOpen] = useState(false);

  return (
    <>
      <button
        key={src}
        className="w-full bg-gray-200 overflow-hidden"
        onClick={() => setDetailIsOpen(true)}
      >
        <img
          src={smallSrc || src}
          alt={`Gallery ${src.split("/").pop()}`}
          className="w-full h-full object-cover"
        />
      </button>

      <DetailImageModal
        image={src}
        title={`갤러리 이미지 ${src.split("/").pop()}`}
        isOpen={detailIsOpen}
        onClose={() => setDetailIsOpen(false)}
      />
    </>
  );
};

export default Gallery;

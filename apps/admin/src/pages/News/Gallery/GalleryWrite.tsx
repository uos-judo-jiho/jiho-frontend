import { useParams } from "@tanstack/react-router";

import NewsGalleryFrom from "@/components/admin/form/NewsGalleryFrom";

const GalleryWrite = () => {
  const { year } = useParams({ strict: false });

  return year ? (
    <NewsGalleryFrom year={year} />
  ) : (
    <p className="text-sm text-red-600">연도 정보가 없습니다.</p>
  );
};

export default GalleryWrite;

import { Link, useParams } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/layouts/PageHeader";
import { Button } from "@/components/ui/button";
import { BoardListSection } from "@/features/board";

const NewsYear = () => {
  const { year = "" } = useParams({ strict: false });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`${year}년 지호지`}
        rightElement={
          <>
            <Button asChild variant="outline">
              <Link to="/news/$year/gallery" params={{ year }}>
                갤러리
              </Link>
            </Button>
            <Button asChild>
              <Link to="/news/$year/write" params={{ year }}>
                <Plus />새 기사
              </Link>
            </Button>
          </>
        }
      />
      {/* 연도를 옮기면 첫 쪽부터 본다 */}
      <BoardListSection
        key={year}
        type="news"
        year={Number(year)}
        toHref={(id) => `/news/${year}/${id}`}
        emptyText="이 해에 쓴 기사가 없습니다."
      />
    </div>
  );
};

export default NewsYear;

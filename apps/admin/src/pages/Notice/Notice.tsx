import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/layouts/PageHeader";
import { Button } from "@/components/ui/button";
import { BoardListSection } from "@/features/board";

const Notice = () => (
  <div className="flex flex-col gap-6">
    <PageHeader
      title="공지"
      rightElement={
        <Button asChild>
          <Link to="/notice/write">
            <Plus />새 공지
          </Link>
        </Button>
      }
    />
    <BoardListSection
      type="notice"
      toHref={(id) => `/notice/${id}`}
      emptyText="아직 쓴 공지가 없습니다."
    />
  </div>
);

export default Notice;

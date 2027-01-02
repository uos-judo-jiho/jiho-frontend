import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/layouts/PageHeader";
import { Button } from "@/components/ui/button";
import { BoardListSection } from "@/features/board";

export const TrainingLogPage = () => (
  <div className="flex flex-col gap-6">
    <PageHeader
      title="훈련일지"
      description="참여 인원을 적으면 출석에 반영됩니다."
      rightElement={
        <Button asChild>
          <Link to="/training/write">
            <Plus />새 훈련일지
          </Link>
        </Button>
      }
    />
    <BoardListSection
      type="training"
      toHref={(id) => `/training/${id}`}
      emptyText="아직 쓴 훈련일지가 없습니다."
    />
  </div>
);

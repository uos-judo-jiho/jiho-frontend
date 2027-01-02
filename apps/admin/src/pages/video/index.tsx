import { extractMessage } from "@/shared/lib/extract-message";
import { RouterUrl } from "@/app/routers/router-url";
import { openConfirmDialog } from "@/components/common/Modals";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Button } from "@/components/ui/button";
import { KebabMenu } from "@/components/ui/kebab-menu";
import { type VideoJobListItem } from "@/features/video/api";
import {
  useDeleteVideoJob,
  useIsRoot,
  useVideoJobs,
} from "@/features/video/hooks";
import { ArrowUpRightFromSquareIcon, ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";

const formatDate = (value: string) =>
  new Date(value).toLocaleString("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export const VideoLabelingPage = () => {
  const { data: jobs, isLoading, isError } = useVideoJobs();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="하이라이트 라벨링"
        description="분석된 영상 하이라이트를 검토하고 라벨을 달아요."
      />

      <Link
        to={RouterUrl.영상.풀페이지.목록}
        title="하이라이트 전체화면으로 이동"
        className={"mb-4 inline-block"}
      >
        <Button>
          <div className="flex items-center gap-4">
            전체화면으로 보기
            <ArrowUpRightFromSquareIcon className="h-5 w-5" />
          </div>
        </Button>
      </Link>
      {isLoading && <p className="text-neutral-500">불러오는 중...</p>}
      {isError && (
        <p className="text-red-600">
          목록을 불러오지 못했어요. 다시 시도해주세요.
        </p>
      )}

      {jobs && jobs.length === 0 && (
        <p className="text-neutral-500">아직 등록된 영상이 없어요.</p>
      )}

      {jobs && jobs.length > 0 && (
        <ul className="flex grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <JobRow key={job.id} job={job} />
          ))}
        </ul>
      )}
    </div>
  );
};

const JobRow = ({ job }: { job: VideoJobListItem }) => {
  const isRoot = useIsRoot();
  const deleteJob = useDeleteVideoJob();

  const handleDelete = async () => {
    const confirmed = await openConfirmDialog({
      title: "영상 삭제",
      description: `'${job.originalFilename}' 영상과 하이라이트·라벨을 모두 삭제할까요? 되돌릴 수 없어요.`,
      confirmText: "삭제",
      destructive: true,
    });
    if (!confirmed) return;
    deleteJob.mutate(
      { jobId: job.id },
      {
        onSuccess: () => toast.success("영상을 삭제했어요."),
        onError: (error) =>
          toast.error(extractMessage(error, "영상 삭제에 실패했어요.")),
      },
    );
  };

  return (
    <li className="flex flex-col gap-2 rounded-xl border bg-white p-4 shadow-sm sm:flex-row sm:items-center ">
      <Link
        to={RouterUrl.영상.상세({ id: job.id })}
        className="flex min-w-0 flex-1 items-center justify-between transition-colors hover:text-neutral-600"
      >
        <div className="flex gap-4 items-center justify-between w-full">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="truncate font-semibold text-neutral-900">
              {job.originalFilename}
            </span>
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-sm text-neutral-600">
                하이라이트 {job.highlightCount}개
              </span>
            </div>
            <span className="text-xs text-neutral-500">
              {formatDate(job.createdAt)}
            </span>
          </div>
          <ChevronRight className="h-5 w-5 text-neutral-600" />
        </div>
      </Link>
      {isRoot && (
        <KebabMenu
          className="self-end sm:self-auto"
          actions={[
            {
              label: deleteJob.isPending ? "삭제 중…" : "영상 삭제",
              onSelect: handleDelete,
              destructive: true,
              disabled: deleteJob.isPending,
            },
          ]}
        />
      )}
    </li>
  );
};

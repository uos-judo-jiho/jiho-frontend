import { Link } from "@tanstack/react-router";
import { format } from "date-fns";

import { openConfirmDialog } from "@/components/common/Modals";
import {
  ApplicationList,
  useApplications,
  useDeleteApplication,
  useRecruitmentForm,
} from "@/features/recruitment";

/** 받은 지원서를 읽는 화면. 결과는 사람이 직접 알린다 */
export const RecruitmentApplicationsPage = ({ formId }: { formId: number }) => {
  const form = useRecruitmentForm(formId);
  const { data, isError } = useApplications(formId);
  const remove = useDeleteApplication(formId);

  const confirmRemove = async (applicationId: string, title: string) => {
    const confirmed = await openConfirmDialog({
      title: "지원서 삭제",
      description: `${title} 님의 지원서를 삭제할까요? 되살릴 수 없습니다.`,
      confirmText: "삭제",
      destructive: true,
    });
    if (confirmed) remove.mutate({ applicationId });
  };

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Link
        to="/recruitment"
        className="text-sm text-neutral-500 hover:text-neutral-800 md:hidden"
      >
        ← 신입 모집
      </Link>

      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold">{form.data?.name ?? ""} 지원서</h1>
        {data && (
          <p className="text-sm text-neutral-500">
            {data.applications.length}명이 지원했습니다.
            {data.deleteAt &&
              ` 부원이 되지 않은 사람의 지원서는 ${format(new Date(data.deleteAt), "yyyy.MM.dd")} 이후 자동으로 삭제됩니다.`}
          </p>
        )}
      </div>

      {data && form.data ? (
        data.applications.length > 0 && (
          <ApplicationList
            formId={formId}
            applications={data.applications}
            fieldTypes={form.data.fieldTypes}
            disabled={remove.isPending}
            onDelete={({ id }, title) => confirmRemove(id, title)}
          />
        )
      ) : isError || form.isError ? (
        <p className="text-sm text-red-600">
          지원서를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
        </p>
      ) : (
        <p className="text-sm text-neutral-500">불러오는 중…</p>
      )}
    </div>
  );
};

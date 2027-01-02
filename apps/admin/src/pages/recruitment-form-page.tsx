import { Link, useNavigate } from "@tanstack/react-router";

import { openConfirmDialog } from "@/components/common/Modals";
import { Button } from "@/components/ui/button";
import {
  RecruitmentFormEditor,
  useDeleteRecruitmentForm,
  useRecruitmentForm,
} from "@/features/recruitment";

/** 한 학기의 모집 이름, 기간, 질문을 정하는 화면 */
export const RecruitmentFormPage = ({ formId }: { formId: number }) => {
  const navigate = useNavigate();
  const { data: form, isError } = useRecruitmentForm(formId);
  const remove = useDeleteRecruitmentForm();

  const confirmRemove = async (name: string) => {
    const confirmed = await openConfirmDialog({
      title: "모집 폼 삭제",
      description: `"${name}" 폼과 질문을 삭제할까요? 되살릴 수 없습니다.`,
      confirmText: "삭제",
      destructive: true,
    });
    if (!confirmed) return;
    remove.mutate(
      { formId },
      {
        // 지운 폼의 고친 내용을 저장할지 묻지 않는다
        onSuccess: () => navigate({ to: "/recruitment", ignoreBlocker: true }),
      },
    );
  };

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Link
        to="/recruitment"
        className="text-sm text-neutral-500 hover:text-neutral-800 md:hidden"
      >
        ← 신입 모집
      </Link>

      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">모집 폼</h1>
        {form && form.applicationCount === 0 && (
          <Button
            type="button"
            variant="ghost"
            className="text-red-600 hover:text-red-700"
            disabled={remove.isPending}
            onClick={() => confirmRemove(form.name)}
          >
            폼 삭제
          </Button>
        )}
      </div>

      {form ? (
        <RecruitmentFormEditor form={form} />
      ) : isError ? (
        <p className="text-sm text-red-600">
          모집 폼을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
        </p>
      ) : (
        <p className="text-sm text-neutral-500">불러오는 중…</p>
      )}
    </div>
  );
};

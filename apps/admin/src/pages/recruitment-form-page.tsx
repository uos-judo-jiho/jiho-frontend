import { Link } from "@tanstack/react-router";

import { RouterUrl } from "@/app/routers/router-url";
import {
  RecruitmentFormEditor,
  useRecruitmentForm,
} from "@/features/recruitment";

/** 신입 모집 때 지원자에게 물어볼 질문을 정하는 화면 */
export const RecruitmentFormPage = () => {
  const { data: form, isError } = useRecruitmentForm();

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      {/* 휴대폰에서는 사이드바와 경로 표시가 없어 나갈 곳을 둔다 */}
      <Link
        to={RouterUrl.홈}
        className="text-sm text-neutral-500 hover:text-neutral-800 md:hidden"
      >
        ← 홈
      </Link>

      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold">신입 모집 폼</h1>
        <p className="text-sm text-neutral-500">
          지원자에게 물어볼 질문을 그룹으로 묶어 정합니다. 아직 공개 사이트에는
          보이지 않습니다.
        </p>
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

import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";

import { RouterUrl } from "@/app/routers/router-url";
import { Button } from "@/components/ui/button";
import {
  CreateFormPanel,
  FormList,
  useRecruitmentForms,
} from "@/features/recruitment";

/** 학기별 모집 폼의 목록 */
export const RecruitmentPage = () => {
  const { data: forms, isError } = useRecruitmentForms();
  const [isCreating, setIsCreating] = useState(false);

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      {/* 휴대폰에서는 사이드바와 경로 표시가 없어 나갈 곳을 둔다 */}
      <Link
        to={RouterUrl.홈}
        className="text-sm text-neutral-500 hover:text-neutral-800 md:hidden"
      >
        ← 홈
      </Link>

      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold">신입 모집</h1>
          <p className="text-sm text-neutral-500">
            학기마다 폼을 만들고 기간을 정하면, 그 기간에 recruit.uosjudo.com
            에서 지원을 받습니다.
          </p>
        </div>
        {forms && !isCreating && (
          <Button type="button" onClick={() => setIsCreating(true)}>
            <Plus />새 폼
          </Button>
        )}
      </div>

      {forms && isCreating && (
        <CreateFormPanel forms={forms} onCancel={() => setIsCreating(false)} />
      )}

      {forms ? (
        forms.length > 0 ? (
          <FormList forms={forms} />
        ) : (
          <p className="text-sm text-neutral-500">아직 만든 폼이 없습니다.</p>
        )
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

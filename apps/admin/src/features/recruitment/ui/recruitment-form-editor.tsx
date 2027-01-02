import type { v2AdminModel } from "@packages/api/model";
import { useBlocker } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { openConfirmDialog } from "@/components/common/Modals";
import { Button } from "@/components/ui/button";
import { extractMessage } from "@/shared/lib/extract-message";
import { focusField } from "@/shared/lib/focus-field";

import { useUpdateRecruitmentForm } from "../api";
import {
  findBlankIds,
  isSameForm,
  MAX_GROUPS,
  move,
  newGroup,
  normalize,
  type QuestionGroup,
} from "../model/form";
import { QuestionGroupCard } from "./question-group-card";

/** 질문 그룹과 질문을 고친다. "저장"을 누르기 전에는 아무것도 바뀌지 않는다 */
export const RecruitmentFormEditor = ({
  form,
}: {
  form: v2AdminModel.RecruitmentForm;
}) => {
  const [saved, setSaved] = useState(form);
  const [groups, setGroups] = useState(form.groups);
  const [focusId, setFocusId] = useState<string | null>(null);
  // 저장을 눌렀을 때 비어 있던 칸. 채우면 오류 표시가 사라진다
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const update = useUpdateRecruitmentForm();

  const isDirty = !isSameForm(saved.groups, groups);
  const blankIds = findBlankIds(groups);
  const invalidIds = rejectedIds.filter((id) => blankIds.includes(id));

  useBlocker({
    shouldBlockFn: async () =>
      !(await openConfirmDialog({
        title: "저장하지 않고 나가기",
        description: "고친 내용이 저장되지 않았습니다. 나갈까요?",
        confirmText: "나가기",
        destructive: true,
      })),
    disabled: !isDirty,
    enableBeforeUnload: isDirty,
  });

  const addGroup = () => {
    const group = newGroup();
    setGroups([...groups, group]);
    setFocusId(group.id);
  };

  const removeGroup = async (group: QuestionGroup) => {
    const written = group.questions.filter(({ label }) => label.trim()).length;
    if (written > 0) {
      const confirmed = await openConfirmDialog({
        title: "그룹 삭제",
        description: `질문 ${written}개도 함께 삭제됩니다. 삭제할까요?`,
        confirmText: "삭제",
        destructive: true,
      });
      if (!confirmed) return;
    }
    setGroups((current) => current.filter(({ id }) => id !== group.id));
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setRejectedIds(blankIds);
    if (blankIds.length > 0) {
      focusField(blankIds[0]);
      return;
    }

    try {
      const { data } = await update.mutateAsync({
        data: { groups: normalize(groups), version: saved.version },
      });
      setSaved(data);
      toast.success("모집 폼을 저장했습니다.");
    } catch (error) {
      toast.error(extractMessage(error, "모집 폼을 저장하지 못했습니다."));
    }
  };

  return (
    <form noValidate onSubmit={save} className="flex flex-col gap-4">
      {groups.length === 0 && (
        <p className="rounded-lg border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500">
          아직 질문이 없습니다. 질문 그룹을 추가해 시작하세요.
        </p>
      )}

      {groups.map((group, index) => (
        <QuestionGroupCard
          key={group.id}
          group={group}
          fieldTypes={saved.fieldTypes}
          index={index}
          isLast={index === groups.length - 1}
          invalidIds={invalidIds}
          focusId={focusId}
          onChange={(next) =>
            setGroups((current) =>
              current.map((item) => (item.id === next.id ? next : item)),
            )
          }
          onAdded={setFocusId}
          onMove={(offset) => setGroups(move(groups, group.id, offset))}
          onRemove={() => removeGroup(group)}
        />
      ))}

      <Button
        type="button"
        variant="outline"
        disabled={groups.length >= MAX_GROUPS}
        onClick={addGroup}
      >
        <Plus />
        {groups.length >= MAX_GROUPS
          ? `그룹은 ${MAX_GROUPS}개까지`
          : "질문 그룹 추가"}
      </Button>

      <div className="sticky bottom-0 -mx-4 border-t border-gray-200 bg-white px-4 py-3 md:static md:mx-0 md:border-0 md:bg-transparent md:px-0">
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={!isDirty || update.isPending}
        >
          {update.isPending ? "저장 중…" : "저장"}
        </Button>
      </div>
    </form>
  );
};

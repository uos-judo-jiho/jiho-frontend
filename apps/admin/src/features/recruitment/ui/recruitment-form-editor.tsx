import { useBlocker } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { openConfirmDialog } from "@/components/common/Modals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { extractMessage } from "@/shared/lib/extract-message";
import { focusField } from "@/shared/lib/focus-field";

import { type FormDetail, useUpdateRecruitmentForm } from "../api";
import {
  findBlankIds,
  isSameForm,
  MAX_GROUPS,
  move,
  newGroup,
  normalize,
  type QuestionGroup,
} from "../model/form";
import { findPeriodError, toPeriod, toPeriodInput } from "../model/period";
import { QuestionGroupCard } from "./question-group-card";

/** 이름, 기간, 질문을 고친다. "저장"을 누르기 전에는 아무것도 바뀌지 않는다 */
export const RecruitmentFormEditor = ({ form }: { form: FormDetail }) => {
  const [saved, setSaved] = useState(form);
  const [name, setName] = useState(form.name);
  const [period, setPeriod] = useState(() => toPeriodInput(form));
  const [groups, setGroups] = useState(form.groups);
  const [focusId, setFocusId] = useState<string | null>(null);
  // 저장을 눌렀을 때 비어 있던 칸. 채우면 오류 표시가 사라진다
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const update = useUpdateRecruitmentForm();

  const savedPeriod = toPeriodInput(saved);
  const isPeriodChanged =
    savedPeriod.opensAt !== period.opensAt ||
    savedPeriod.closesAt !== period.closesAt;
  const isDirty =
    saved.name !== name.trim() ||
    isPeriodChanged ||
    !isSameForm(saved.groups, groups);

  const periodError = findPeriodError(
    period,
    groups.flatMap(({ questions }) => questions).length,
  );
  /** 저장할 수 없는 칸. 화면에 보이는 순서다 */
  const wrongIds = [
    ...(name.trim() ? [] : ["name"]),
    ...(periodError ? [periodError.field] : []),
    ...findBlankIds(groups),
  ];
  const invalidIds = rejectedIds.filter((id) => wrongIds.includes(id));
  const shownPeriodError =
    periodError && rejectedIds.includes(periodError.field) ? periodError : null;
  // 지원서는 마감을 기준으로 지운다. 받은 뒤 시작을 옮기면 기한을 지킬 수 없다
  const isStartFixed = saved.applicationCount > 0;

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
    setRejectedIds(wrongIds);
    if (wrongIds.length > 0) {
      focusField(wrongIds[0]);
      return;
    }

    // 고치지 않은 시각은 받은 그대로 보낸다
    const { opensAt, closesAt } = isPeriodChanged ? toPeriod(period) : saved;
    if (isPeriodChanged && opensAt) {
      const confirmed = await openConfirmDialog({
        title: "모집 기간 저장",
        description:
          "이 기간에는 recruit.uosjudo.com 에서 누구나 지원할 수 있습니다. 개인정보 처리방침에 지원서 항목이 들어갔는지 먼저 확인해 주세요.",
        confirmText: "저장",
      });
      if (!confirmed) return;
    }

    try {
      const { data } = await update.mutateAsync({
        formId: saved.id,
        data: {
          name: name.trim(),
          opensAt: isStartFixed ? saved.opensAt : opensAt,
          closesAt,
          groups: normalize(groups),
          version: saved.version,
        },
      });
      setSaved(data);
      toast.success("모집 폼을 저장했습니다.");
    } catch (error) {
      toast.error(extractMessage(error, "모집 폼을 저장하지 못했습니다."));
    }
  };

  return (
    <form noValidate onSubmit={save} className="flex flex-col gap-4">
      {saved.status === "open" && (
        <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          지금 지원을 받고 있습니다. 질문을 고치면 쓰고 있던 지원자는 바뀐
          질문을 확인한 뒤 다시 제출해야 합니다.
        </p>
      )}

      <section
        aria-label="이름과 기간"
        className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2"
      >
        <label
          data-field="name"
          className="flex flex-col gap-1.5 sm:col-span-2"
        >
          <span className="text-sm font-medium">이름</span>
          <Input
            value={name}
            maxLength={50}
            aria-invalid={invalidIds.includes("name")}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        {(["opensAt", "closesAt"] as const).map((field) => (
          <label
            key={field}
            data-field={field}
            className="flex flex-col gap-1.5"
          >
            <span className="text-sm font-medium">
              {field === "opensAt" ? "모집 시작" : "모집 마감"}
            </span>
            <Input
              type="datetime-local"
              value={period[field]}
              disabled={field === "opensAt" && isStartFixed}
              aria-invalid={shownPeriodError?.field === field}
              onChange={(event) =>
                setPeriod({ ...period, [field]: event.target.value })
              }
            />
          </label>
        ))}
        <p
          role={shownPeriodError ? "alert" : undefined}
          className={`text-sm sm:col-span-2 ${shownPeriodError ? "text-red-600" : "text-neutral-500"}`}
        >
          {shownPeriodError?.message ??
            (isStartFixed
              ? "이미 지원서를 받아 시작은 바꿀 수 없습니다. 마감은 바꿀 수 있습니다."
              : "비워 두면 지원을 받지 않습니다.")}
        </p>
      </section>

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

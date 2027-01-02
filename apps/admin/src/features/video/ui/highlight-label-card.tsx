import { openConfirmDialog } from "@/components/common/Modals";
import { extractMessage } from "@/shared/lib/extract-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KebabMenu } from "@/components/ui/kebab-menu";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/shared/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Controller,
  useForm,
  type UseFormRegisterReturn,
} from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  type CreateVideoLabelBody,
  type Score,
  type TechniqueResult,
  type VideoHighlight,
} from "../api";
import {
  useCreateHighlightLabel,
  useDeleteHighlight,
  useIsRoot,
} from "../hooks";
import { TECHNIQUE_VALUES } from "../techniques";
import { TechniqueSelect } from "./technique-select";

const TECHNIQUE_RESULTS: { value: TechniqueResult; label: string }[] = [
  { value: "NONE", label: "없음" },
  { value: "ATTEMPT", label: "시도" },
  { value: "SUCCESS", label: "성공" },
];

const SCORES: { value: Score; label: string }[] = [
  { value: "NONE", label: "없음" },
  { value: "YUKO", label: "유효" },
  { value: "WAZA_ARI", label: "절반" },
  { value: "IPPON", label: "한판" },
];

const createLabelFormSchema = (clipDuration: number) =>
  z.object({
    techniqueResult: z.enum(["NONE", "ATTEMPT", "SUCCESS"]),
    score: z.enum(["NONE", "YUKO", "WAZA_ARI", "IPPON"]),
    technique: z
      .string()
      .refine(
        (value) => value === "" || TECHNIQUE_VALUES.has(value),
        "목록에서 기술을 선택해주세요.",
      ),
    highlightScore: z
      .string()
      .refine(
        (v) =>
          v.trim() === "" ||
          (/^\d+$/.test(v.trim()) && Number(v) >= 0 && Number(v) <= 10),
        "0~10 사이 정수여야 합니다.",
      ),
    correctedEventSec: z.string().refine(
      (value) => {
        if (value.trim() === "") return true;
        const seconds = Number(value);
        return (
          !Number.isNaN(seconds) && seconds >= 0 && seconds <= clipDuration
        );
      },
      `0~${clipDuration.toFixed(1)}초 사이의 숫자를 입력해주세요.`,
    ),
    memo: z.string().max(1000, "메모는 1000자 이하여야 합니다."),
  });

type LabelFormValues = z.infer<ReturnType<typeof createLabelFormSchema>>;

const formatSec = (sec: number) => `${sec.toFixed(1)}초`;

const toNullable = (value: string) =>
  value.trim() === "" ? null : value.trim();

const toAbsoluteEventSec = (clipStartSec: number, relativeSec: number) =>
  Number((clipStartSec + relativeSec).toFixed(3));

interface Props {
  index: number;
  highlight: VideoHighlight;
  jobId: number;
  onSaved?: () => void;
}

export const HighlightLabelCard = ({
  index,
  highlight,
  jobId,
  onSaved,
}: Props) => {
  const label = highlight.currentUserLabel;
  const clipDuration = Math.max(0, highlight.endSec - highlight.startSec);
  const defaultRelativeEventSec =
    label?.correctedEventSec != null
      ? label.correctedEventSec - highlight.startSec
      : null;

  const mutation = useCreateHighlightLabel(jobId);
  const isRoot = useIsRoot();
  const deleteHighlight = useDeleteHighlight(jobId);

  const handleDeleteHighlight = async () => {
    const confirmed = await openConfirmDialog({
      title: "하이라이트 삭제",
      description: `#${index + 1} 하이라이트와 라벨을 삭제할까요? 되돌릴 수 없어요.`,
      confirmText: "삭제",
      destructive: true,
    });
    if (!confirmed) return;
    deleteHighlight.mutate(
      { highlightId: highlight.id },
      {
        onSuccess: () => toast.success("하이라이트를 삭제했어요."),
        onError: (error) =>
          toast.error(extractMessage(error, "하이라이트 삭제에 실패했어요.")),
      },
    );
  };

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<LabelFormValues>({
    resolver: zodResolver(createLabelFormSchema(clipDuration)),
    defaultValues: {
      techniqueResult: label?.techniqueResult ?? "NONE",
      score: label?.score ?? "NONE",
      technique:
        label?.technique && TECHNIQUE_VALUES.has(label.technique)
          ? label.technique
          : "",
      highlightScore:
        label?.highlightScore != null ? String(label.highlightScore) : "",
      correctedEventSec:
        defaultRelativeEventSec != null &&
        defaultRelativeEventSec >= 0 &&
        defaultRelativeEventSec <= clipDuration
          ? String(Number(defaultRelativeEventSec.toFixed(3)))
          : "",
      memo: label?.memo ?? "",
    },
  });

  // react-hook-form 의 watch 는 함수를 반환해 메모이제이션 대상이 될 수 없다.
  // oxlint-disable-next-line react/incompatible-library
  const memoLength = watch("memo", "").length;
  const correctedEventSecInput = watch("correctedEventSec", "");
  const correctedEventSecNumber = Number(correctedEventSecInput);
  const correctedAbsoluteSec =
    correctedEventSecInput.trim() !== "" &&
    !Number.isNaN(correctedEventSecNumber) &&
    correctedEventSecNumber >= 0 &&
    correctedEventSecNumber <= clipDuration
      ? toAbsoluteEventSec(highlight.startSec, correctedEventSecNumber)
      : null;

  const onSubmit = (values: LabelFormValues) => {
    const body: CreateVideoLabelBody = {
      techniqueResult: values.techniqueResult,
      score: values.score,
      technique: toNullable(values.technique),
      highlightScore:
        values.highlightScore.trim() === ""
          ? null
          : Number(values.highlightScore),
      correctedEventSec:
        values.correctedEventSec.trim() === ""
          ? null
          : toAbsoluteEventSec(
              highlight.startSec,
              Number(values.correctedEventSec),
            ),
      memo: toNullable(values.memo),
    };

    mutation.mutate(
      { highlightId: highlight.id, data: body },
      {
        onSuccess: () => {
          toast.success("라벨을 저장했어요.");
          onSaved?.();
        },
        onError: (error) =>
          toast.error(extractMessage(error, "라벨 저장에 실패했어요.")),
      },
    );
  };

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-white p-4 shadow-sm md:flex-row">
      <div className="md:w-1/2">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-neutral-800">
            #{index + 1}
          </span>
          <div className="flex items-center gap-1">
            {highlight.isLabeledByCurrentUser ? (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                내 라벨 완료
              </span>
            ) : null}
            {isRoot && (
              <KebabMenu
                actions={[
                  {
                    label: deleteHighlight.isPending
                      ? "삭제 중…"
                      : "하이라이트 삭제",
                    onSelect: handleDeleteHighlight,
                    destructive: true,
                    disabled: deleteHighlight.isPending,
                  },
                ]}
              />
            )}
          </div>
        </div>
        <video
          src={highlight.clipUrl}
          controls
          preload="metadata"
          className="aspect-video w-full rounded-lg bg-black"
        />
        <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-neutral-500">
          <div className="flex justify-between">
            <dt>이벤트</dt>
            <dd className="font-medium text-neutral-700">
              {formatSec(highlight.eventSec)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt>구간</dt>
            <dd className="font-medium text-neutral-700">
              {formatSec(highlight.startSec)} ~ {formatSec(highlight.endSec)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt>신뢰도</dt>
            <dd className="font-medium text-neutral-700">
              {(highlight.confidence * 100).toFixed(0)}%
            </dd>
          </div>
        </dl>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="md:w-1/2">
        <fieldset
          disabled={highlight.isLabeledByCurrentUser}
          className="flex flex-col gap-3 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Field label="기술 결과" required>
            <SegmentedRadioGroup
              options={TECHNIQUE_RESULTS}
              registration={register("techniqueResult")}
            />
          </Field>

          <Field label="점수">
            <SegmentedRadioGroup
              options={SCORES}
              registration={register("score")}
            />
          </Field>

          <Field label="기술명" error={errors.technique?.message}>
            <Controller
              control={control}
              name="technique"
              render={({ field }) => (
                <TechniqueSelect
                  value={field.value}
                  onChange={field.onChange}
                  invalid={!!errors.technique}
                />
              )}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field
              label="하이라이트 점수 (0~10)"
              error={errors.highlightScore?.message}
            >
              <Input
                {...register("highlightScore")}
                type="number"
                min={0}
                max={10}
                step={1}
                placeholder="0~10"
                aria-invalid={!!errors.highlightScore}
              />
            </Field>

            <Field
              label="클립 내 이벤트 시각(초)"
              error={errors.correctedEventSec?.message}
            >
              <>
                <Input
                  {...register("correctedEventSec")}
                  type="number"
                  min={0}
                  max={clipDuration}
                  step="0.1"
                  placeholder={(
                    highlight.eventSec - highlight.startSec
                  ).toFixed(1)}
                  aria-invalid={!!errors.correctedEventSec}
                />
                <span className="text-xs text-neutral-500">
                  클립 시작 기준 0~{clipDuration.toFixed(1)}초
                  {correctedAbsoluteSec != null &&
                    ` · 원본 기준 ${correctedAbsoluteSec.toFixed(1)}초로 저장`}
                </span>
              </>
            </Field>
          </div>

          <Field
            label={`메모 (${memoLength}/1000)`}
            error={errors.memo?.message}
          >
            <Textarea
              {...register("memo")}
              maxLength={1000}
              rows={3}
              placeholder="특이사항을 적어주세요."
              aria-invalid={!!errors.memo}
            />
          </Field>

          <Button
            type="submit"
            disabled={mutation.isPending}
            className="mt-1 self-end"
          >
            {mutation.isPending ? "저장 중..." : "라벨 저장"}
          </Button>
        </fieldset>
      </form>
    </div>
  );
};

const Field = ({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) => (
  <label className="flex flex-col gap-1">
    <span className="text-sm font-medium text-neutral-700">
      {label}
      {required && <span className="ml-0.5 text-red-500">*</span>}
    </span>
    {children}
    {error && <p className="text-xs text-red-600">{error}</p>}
  </label>
);

/**
 * 라디오 그룹처럼 동작하는 세그먼트 컨트롤.
 * 네이티브 <input type="radio"> 를 RHF register 로 직접 연결해
 * 키보드/스크린리더 접근성과 폼 검증(zod enum)을 그대로 살린다.
 */
function SegmentedRadioGroup<T extends string>({
  options,
  registration,
}: {
  options: { value: T; label: string }[];
  registration: UseFormRegisterReturn;
}) {
  return (
    <div role="radiogroup" className="flex flex-wrap gap-1.5">
      {options.map((opt) => (
        <label key={opt.value} className="cursor-pointer">
          <input
            type="radio"
            value={opt.value}
            {...registration}
            className="peer sr-only"
          />
          <span
            className={cn(
              "block rounded-md border px-3 py-1.5 text-sm transition-colors",
              "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50",
              "peer-checked:border-neutral-900 peer-checked:bg-neutral-900 peer-checked:font-semibold peer-checked:text-white",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-neutral-400 peer-focus-visible:ring-offset-1",
              "hover:peer-checked:bg-neutral-800 hover:peer-checked:text-white",
            )}
          >
            {opt.label}
          </span>
        </label>
      ))}
    </div>
  );
}

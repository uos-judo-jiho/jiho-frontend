import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFileUpload } from "@/shared/hooks/useFileUpload";
import { zodResolver } from "@hookform/resolvers/zod";
import { v2Admin } from "@packages/api";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  useAccountingCategories,
  useInvalidateAccounting,
  type AccountingRecord,
} from "../api";
import { selectableCategories, toDateInputValue } from "../utils/summary";

/** 서버 스키마와 같은 상한. */
const MAX_DESCRIPTION_LENGTH = 255;

const recordSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  categoryId: z.number().min(1, "분류를 선택해주세요."),
  amount: z
    .number({ message: "금액을 입력해주세요." })
    .min(0, "금액은 0원 이상이어야 합니다."),
  transactionDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "거래일을 입력해주세요."),
  description: z
    .string()
    .max(
      MAX_DESCRIPTION_LENGTH,
      `설명은 ${MAX_DESCRIPTION_LENGTH}자 이내입니다.`,
    ),
  imageUrl: z.string(),
});

type RecordFormValues = z.infer<typeof recordSchema>;

type AccountingRecordFormProps = {
  /** 없으면 새 기록, 있으면 그 기록을 고친다. */
  record?: AccountingRecord;
  onClose: () => void;
};

const todayValue = () => new Date().toISOString().slice(0, 10);

/**
 * 회계 기록 등록·수정 폼
 * (`POST /v2/admin/accounting`, `PATCH /v2/admin/accounting/{id}`).
 */
export const AccountingRecordForm = ({
  record,
  onClose,
}: AccountingRecordFormProps) => {
  const invalidateAccounting = useInvalidateAccounting();
  const { data: categories = [] } = useAccountingCategories();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RecordFormValues>({
    resolver: zodResolver(recordSchema),
    defaultValues: {
      type: record?.type ?? "EXPENSE",
      categoryId: record?.category.id ?? 0,
      amount: record?.amount ?? 0,
      transactionDate: record
        ? toDateInputValue(record.transactionDate)
        : todayValue(),
      description: record?.description ?? "",
      imageUrl: record?.imageUrl ?? "",
    },
  });

  // react-hook-form 의 watch 는 함수를 반환해 메모이제이션 대상이 될 수 없다.
  // oxlint-disable-next-line react/incompatible-library
  const type = watch("type");
  const categoryId = watch("categoryId");
  const imageUrl = watch("imageUrl");

  const options = selectableCategories(categories, type, record?.category.id);

  // 유형을 바꾸면 그 유형에 없는 분류는 더 이상 고를 수 없다 — 남겨 두면
  // 서버가 400 으로 막는 조합을 보내게 된다.
  useEffect(() => {
    if (categoryId && !options.some((option) => option.id === categoryId)) {
      setValue("categoryId", 0);
    }
  }, [categoryId, options, setValue]);

  const { uploadFile, isUploading } = useFileUpload({
    onComplete: (_uploadId, url) => {
      setValue("imageUrl", url);
      toast.success("영수증을 올렸습니다.");
    },
    onError: (_uploadId, message) => {
      toast.error(message || "영수증 업로드에 실패했습니다.");
    },
  });

  const handleMutationError = (error: {
    response?: { status?: number; data?: { message?: string } };
  }) => {
    console.error("accounting mutation failed:", error);
    toast.error(error.response?.data?.message ?? "저장에 실패했습니다.");
  };

  const createRecord = v2Admin.useCreateAccountingRecord({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: async () => {
        await invalidateAccounting();
        toast.success("회계 기록을 등록했습니다.");
        onClose();
      },
      onError: handleMutationError,
    },
  });

  const updateRecord = v2Admin.useUpdateAccountingRecord({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: async () => {
        await invalidateAccounting();
        toast.success("회계 기록을 수정했습니다.");
        onClose();
      },
      onError: handleMutationError,
    },
  });

  const isPending = createRecord.isPending || updateRecord.isPending;

  const onSubmit = (values: RecordFormValues) => {
    const payload = {
      type: values.type,
      categoryId: values.categoryId,
      amount: values.amount,
      transactionDate: values.transactionDate,
      description: values.description.trim() || null,
      imageUrl: values.imageUrl.trim() || null,
    };

    if (record) {
      updateRecord.mutate({ id: record.id, data: payload });
      return;
    }

    createRecord.mutate({ data: payload });
  };

  return (
    <form
      className="space-y-4 rounded-xl border border-slate-200 p-4"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            className="text-xs font-medium text-neutral-500"
            htmlFor="type"
          >
            유형
          </label>
          <select
            id="type"
            className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm"
            {...register("type")}
          >
            <option value="EXPENSE">지출</option>
            <option value="INCOME">수입</option>
          </select>
        </div>

        <div>
          <label
            className="text-xs font-medium text-neutral-500"
            htmlFor="categoryId"
          >
            분류
          </label>
          <select
            id="categoryId"
            className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm"
            {...register("categoryId", { valueAsNumber: true })}
          >
            <option value={0}>분류 선택</option>
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.isActive ? option.name : `${option.name} (미사용)`}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p className="mt-1 text-xs text-red-500">
              {errors.categoryId.message}
            </p>
          )}
        </div>

        <div>
          <label
            className="text-xs font-medium text-neutral-500"
            htmlFor="amount"
          >
            금액
          </label>
          <Input
            id="amount"
            type="number"
            min={0}
            step={1}
            {...register("amount", { valueAsNumber: true })}
          />
          {errors.amount && (
            <p className="mt-1 text-xs text-red-500">{errors.amount.message}</p>
          )}
        </div>

        <div>
          <label
            className="text-xs font-medium text-neutral-500"
            htmlFor="transactionDate"
          >
            거래일
          </label>
          <Input
            id="transactionDate"
            type="date"
            {...register("transactionDate")}
          />
          {errors.transactionDate && (
            <p className="mt-1 text-xs text-red-500">
              {errors.transactionDate.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          className="text-xs font-medium text-neutral-500"
          htmlFor="description"
        >
          설명
        </label>
        <Input
          id="description"
          placeholder="무엇에 쓴 돈인지 적어주세요"
          {...register("description")}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-500">
            {errors.description.message}
          </p>
        )}
      </div>

      <div>
        <label
          className="text-xs font-medium text-neutral-500"
          htmlFor="receipt"
        >
          영수증
        </label>
        <input
          id="receipt"
          type="file"
          accept="image/*"
          className="block w-full text-sm"
          disabled={isUploading}
          onChange={(event) => {
            const file = event.target.files?.[0];

            if (file) {
              void uploadFile(file);
            }
          }}
        />
        {isUploading && (
          <p className="mt-1 text-xs text-neutral-400">올리는 중…</p>
        )}
        {imageUrl && !isUploading && (
          <div className="mt-2 flex items-center gap-2">
            <a
              href={imageUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-blue-600 hover:underline"
            >
              올린 영수증 보기
            </a>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setValue("imageUrl", "")}
            >
              빼기
            </Button>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={isPending}
        >
          취소
        </Button>
        <Button type="submit" size="sm" disabled={isPending || isUploading}>
          {isPending ? "저장 중..." : record ? "수정" : "등록"}
        </Button>
      </div>
    </form>
  );
};

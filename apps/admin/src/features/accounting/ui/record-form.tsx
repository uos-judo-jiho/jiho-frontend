import { type FormEvent, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/shared/lib/utils";
import { extractMessage } from "@/shared/lib/extract-message";

import {
  type AccountingRecord,
  useAccountingCategories,
  useCreateAccountingRecord,
  useUpdateAccountingRecord,
} from "../api";
import {
  categoriesFor,
  changeType,
  emptyRecordForm,
  formatAmountInput,
  methodsFor,
  parseAmountInput,
  RECORD_METHOD_LABELS,
  RECORD_TYPE_LABELS,
  type RecordForm as FormState,
  type RecordType,
  toRecordBody,
  toRecordForm,
  validateRecordForm,
} from "../model/record-form";
import { ChoiceChips } from "./choice-chips";
import { ReceiptField } from "./receipt-field";

type RecordFormProps = {
  /** 주면 수정, 없으면 등록 */
  record?: AccountingRecord;
  onDone: () => void;
  onCancel: () => void;
};

/** 16px 보다 작으면 아이폰이 입력할 때 화면을 확대한다 */
const INPUT_CLASS = "h-11 text-base md:text-base";

/**
 * 회계 기록 등록·수정 폼. 결제 직후 휴대폰으로 적는 것이 기준이다:
 * 영수증을 찍고, 금액과 분류만 고르면 저장할 수 있다.
 */
export const RecordForm = ({ record, onDone, onCancel }: RecordFormProps) => {
  const [form, setForm] = useState<FormState>(() =>
    record ? toRecordForm(record) : emptyRecordForm(),
  );
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const categories = useAccountingCategories();
  const create = useCreateAccountingRecord();
  const update = useUpdateAccountingRecord();
  const saving = create.isPending || update.isPending;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const { categoryId } = form;
    const formError = validateRecordForm(form);
    setError(formError);
    if (formError || categoryId === null) return;

    const data = toRecordBody({ ...form, categoryId });
    try {
      if (record) {
        await update.mutateAsync({ id: record.id, data });
      } else {
        await create.mutateAsync({ data });
      }
      toast.success(
        record ? "회계 기록을 수정했습니다." : "회계 기록을 등록했습니다.",
      );
      onDone();
    } catch (saveError) {
      toast.error(
        extractMessage(saveError, "회계 기록을 저장하지 못했습니다."),
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex max-w-xl flex-col gap-5"
    >
      <ReceiptField
        value={form.imageUrl}
        onChange={(url) => set("imageUrl", url)}
        onUploadingChange={setUploading}
      />

      <fieldset>
        <legend className="sr-only">구분</legend>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-gray-100 p-1">
          {(Object.keys(RECORD_TYPE_LABELS) as RecordType[]).map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={form.type === type}
              onClick={() =>
                setForm((prev) => changeType(prev, type, categories.data ?? []))
              }
              className={cn(
                "h-10 rounded-md text-sm font-medium text-neutral-600",
                form.type === type && "bg-white text-neutral-900 shadow-xs",
              )}
            >
              {RECORD_TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">금액</span>
        <span className="flex items-center gap-2">
          <Input
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            value={formatAmountInput(form.amount)}
            onChange={(event) =>
              set("amount", parseAmountInput(event.target.value))
            }
            className="h-14 text-right text-2xl font-semibold tabular-nums md:text-2xl"
          />
          원
        </span>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">내용</span>
        <Input
          maxLength={100}
          placeholder={
            form.type === "EXPENSE" ? "가게나 받는 사람" : "보낸 사람"
          }
          value={form.counterparty}
          onChange={(event) => set("counterparty", event.target.value)}
          className={INPUT_CLASS}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">메모</span>
        <Input
          maxLength={255}
          placeholder={
            form.type === "EXPENSE" ? "정규운동 음료 지원" : "회비 입금"
          }
          value={form.description}
          onChange={(event) => set("description", event.target.value)}
          className={INPUT_CLASS}
        />
      </label>

      {categories.isError ? (
        <p className="text-sm text-red-600">
          분류를 불러오지 못했습니다. 새로고침해 주세요.
        </p>
      ) : (
        <ChoiceChips
          legend="분류"
          value={form.categoryId}
          options={categoriesFor(categories.data ?? [], form.type).map(
            ({ id, name }) => ({ value: id, label: name }),
          )}
          onChange={(categoryId) => set("categoryId", categoryId)}
        />
      )}

      <ChoiceChips
        legend="거래구분"
        value={form.method}
        options={methodsFor(form.type, form.method).map((method) => ({
          value: method,
          label: RECORD_METHOD_LABELS[method],
        }))}
        onChange={(method) => set("method", method)}
      />

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">거래일시</span>
        {/* 휴대폰 기본 날짜·시각 선택기를 그대로 쓴다 */}
        <Input
          type="datetime-local"
          step={record ? 1 : 60}
          value={form.transactionAt}
          onChange={(event) => set("transactionAt", event.target.value)}
          className={INPUT_CLASS}
        />
      </label>

      <div className="sticky bottom-0 -mx-4 flex flex-col gap-2 border-t border-gray-200 bg-white px-4 py-3 md:static md:mx-0 md:border-0 md:px-0">
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button
            type="submit"
            disabled={saving || uploading}
            className="h-12 flex-1 text-base md:h-10 md:flex-none md:px-8"
          >
            {saving ? "저장 중…" : uploading ? "영수증 올리는 중…" : "저장"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-12 md:h-10"
            onClick={onCancel}
          >
            취소
          </Button>
        </div>
      </div>
    </form>
  );
};

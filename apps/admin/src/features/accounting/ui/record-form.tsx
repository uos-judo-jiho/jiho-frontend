import { type FormEvent, type KeyboardEvent, useState } from "react";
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
  firstMissingField,
  formatAmountInput,
  methodsFor,
  parseAmountInput,
  RECORD_METHOD_LABELS,
  RECORD_TYPE_LABELS,
  type RecordForm as FormState,
  type RecordType,
  REQUIRED_FIELD_LABELS,
  REQUIRED_FIELDS,
  toRecordBody,
  toRecordForm,
} from "../model/record-form";
import { ChoiceChips } from "./choice-chips";
import { ReceiptField } from "./receipt-field";
import { RevealStep } from "./reveal-step";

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
 * 앞 항목을 채우면 다음 항목이 나타나고, 필수 항목을 다 채워야 저장할 수 있다.
 */
export const RecordForm = ({ record, onDone, onCancel }: RecordFormProps) => {
  const [form, setForm] = useState<FormState>(() =>
    record ? toRecordForm(record) : emptyRecordForm(),
  );
  /**
   * 지금까지 나타난 단계 수. 앞 항목을 지워도 다시 숨기지 않는다 — 고치는 중에 화면이
   * 접히면 이미 적은 값이 사라진 것처럼 보인다. 수정할 때는 처음부터 모두 보여준다.
   */
  const [revealed, setRevealed] = useState(record ? REQUIRED_FIELDS.length : 0);
  const [uploading, setUploading] = useState(false);

  const categories = useAccountingCategories();
  const create = useCreateAccountingRecord();
  const update = useUpdateAccountingRecord();
  const saving = create.isPending || update.isPending;

  const missing = firstMissingField(
    form,
    record && !record.counterparty ? ["counterparty"] : [],
  );
  const reached = missing
    ? REQUIRED_FIELDS.indexOf(missing)
    : REQUIRED_FIELDS.length;
  if (reached > revealed) setRevealed(reached);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const { categoryId } = form;
    if (missing || categoryId === null) return;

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

  /** Enter 로 키보드를 내린다. 다음 항목이 칩이라 키보드에 가려지지 않게 */
  const closeKeyboard = (event: KeyboardEvent<HTMLInputElement>) => {
    // 한글 조합을 끝내는 Enter 는 그대로 둔다
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.blur();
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

      {revealed >= 1 && (
        <RevealStep animate={!record}>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">내용</span>
            <Input
              maxLength={100}
              placeholder={
                form.type === "EXPENSE" ? "가게나 받는 사람" : "보낸 사람"
              }
              value={form.counterparty}
              enterKeyHint="done"
              onKeyDown={closeKeyboard}
              onChange={(event) => set("counterparty", event.target.value)}
              className={INPUT_CLASS}
            />
          </label>
        </RevealStep>
      )}

      {revealed >= 2 && (
        <RevealStep animate={!record}>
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
        </RevealStep>
      )}

      {revealed >= 3 && (
        <RevealStep animate={!record}>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">메모 (선택)</span>
            <Input
              maxLength={255}
              placeholder={
                form.type === "EXPENSE" ? "정규운동 음료 지원" : "회비 입금"
              }
              value={form.description}
              enterKeyHint="done"
              onKeyDown={closeKeyboard}
              onChange={(event) => set("description", event.target.value)}
              className={INPUT_CLASS}
            />
          </label>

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
        </RevealStep>
      )}

      <div className="sticky bottom-0 -mx-4 flex flex-col gap-2 border-t border-gray-200 bg-white px-4 py-3 md:static md:mx-0 md:border-0 md:px-0">
        {/* 다음 항목이 바로 보일 때는 말하지 않는다. 채웠던 항목을 지웠을 때만 알린다 */}
        {missing && reached < revealed && (
          <p role="status" className="text-sm text-neutral-600">
            {REQUIRED_FIELD_LABELS[missing]} 항목을 채워 주세요.
          </p>
        )}
        <div className="flex gap-2">
          <Button
            type="submit"
            disabled={missing !== null || saving || uploading}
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

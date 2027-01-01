import { extractMessage } from "@/shared/lib/extract-message";
import type { v2AdminModel } from "@packages/api/model";
import { DatePicker, MultiSelect } from "@packages/jds/ui";
import { useId, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { focusField } from "@/shared/lib/focus-field";

import { useCreateAdProduct, useUpdateAdProduct } from "../api";
import { parseCoupangHtml } from "../lib/parse-coupang-html";
import { AD_CATEGORY_LABELS } from "../model/categories";
import { type AdPlacement, PLACEMENT_OPTIONS } from "../model/placements";

type AdProduct = v2AdminModel.AdminAdProduct;

/**
 * 서버가 거부하는 가장 이른 게재 시작일 (api 의 `AD_EARLIEST_START_AT`).
 * 공지한 개정 시행일이라 이보다 이르게 시작하면 공지 없이 광고가 나간다.
 */
const AD_LAUNCH_DATE = "2026-12-01";

type FormState = {
  name: string;
  linkUrl: string;
  imageUrl: string;
  category: AdProduct["category"];
  placements: AdPlacement[];
  priority: string;
  startsAt: string;
  endsAt: string;
};

const emptyForm: FormState = {
  name: "",
  linkUrl: "",
  imageUrl: "",
  category: "training-gear",
  placements: ["article-end"],
  priority: "0",
  startsAt: "",
  endsAt: "",
};

const toFormState = (product: AdProduct): FormState => ({
  name: product.name,
  linkUrl: product.linkUrl,
  imageUrl: product.imageUrl ?? "",
  category: product.category,
  placements: product.placements,
  priority: String(product.priority),
  startsAt: toLocalInput(product.startsAt),
  endsAt: toLocalInput(product.endsAt),
});

/** ISO 문자열을 `datetime-local` 입력이 읽는 모양으로. */
const toLocalInput = (iso: string | null): string => {
  if (!iso) return "";

  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** `datetime-local` 값을 오프셋이 붙은 ISO 로. 서버가 offset 을 요구한다. */
const toIsoOrNull = (local: string): string | null =>
  local ? new Date(local).toISOString() : null;

type AdProductFormProps = {
  /** 주면 수정, 없으면 등록 */
  product?: AdProduct;
  onDone?: () => void;
  /** 주면 "취소" 버튼이 보인다 */
  onCancel?: () => void;
};

/**
 * 광고 상품 등록·수정 폼.
 *
 * 입력 규칙은 **서버 DTO 가 유일한 판정자**다. 여기서 같은 검증을 다시 구현하면
 * 두 곳이 갈라지므로, 실패하면 서버가 필드별로 돌려준 사유를 그대로 띄운다.
 * 대신 운영자가 규칙을 미리 알 수 있도록 각 입력 아래에 설명을 붙였다.
 */
export const AdProductForm = ({
  product,
  onDone,
  onCancel,
}: AdProductFormProps) => {
  const [form, setForm] = useState<FormState>(
    product ? toFormState(product) : emptyForm,
  );

  const create = useCreateAdProduct();
  const update = useUpdateAdProduct();

  const saving = create.isPending || update.isPending;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  const [pastedHtml, setPastedHtml] = useState("");

  /**
   * 파트너스 HTML 을 붙여넣으면 상품명·링크·이미지 칸을 채운다.
   *
   * 뽑지 못한 칸은 **비운다** — 이전 상품 값이 남아 있으면 다른 상품의 링크와
   * 이미지가 섞인 채 저장될 수 있다. 셋 다 못 뽑았다면 파트너스 코드가 아닌
   * 것이므로 폼을 건드리지 않는다.
   */
  const applyPastedHtml = (html: string) => {
    const parsed = parseCoupangHtml(html);
    const fields = [
      ["name", "상품명"],
      ["linkUrl", "상품 링크"],
      ["imageUrl", "이미지 주소"],
    ] as const;

    if (fields.every(([key]) => parsed[key] === undefined)) {
      toast.error("쿠팡 파트너스 HTML 에서 상품 정보를 찾지 못했습니다.");
      return;
    }

    setForm((previous) => ({
      ...previous,
      name: parsed.name ?? "",
      linkUrl: parsed.linkUrl ?? "",
      imageUrl: parsed.imageUrl ?? "",
    }));

    const missing = fields
      .filter(([key]) => parsed[key] === undefined)
      .map(([, label]) => label);

    if (missing.length > 0) {
      toast.warning(
        `${missing.join(", ")}을(를) 찾지 못해 비웠습니다. 직접 입력해 주세요.`,
      );
    } else {
      toast.success("붙여넣은 HTML 로 상품 정보를 채웠습니다.");
    }
  };

  const placementsLabelId = useId();
  const placementsHintId = useId();
  // 한 번 제출을 시도한 뒤부터 빈 구좌를 오류로 보인다 — 처음부터 빨간 글씨면 거슬린다
  const [submitted, setSubmitted] = useState(false);
  const placementsMissing = submitted && form.placements.length === 0;

  const handleSubmit = async (formEvent: React.FormEvent) => {
    formEvent.preventDefault();
    setSubmitted(true);

    // 서버도 거부하지만, 어느 칸이 문제인지 바로 보이게 여기서 먼저 막는다
    if (form.placements.length === 0) {
      focusField("placements");
      return;
    }

    const body = {
      name: form.name.trim(),
      linkUrl: form.linkUrl.trim(),
      imageUrl: form.imageUrl.trim() || null,
      category: form.category,
      placements: form.placements,
      priority: Number(form.priority) || 0,
      startsAt: toIsoOrNull(form.startsAt),
      endsAt: toIsoOrNull(form.endsAt),
    };

    try {
      if (product) {
        await update.mutateAsync({ adProductId: product.id, data: body });
        toast.success("광고 상품을 수정했습니다.");
      } else {
        await create.mutateAsync({ data: body });
        toast.success("광고 상품을 등록했습니다.");
        setForm(emptyForm);
      }

      onDone?.();
    } catch (error) {
      toast.error(extractMessage(error, "광고 상품을 저장하지 못했습니다."));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field
        label="쿠팡 HTML 붙여넣기 (선택)"
        hint="파트너스에서 복사한 HTML 코드를 붙여넣으면 상품명·상품 링크·이미지 주소가 채워집니다. 찾지 못한 칸은 비워집니다."
      >
        <Textarea
          value={pastedHtml}
          onChange={(event) => setPastedHtml(event.target.value)}
          onPaste={(event) => {
            const html = event.clipboardData.getData("text/plain");
            if (html) applyPastedHtml(html);
          }}
          placeholder='<a href="https://link.coupang.com/a/..."><img src="https://...coupangcdn.com/..." alt="상품명"></a>'
          rows={3}
          className="font-mono text-xs"
        />
      </Field>

      <Field
        label="상품명"
        hint="가격·할인율·'특가'·'쿠폰' 표기는 등록되지 않습니다. 쿠팡 가격은 실시간으로 바뀌어서 적어 두는 것 자체가 파트너스 정책 위반 소지가 있습니다."
      >
        <Input
          value={form.name}
          onChange={(event) => set("name", event.target.value)}
          placeholder="유도 손가락 테이프"
          maxLength={200}
          required
        />
      </Field>

      <Field
        label="상품 링크"
        hint="쿠팡 파트너스에서 받은 '블로그용 링크'(https://link.coupang.com/...)만 등록됩니다."
      >
        <Input
          value={form.linkUrl}
          onChange={(event) => set("linkUrl", event.target.value)}
          placeholder="https://link.coupang.com/a/XXXXXX"
          maxLength={500}
          required
        />
      </Field>

      <Field
        label="이미지 주소 (선택)"
        hint="쿠팡이 제공한 주소(*.coupangcdn.com)를 그대로 넣습니다. 내려받아 우리 서버에 올리면 정책 위반입니다. 비우면 이미지 없이 상품명만 보입니다."
      >
        <Input
          value={form.imageUrl}
          onChange={(event) => set("imageUrl", event.target.value)}
          placeholder="https://thumbnail6.coupangcdn.com/..."
          maxLength={500}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="상품군">
          <Select
            value={form.category}
            onChange={(value) =>
              set("category", value as AdProduct["category"])
            }
            options={AD_CATEGORY_LABELS}
          />
        </Field>

        {/* <label> 로 감싸지 않는다 — 라벨을 누르면 안쪽 첫 버튼(칩의 ✕)이 눌린다 */}
        <div className="flex flex-col gap-1.5" data-field="placements">
          <span id={placementsLabelId} className="text-sm font-medium">
            구좌
          </span>
          <MultiSelect
            aria-labelledby={placementsLabelId}
            aria-describedby={placementsHintId}
            aria-invalid={placementsMissing}
            options={PLACEMENT_OPTIONS}
            value={form.placements}
            onChange={(placements) => set("placements", placements)}
            placeholder="구좌 선택"
          />
          <span
            id={placementsHintId}
            className={
              placementsMissing
                ? "text-xs text-red-600"
                : "text-xs text-neutral-500"
            }
          >
            {placementsMissing
              ? "구좌를 하나 이상 골라야 합니다."
              : "여러 곳에 걸 수 있습니다. 성과는 구좌별로 따로 집계됩니다."}
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="노출 순서" hint="작은 값이 먼저 보입니다.">
          <Input
            type="number"
            min={0}
            max={9999}
            value={form.priority}
            onChange={(event) => set("priority", event.target.value)}
          />
        </Field>

        <Field
          label="게재 시작 (선택)"
          hint="공지한 시행일(2026-12-01)보다 이르게는 지정할 수 없습니다. 비워도 그 날짜 전에는 노출되지 않습니다."
        >
          {/* min 으로 달력에서 그 이전 날짜를 아예 못 고르게 한다 — 서버도 같은
              하한으로 거부하지만, 거부당하고 나서 알게 되는 것보다 낫다 */}
          <DatePicker
            withTime
            min={AD_LAUNCH_DATE}
            value={form.startsAt}
            onChange={(value) => set("startsAt", value)}
          />
        </Field>

        <Field label="게재 종료 (선택)" hint="비우면 무기한입니다.">
          <DatePicker
            withTime
            min={form.startsAt.slice(0, 10) || AD_LAUNCH_DATE}
            value={form.endsAt}
            onChange={(value) => set("endsAt", value)}
          />
        </Field>
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "저장 중…" : product ? "수정" : "등록"}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            취소
          </Button>
        )}
      </div>
    </form>
  );
};

const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  <label className="flex flex-col gap-1.5">
    <span className="text-sm font-medium">{label}</span>
    {children}
    {hint && <span className="text-xs text-neutral-500">{hint}</span>}
  </label>
);

const Select = ({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Record<string, string>;
}) => (
  <select
    value={value}
    onChange={(event) => onChange(event.target.value)}
    className="border-input h-9 rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
  >
    {Object.entries(options).map(([optionValue, label]) => (
      <option key={optionValue} value={optionValue}>
        {label}
      </option>
    ))}
  </select>
);

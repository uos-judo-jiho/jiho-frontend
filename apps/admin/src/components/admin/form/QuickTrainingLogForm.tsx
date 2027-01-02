import { Link } from "@tanstack/react-router";
import { Controller, FormProvider } from "react-hook-form";

import { PageHeader } from "@/components/layouts/PageHeader";
import { Button } from "@/components/ui/button";

import { MobileBodyInput } from "./MarkdownEditor/mobile-body-input";
import { DraftNotice } from "./shared/draft-notice";
import { DateField, ImageField, ParticipantChipsField } from "./shared/fields";
import type { ArticleFormController } from "./shared/use-article-form";

type QuickTrainingLogFormProps = {
  form: ArticleFormController;
  onDetailed: () => void;
};

/**
 * 훈련 직후 휴대폰으로 적는 훈련일지. 날짜·참여 인원·사진·기록만 묻는다.
 * 기록은 한 줄이면 되고, 길게 쓰고 싶으면 전체 화면으로 넓힌다.
 *
 * 제목과 작성자는 미리 채운 값을 쓴다. 고치려면 같은 폼을 그대로 이어 쓰는
 * 자세한 화면으로 넘어간다.
 */
export const QuickTrainingLogForm = ({
  form,
  onDetailed,
}: QuickTrainingLogFormProps) => {
  const {
    control,
    formState: { errors },
    getValues,
  } = form.methods;
  const { title, author } = getValues();

  return (
    <FormProvider {...form.methods}>
      <div className="mb-5 flex items-center justify-between text-sm text-neutral-500">
        <Link to=".." className="py-2 hover:text-neutral-800">
          ← 목록
        </Link>
        <button
          type="button"
          className="py-2 underline hover:text-neutral-800 disabled:opacity-50"
          disabled={form.isUploading}
          onClick={onDetailed}
        >
          자세히 쓰기
        </button>
      </div>
      <PageHeader title="훈련일지 작성" className="mb-5" />

      <DraftNotice form={form} />

      <div className="flex flex-col gap-6 [&_[data-field]]:m-0">
        <DateField label="훈련 날짜" />
        <ParticipantChipsField />
        <ImageField onUploadingChange={form.setIsUploading} />
        <div data-field="description" className="flex flex-col gap-2">
          <label htmlFor="quick-description" className="text-sm font-medium">
            훈련 기록{" "}
            <span className="font-normal text-neutral-500">
              한 줄만 적어도 됩니다
            </span>
          </label>
          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <MobileBodyInput
                id="quick-description"
                placeholder="업어치기 익히기와 자유 대련 5판"
                invalid={Boolean(errors.description)}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          {errors.description && (
            <small role="alert" className="text-red-600">
              {errors.description.type === "too_small"
                ? "한 줄만 적어 주세요."
                : errors.description.message}
            </small>
          )}
        </div>
        <p className="text-sm break-keep text-neutral-500">
          “{title}” 제목으로 {author} 이름을 달아 사이트에 바로 올립니다.
        </p>
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-gray-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button
          type="button"
          className="h-12 w-full text-base"
          disabled={form.isSubmitting || form.isUploading}
          onClick={() =>
            form.submit({
              // 이 화면에 없는 항목이 잘못됐으면 고칠 수 있는 화면으로 간다
              onInvalid: (invalid) => {
                if (invalid.title || invalid.author) onDetailed();
              },
              confirm: false,
            })
          }
        >
          {form.isSubmitting
            ? "올리는 중…"
            : form.isUploading
              ? "사진 올리는 중…"
              : "올리기"}
        </Button>
      </div>
    </FormProvider>
  );
};

import Loading from "@/components/common/Skeletons/Loading";
import { Badge } from "@/components/common/badge";
import { PageHeader } from "@/components/layouts/PageHeader";
import { LikeCount } from "@/features/reaction";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { FormProvider } from "react-hook-form";
import { ButtonContainer } from "../StyledComponent/FormContainer";
import type { ArticleFormController } from "./use-article-form";

type ArticleFormLayoutProps = {
  form: ArticleFormController;
  title: string;
  icon: LucideIcon;
  /** 헤더와 액션 버튼 사이에 들어가는 입력 영역. */
  children: ReactNode;
  /** 액션 버튼 아래에 붙는 영역 (본문 미리보기 등). */
  footer?: ReactNode;
};

/** "1월 1일 04:30" */
const formatSavedAt = (savedAt: number) =>
  new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(savedAt);

/**
 * 게시판별 폼이 공유하는 껍데기 — 헤더 / 액션 버튼 / 저장 중 오버레이.
 *
 * 입력 필드 구성은 게시판마다 달라지므로 children 으로 통째로 받는다. 필드
 * 컴포넌트가 useFormContext 로 폼에 붙을 수 있도록 FormProvider 도 여기서 건다.
 * 저장·삭제 확인은 useArticleForm 이 overlay-kit 으로 직접 띄우므로 여기에는 없다.
 */
export const ArticleFormLayout = ({
  form,
  title,
  icon,
  children,
  footer,
}: ArticleFormLayoutProps) => (
  <FormProvider {...form.methods}>
    {/* 좁은 화면의 새 글에는 사이드바와 경로 표시가 없어 나갈 길을 둔다 */}
    {form.isNew && (
      <Link
        to=".."
        className="mb-4 inline-block text-sm text-neutral-500 hover:text-neutral-800 md:hidden"
      >
        ← 목록
      </Link>
    )}
    <PageHeader
      title={title}
      icon={icon}
      badge={form.readOnly ? <Badge theme="gray">보기 전용</Badge> : null}
      className="mb-6"
      rightElement={
        form.boardId !== undefined && (
          <div className="flex items-center gap-4 text-sm whitespace-nowrap text-neutral-500">
            <LikeCount boardId={form.boardId} />
            {form.canEdit && (
              <Link
                to="/revisions"
                search={{ boardId: form.boardId }}
                className="underline hover:text-neutral-800"
              >
                수정 이력
              </Link>
            )}
          </div>
        )
      }
    />

    {form.restoredAt !== undefined && (
      <div
        role="status"
        className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md bg-gray-100 px-4 py-3 text-sm"
      >
        <span>{formatSavedAt(form.restoredAt)}에 쓰던 글을 불러왔습니다.</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={form.discardDraft}
        >
          새로 쓰기
        </Button>
      </div>
    )}

    {children}

    <ButtonContainer>
      {!form.isNew && !form.gallery && form.canEdit && (
        <Button
          variant="destructive"
          className="mr-2"
          onClick={(event) => {
            event.preventDefault();
            form.remove();
          }}
        >
          삭제
        </Button>
      )}
      <div className="flex gap-2 w-full justify-end">
        <Button
          className="text-primary bg-gray-300 hover:bg-gray-500"
          variant="secondary"
          onClick={(event) => {
            event.preventDefault();
            form.cancel();
          }}
        >
          {form.canEdit ? "취소" : "목록으로"}
        </Button>
        {form.canEdit && (
          <Button
            variant="default"
            className="text-primary bg-blue-500 hover:bg-blue-600"
            onClick={() => form.submit()}
          >
            제출
          </Button>
        )}
      </div>
    </ButtonContainer>

    {form.isSubmitting && (
      <div className="fixed top-0 right-0 bottom-0 left-0 z-10 bg-black/60">
        <div className="flex justify-center items-center h-full">
          <Loading />
        </div>
      </div>
    )}

    {footer}
  </FormProvider>
);

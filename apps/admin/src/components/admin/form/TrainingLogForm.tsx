import { ArticleInfoType } from "@/shared/lib/types/ArticleInfoType";
import { v2ApiModel } from "@packages/api/model";
import { BookOpen } from "lucide-react";
import { useState } from "react";

import { QuickTrainingLogForm } from "./QuickTrainingLogForm";
import { FormContainer } from "./StyledComponent/FormContainer";
import { ArticleFormLayout } from "./shared/article-form-layout";
import { ArticlePreview } from "./shared/article-preview";
import {
  AuthorField,
  DateField,
  DescriptionField,
  ImageField,
  ParticipantField,
  TitleField,
} from "./shared/fields";
import { useArticleForm } from "./shared/use-article-form";

type TrainingLogFormProps = {
  data?: v2ApiModel.BoardDetail;
};

/**
 * 훈련일지 작성/수정 폼.
 *
 * 지호지·공지사항과 달리 태그 자리에 "참여 인원"이 들어가고, 부원 명부에서
 * 검색해 고를 수 있다.
 */
function TrainingLogForm({ data }: TrainingLogFormProps) {
  // 읽기 응답이 곧 폼이 쓰는 모양이라 옮겨 담을 것이 없다 (api#40)
  const article: ArticleInfoType | undefined = data;

  const form = useArticleForm({ type: "training", data: article });
  // 휴대폰에서 새로 쓸 때만 간편 화면으로 연다. 쓰는 도중에 화면을 돌려도
  // 바뀌지 않게 처음 한 번만 본다
  const [isQuick, setIsQuick] = useState(
    () =>
      form.isNew &&
      form.canEdit &&
      window.matchMedia("(max-width: 767px)").matches,
  );

  if (isQuick) {
    return (
      <QuickTrainingLogForm form={form} onDetailed={() => setIsQuick(false)} />
    );
  }

  return (
    <ArticleFormLayout
      form={form}
      title={article ? "훈련일지 수정" : "훈련일지 글쓰기"}
      icon={BookOpen}
      footer={<ArticlePreview type="training" />}
    >
      <FormContainer>
        <div>
          <AuthorField disabled={form.readOnly} fixed={form.isAuthorFixed} />
          <TitleField disabled={form.readOnly} />
          <ParticipantField disabled={form.readOnly} />
          <DateField label="훈련 날짜" disabled={form.readOnly} />
          <ImageField
            disabled={form.readOnly}
            onUploadingChange={form.setIsUploading}
          />
        </div>
      </FormContainer>

      <DescriptionField type="training" disabled={form.readOnly} />
    </ArticleFormLayout>
  );
}

export default TrainingLogForm;

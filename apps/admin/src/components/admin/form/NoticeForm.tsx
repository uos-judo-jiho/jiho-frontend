import { ArticleInfoType } from "@/shared/lib/types/ArticleInfoType";
import { Bell } from "lucide-react";
import { FormContainer } from "./StyledComponent/FormContainer";
import { ArticleFormLayout } from "./shared/article-form-layout";
import { ArticlePreview } from "./shared/article-preview";
import {
  AuthorField,
  DateField,
  DescriptionField,
  ImageField,
  TagField,
  TitleField,
} from "./shared/fields";
import { useArticleForm } from "./shared/use-article-form";

type NoticeFormProps = {
  data?: ArticleInfoType;
};

/** 공지사항 작성/수정 폼. 운영 부원 이상만 저장할 수 있다. */
function NoticeForm({ data }: NoticeFormProps) {
  const form = useArticleForm({ type: "notice", data });

  return (
    <ArticleFormLayout
      form={form}
      title={data ? "공지사항 수정" : "공지사항 글쓰기"}
      icon={Bell}
      footer={<ArticlePreview type="notice" />}
    >
      <FormContainer>
        <div>
          <AuthorField disabled={form.readOnly} fixed={form.isAuthorFixed} />
          <TitleField disabled={form.readOnly} />
          <TagField disabled={form.readOnly} />
          <DateField label="작성일" disabled={form.readOnly} />
          <ImageField
            disabled={form.readOnly}
            onUploadingChange={form.setIsUploading}
          />
        </div>
      </FormContainer>

      <DescriptionField type="notice" disabled={form.readOnly} />
    </ArticleFormLayout>
  );
}

export default NoticeForm;

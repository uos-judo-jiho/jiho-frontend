import { ArticleBody } from "@packages/jds/article";
import { useFormContext, useWatch } from "react-hook-form";

import type { ArticleBoardType } from "../lib/article-permission";
import type { ArticleFormValues } from "../lib/article-schema";

/** "2024-03-05" → "2024. 03. 05." 공개 사이트와 같은 서식 */
const formatDate = (value: string) =>
  value ? `${value.slice(0, 10).split("-").join(". ")}.` : "";

/**
 * 작성 중인 글이 공개 사이트에서 어떻게 보이는지 보여 준다.
 *
 * 본문은 공개 사이트와 같은 컴포넌트(`ArticleBody`)로 그린다. 머리말은 공개
 * 사이트의 `notice-detail-page` · `article-detail` 을 본떴으므로, 그쪽 머리말을
 * 바꾸면 여기도 맞춘다. 색·크기는 같은 토큰(`--jd-*`)을 쓴다.
 */
export const ArticlePreview = ({ type }: { type: ArticleBoardType }) => {
  const { control } = useFormContext<ArticleFormValues>();
  const {
    title = "",
    author = "",
    dateTime = "",
    description = "",
    tags = [],
  } = useWatch({ control });

  const tagList = tags.length > 0 && (
    <ul className="flex flex-wrap gap-1.5">
      {tags.map((tag, index) => (
        <li
          key={`${index}:${tag}`}
          className="inline-flex items-center rounded-full bg-(--jd-surface-subtle) px-2 py-0.5 text-xs font-medium whitespace-nowrap text-(--jd-ink-muted)"
        >
          #{tag}
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="본문 미리보기" className="mt-6 flex flex-col gap-3">
      <div>
        <h3 className="text-lg font-bold">본문 미리보기</h3>
        <p className="text-sm text-neutral-500">
          공개 사이트에 보이는 모양입니다. 첨부한 사진은 나오지 않습니다.
        </p>
      </div>

      <article className="flex flex-col gap-8 rounded-lg border border-gray-200 bg-(--jd-paper) p-5 [font-family:var(--jd-font-sans)] text-(--jd-ink) md:p-10">
        <div className="flex flex-col gap-4 border-b border-(--jd-line-strong) pb-6">
          {type === "notice" && (
            <p className="text-xs font-semibold tracking-[0.18em] text-(--jd-ink-subtle)">
              공지사항
            </p>
          )}
          <h1 className="text-[length:var(--jd-text-title)] leading-(--jd-leading-title) font-extrabold tracking-(--jd-tracking-title) text-balance break-keep text-(--jd-ink-strong)">
            {title}
          </h1>
          {type === "notice" ? (
            <>
              <p className="flex flex-wrap gap-x-2 text-xs text-(--jd-ink-subtle)">
                {[formatDate(dateTime), author].filter(Boolean).join(" · ")}
              </p>
              {tagList}
            </>
          ) : (
            <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {[
                { label: "작성자", value: author },
                { label: "작성일", value: formatDate(dateTime) },
                {
                  label: type === "training" ? "참여 인원" : "카테고리",
                  value: tagList,
                },
              ]
                .filter(({ value }) => value)
                .map(({ label, value }) => (
                  <div key={label} className="flex flex-col gap-2">
                    <dt className="text-(--jd-ink-faint)">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
            </dl>
          )}
        </div>
        <ArticleBody content={description} />
      </article>
    </section>
  );
};

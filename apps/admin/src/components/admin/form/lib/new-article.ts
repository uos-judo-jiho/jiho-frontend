import { format } from "date-fns";

import type { ArticleBoardType } from "./article-permission";
import { EMPTY_ARTICLE_VALUES, type ArticleFormValues } from "./article-schema";

/** 지금까지의 훈련일지는 모두 이 제목이다 */
export const TRAINING_TITLE = "🥋지호 훈련일지🥋";

/**
 * 새 글의 첫 값. 훈련일지는 훈련이 끝나고 바로 적을 수 있게 제목과 오늘 날짜를
 * 채워 둔다. 지호지와 공지는 날짜가 글마다 달라 비워 둔다.
 */
export const newArticleValues = (
  type: ArticleBoardType,
  author: string,
  now = new Date(),
): ArticleFormValues => ({
  ...EMPTY_ARTICLE_VALUES,
  author,
  ...(type === "training" && {
    title: TRAINING_TITLE,
    dateTime: format(now, "yyyy-MM-dd"),
  }),
});

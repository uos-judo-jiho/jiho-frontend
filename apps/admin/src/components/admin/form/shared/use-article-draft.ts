import { useEffect, useState } from "react";
import type { UseFormReturn } from "react-hook-form";

import {
  type ArticleDraft,
  clearDraft,
  readDraft,
  writeDraft,
} from "../lib/article-draft";
import type { ArticleFormValues } from "../lib/article-schema";

/** 처음 열었을 때 쓰다 만 글이 있으면 꺼낸다. 키가 없으면(글 수정) 아무것도 하지 않는다 */
export const useStoredDraft = (
  key: string | undefined,
): ArticleDraft | undefined => {
  const [draft] = useState(() => (key ? readDraft(key) : undefined));
  return draft;
};

/** 값이 바뀔 때마다 브라우저에 저장한다. 폼을 다시 그리지 않는다. */
export const useAutosaveDraft = (
  key: string | undefined,
  methods: UseFormReturn<ArticleFormValues>,
) => {
  const { subscribe } = methods;

  useEffect(() => {
    if (!key) return;
    return subscribe({
      formState: { values: true },
      callback: ({ values }) => writeDraft(key, values),
    });
  }, [key, subscribe]);

  return { clear: () => key && clearDraft(key) };
};

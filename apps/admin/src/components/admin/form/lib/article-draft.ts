import * as z from "zod";

import type { ArticleBoardType } from "./article-permission";
import type { ArticleFormValues } from "./article-schema";
import { TRAINING_TITLE } from "./new-article";

/** 이보다 오래된 글은 되살리지 않고 지운다 */
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

/** 쓰다 만 글이라 비어 있어도 된다. 모양만 확인한다 */
const draftSchema = z.object({
  savedAt: z.number(),
  values: z.object({
    author: z.string(),
    title: z.string(),
    dateTime: z.string(),
    tags: z.array(z.string()),
    description: z.string(),
    images: z.array(
      z.object({ originSrc: z.string(), smallSrc: z.string().nullable() }),
    ),
  }),
});

export type ArticleDraft = z.infer<typeof draftSchema>;

/** 계정마다 따로 둔다 — 한 컴퓨터를 같이 써도 남의 글이 나오지 않는다 */
export const draftKey = (userId: number, type: ArticleBoardType) =>
  `article-draft:${userId}:${type}`;

/** 올리는 도중에 창을 닫으면 남는 표시. 되살려도 이어서 올라가지 않는다 */
const UPLOADING_IMAGE = /!\[[^\]\n]* 올리는 중…\]\(\)\n?/g;

/** 본문에 넣은 사진이 아직 올라가는 중인지. 이때 저장하면 깨진 사진이 남는다 */
export const hasUploadingImage = (description: string) =>
  description.search(UPLOADING_IMAGE) !== -1;

const isBlank = ({
  title,
  description,
  tags,
  images,
}: Omit<ArticleFormValues, "author" | "dateTime">) =>
  // 미리 채워 준 제목만 있으면 아직 쓰지 않은 글이다
  (!title.trim() || title === TRAINING_TITLE) &&
  !description.trim() &&
  tags.length === 0 &&
  images.length === 0;

/**
 * 저장소는 막혀 있거나(시크릿 모드) 가득 찰 수 있다. 자동 저장은 덤이라,
 * 실패하더라도 글쓰기를 멈추게 하지 않는다.
 */
const attempt = <T>(run: () => T): T | undefined => {
  try {
    return run();
  } catch (error) {
    console.warn("article draft:", error);
    return undefined;
  }
};

export const clearDraft = (key: string) => {
  attempt(() => localStorage.removeItem(key));
};

export const writeDraft = (
  key: string,
  values: ArticleFormValues,
  now = Date.now(),
) => {
  if (isBlank(values)) {
    clearDraft(key);
    return;
  }
  attempt(() =>
    localStorage.setItem(
      key,
      JSON.stringify({ savedAt: now, values } satisfies ArticleDraft),
    ),
  );
};

export const readDraft = (
  key: string,
  now = Date.now(),
): ArticleDraft | undefined => {
  const raw = attempt(() => localStorage.getItem(key));
  if (!raw) return undefined;

  const parsed = draftSchema.safeParse(attempt(() => JSON.parse(raw)));
  if (!parsed.success || now - parsed.data.savedAt > MAX_AGE) {
    clearDraft(key);
    return undefined;
  }

  const { savedAt, values } = parsed.data;
  return {
    savedAt,
    values: {
      ...values,
      description: values.description.replace(UPLOADING_IMAGE, ""),
    },
  };
};

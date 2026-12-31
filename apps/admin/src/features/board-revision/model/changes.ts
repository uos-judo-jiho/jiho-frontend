import type { BoardRevision } from "../api";

/** 이력과 지금 글이 함께 갖는 내용 */
export type BoardContent = Pick<
  BoardRevision,
  | "title"
  | "author"
  | "type"
  | "dateTime"
  | "description"
  | "tags"
  | "images"
  | "participants"
>;

export type ContentChange = {
  label: string;
  before: string;
  after: string;
};

const TYPE_LABELS: Record<BoardContent["type"], string> = {
  news: "지호지",
  training: "훈련일지",
  notice: "공지",
};

const orNone = (value: string) => value || "없음";

const fields = (content: BoardContent): [label: string, value: string][] => [
  ["제목", content.title],
  ["작성자", content.author],
  ["종류", TYPE_LABELS[content.type]],
  ["날짜", content.dateTime],
  // 훈련일지는 참여 인원을 태그로 적는다
  [content.type === "training" ? "참여 인원" : "태그", content.tags.join(", ")],
  ["참여 회원", content.participants.map(({ name }) => name).join(", ")],
];

/** 무엇이 어떻게 바뀌었는지. 긴 본문은 글자 수로, 사진은 장수로 줄인다 */
export const describeContentChanges = (
  before: BoardContent,
  after: BoardContent,
): ContentChange[] => {
  const afterFields = fields(after);
  const changes = fields(before).flatMap(([label, value], index) => {
    const next = afterFields[index][1];
    return value === next
      ? []
      : [{ label, before: orNone(value), after: orNone(next) }];
  });

  if (before.description !== after.description) {
    changes.push({
      label: "본문",
      before: `${before.description.length.toLocaleString()}자`,
      after: `${after.description.length.toLocaleString()}자`,
    });
  }

  const added = imagesOnlyIn(after, before).length;
  const removed = imagesOnlyIn(before, after).length;
  if (added > 0 || removed > 0) {
    changes.push({
      label: "사진",
      before: `${before.images.length}장`,
      after: `${after.images.length}장`,
    });
  }

  return changes;
};

export const imagesOnlyIn = (content: BoardContent, other: BoardContent) => {
  const srcs = new Set(other.images.map(({ originSrc }) => originSrc));
  return content.images.filter(({ originSrc }) => !srcs.has(originSrc));
};

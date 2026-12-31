import { useBoardReactions } from "../api";
import { ReactionCount } from "./reaction-count";

/**
 * 글 수정 화면 머리말에 붙는 좋아요 수. 참고할 숫자일 뿐이라 작게 보인다.
 * 실패하면 자리를 비운다 — 글을 고치는 데 필요한 정보가 아니다.
 */
export const LikeCount = ({ boardId }: { boardId: number }) => {
  const { data, isError } = useBoardReactions(boardId);

  return isError ? null : <ReactionCount summary={data} />;
};

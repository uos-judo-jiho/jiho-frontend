import NoticeForm from "@/components/admin/form/NoticeForm";
import { useBoardDetail } from "@/features/board";
import { useParams } from "@tanstack/react-router";

export const NoticeDetail = () => {
  const { id } = useParams({ strict: false });

  // 목록에서 찾아 쓰던 것을 단건 조회로 바꿨다 (api#41)
  const { data } = useBoardDetail(Number(id));

  // 읽기 응답이 곧 폼이 쓰는 모양이다 (api#40)
  return <NoticeForm data={data} />;
};

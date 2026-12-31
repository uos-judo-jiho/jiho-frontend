import TrainingLogForm from "@/components/admin/form/TrainingLogForm";
import { useBoardDetail } from "@/features/board";
import { assert } from "es-toolkit";
import { useParams } from "@tanstack/react-router";

export const TrainingLogDetail = () => {
  const { id } = useParams({ strict: false });

  assert(id !== undefined, "훈련일지 ID가 없습니다.");

  // 종류를 가리지 않는 단건 엔드포인트 하나로 모였다 (api#41)
  const { data: trainingLog } = useBoardDetail(Number(id));

  return <TrainingLogForm data={trainingLog} />;
};

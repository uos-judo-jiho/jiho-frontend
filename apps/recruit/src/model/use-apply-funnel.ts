import { useFunnel } from "@use-funnel/browser";
import { useState } from "react";

import type { QuestionGroup } from "./contract";

/** 확인 화면에서 고치러 왔으면 다음에 확인 화면으로 돌아간다 */
type StepContext = { fromReview?: boolean };

type Options = {
  id: string;
  groups: QuestionGroup[];
  /** 이 그룹들의 답이 모두 맞는지 */
  isComplete: (groups: QuestionGroup[]) => boolean;
};

/**
 * 지원 단계: 안내 → 질문 그룹들 → 확인.
 *
 * **답은 여기에 넣지 않는다.** use-funnel 은 context 를 브라우저 방문 기록
 * (`history.state`)에 저장하므로 연락처와 학번이 그대로 남는다. 답은 React Hook
 * Form 이 메모리에만 둔다.
 */
export const useApplyFunnel = (options: Options) => {
  const { id, groups, isComplete } = options;

  const [steps] = useState(() => {
    const open = (when: () => boolean) => ({
      guard: (_context: unknown): _context is StepContext => when(),
    });
    // 앞 단계의 답이 맞을 때만 열린다. 아니면 use-funnel 이 안내를 보여 준다
    return {
      ...Object.fromEntries(
        groups.map((group, index) => [
          group.id,
          open(() => isComplete(groups.slice(0, index))),
        ]),
      ),
      review: open(() => isComplete(groups)),
    };
  });

  return useFunnel<Record<string, StepContext>>({
    id,
    initial: { step: "intro", context: {} },
    steps,
  });
};

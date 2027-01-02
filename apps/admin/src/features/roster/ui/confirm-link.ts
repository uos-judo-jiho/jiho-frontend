import { openConfirmDialog } from "@/components/common/Modals";
import { formatPublicUserLabel } from "@/features/user/api";

import type { RosterCandidate, RosterMember } from "../api";
import { attendanceLabel, evidenceLabel } from "../model/roster";

/** 남의 출석이 옮겨 가지 않도록 누구와 누구를 잇는지 한 번 더 보여 준다 */
export const confirmLink = (person: RosterMember, candidate: RosterCandidate) =>
  openConfirmDialog({
    title: "같은 사람으로 연결",
    description: `${person.name} 님의 ${attendanceLabel(person)}를 회원 ${formatPublicUserLabel(candidate.user)}의 출석으로 옮깁니다. (${evidenceLabel(candidate)}) 나중에 연결을 풀 수 있습니다.`,
    confirmText: "연결",
  });

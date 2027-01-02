import type { Application } from "../api";

/** 지원자가 부원이 되기까지 어디에 있는지 */
export type MembershipStatus = "applied" | "invited" | "expired" | "joined";

export const membershipOf = (
  {
    joinedAt,
    joinLinkExpiresAt,
    member,
  }: Pick<Application, "joinedAt" | "joinLinkExpiresAt" | "member">,
  now = new Date(),
): MembershipStatus => {
  if (member) return "joined";
  if (!joinedAt) return "applied";
  return joinLinkExpiresAt && new Date(joinLinkExpiresAt) > now
    ? "invited"
    : "expired";
};

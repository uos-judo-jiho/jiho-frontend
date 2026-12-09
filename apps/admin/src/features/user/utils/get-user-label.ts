type LabeledUser = {
  id: number;
  /** 가입 계정 없이 이관된 부원은 이메일이 없다. (api#94) */
  email?: string | null;
  additionalInfo?: {
    name?: string | null;
    generation?: number | null;
  } | null;
};

/**
 * 회원을 한 줄로 부르는 이름. 이름(기수) → 이메일 → `회원 #<id>` 순으로 쓴다.
 * 회원 목록과 커맨드 팔레트가 같은 문구를 쓰도록 한 곳에 둔다.
 */
export const getUserLabel = ({ id, email, additionalInfo }: LabeledUser) => {
  const name = additionalInfo?.name;
  if (name) {
    const generation = additionalInfo?.generation;
    return generation ? `${name} (${generation}기)` : name;
  }
  return email ?? `회원 #${id}`;
};

type Candidate = { name: string | null; graduated: boolean };

/**
 * 눌러서 고를 이름의 순서. 최근 훈련에 자주 나온 사람이 먼저고, 아직 나온 적
 * 없는 재학생이 명부 순서대로 뒤에 온다. 졸업한 부원은 뺀다.
 */
export const participantCandidates = (
  /** 최근 훈련마다의 참여 인원 */
  recentTrainings: string[][],
  users: Candidate[],
): string[] => {
  const graduated = new Set(
    users.filter((user) => user.graduated).map(({ name }) => name),
  );
  // 이름이 같은 재학생이 있으면 그 이름은 남긴다
  const current = users.flatMap(({ name, graduated: done }) =>
    name && !done ? [name] : [],
  );
  for (const name of current) graduated.delete(name);

  const counts = new Map<string, number>();
  for (const names of recentTrainings) {
    for (const name of new Set(names)) {
      if (!graduated.has(name)) counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }

  const byCount = [...counts].sort(([, a], [, b]) => b - a);
  return [...new Set([...byCount.map(([name]) => name), ...current])];
};

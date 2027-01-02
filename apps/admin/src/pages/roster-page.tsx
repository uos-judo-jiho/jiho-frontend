import { useState } from "react";

import { PageHeader } from "@/components/layouts/PageHeader";
import { Input } from "@/components/ui/input";
import { RosterList, RosterSuggestions, useRoster } from "@/features/roster";

/** 계정 없이 훈련에 나온 사람의 명부 */
export const RosterPage = () => {
  const { data: roster, isError } = useRoster();
  const [keyword, setKeyword] = useState("");

  const suggested = roster?.filter(({ candidates }) => candidates.length > 0);
  const shown = roster?.filter(({ name }) => name.includes(keyword.trim()));
  const unlinked = shown?.filter(({ user }) => !user) ?? [];
  const linked = shown?.filter(({ user }) => user) ?? [];

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <PageHeader
        title="부원 명부"
        description="계정 없이 훈련에 나온 사람입니다. 훈련일지에 이름을 적으면 저절로 올라오고, 가입한 회원과 연결하면 지난 출석이 그 회원에게 옮겨 갑니다."
      />

      {!roster || !suggested ? (
        isError ? (
          <p className="text-sm text-red-600">
            명부를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
          </p>
        ) : (
          <p className="text-sm text-neutral-500">불러오는 중…</p>
        )
      ) : roster.length === 0 ? (
        <p className="text-sm text-neutral-500">아직 명부에 사람이 없습니다.</p>
      ) : (
        <>
          {suggested.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-semibold">
                같은 사람인지 확인해 주세요 {suggested.length}명
              </h2>
              <RosterSuggestions people={suggested} />
            </section>
          )}

          <Input
            type="search"
            aria-label="이름으로 찾기"
            placeholder="이름으로 찾기"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />

          <section className="flex flex-col gap-3">
            <h2 className="font-semibold">
              가입하지 않은 사람 {unlinked.length}명
            </h2>
            {unlinked.length > 0 ? (
              <RosterList people={unlinked} everyone={roster} />
            ) : (
              <p className="text-sm text-neutral-500">
                해당하는 사람이 없습니다.
              </p>
            )}
          </section>

          {linked.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-semibold">
                회원과 연결한 사람 {linked.length}명
              </h2>
              <RosterList people={linked} everyone={roster} />
            </section>
          )}
        </>
      )}
    </div>
  );
};

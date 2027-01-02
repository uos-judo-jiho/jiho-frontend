import { useCallback, useEffect, useState } from "react";

import type { JoinPreview } from "@/model/contract";
import { formatDay } from "@/model/date";
import { fetchJoinPreview } from "@/model/join-api";
import { FailedPage, LoadingPage } from "@/pages/status-page";
import { ButtonLink } from "@/ui/button";
import { Actions, ClubMark, Content, Layout } from "@/ui/layout";
import { Title } from "@/ui/title";

import { JoinForm } from "./join-form";

type State =
  | { name: "loading" | "failed" | "invalid" | "joined" }
  | { name: "ready"; preview: JoinPreview };

/** 입부가 확정된 지원자가 받은 링크(`/join#토큰`)로 여는 화면 */
export const JoinPage = ({ token }: { token: string }) => {
  const [state, setState] = useState<State>({ name: "loading" });

  const request = useCallback(
    () =>
      (token ? fetchJoinPreview(token) : Promise.resolve(null)).then(
        (preview) =>
          setState(preview ? { name: "ready", preview } : { name: "invalid" }),
        () => setState({ name: "failed" }),
      ),
    [token],
  );

  useEffect(() => {
    void request();
  }, [request]);

  switch (state.name) {
    case "loading":
      return <LoadingPage />;
    case "failed":
      return (
        <FailedPage
          onRetry={() => {
            setState({ name: "loading" });
            void request();
          }}
        />
      );
    case "invalid":
      return (
        <ResultPage
          title="쓸 수 없는 링크예요"
          description="기간이 지났거나 이미 가입한 링크예요. 운영진에게 새 링크를 부탁해 주세요. 이미 가입했다면 바로 로그인할 수 있어요."
        />
      );
    case "joined":
      return (
        <ResultPage
          title="지호의 부원이 됐어요"
          description="방금 정한 이메일과 비밀번호로 로그인해 주세요. 도장에서 만나요."
        />
      );
    case "ready":
      return (
        <Layout
          aside={
            <p className="text-title font-bold">
              지호에 온 걸
              <br />
              환영해요
            </p>
          }
        >
          <ClubMark />
          <JoinForm
            token={token}
            preview={state.preview}
            deadline={formatDay(state.preview.expiresAt)}
            onJoined={() => setState({ name: "joined" })}
            onInvalid={() => setState({ name: "invalid" })}
          />
        </Layout>
      );
  }
};

const ResultPage = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => (
  <Layout aside={null}>
    <ClubMark />
    <main className="contents">
      <div className="flex flex-1 flex-col justify-center lg:flex-none">
        <Content>
          <Title>{title}</Title>
          <p className="text-ink-muted">{description}</p>
        </Content>
      </div>
      <Actions>
        <ButtonLink href="https://uosjudo.com/login">로그인하기</ButtonLink>
      </Actions>
    </main>
  </Layout>
);

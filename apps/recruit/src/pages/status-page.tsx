import { Button } from "@/ui/button";
import { Actions, ClubMark, Content, Layout } from "@/ui/layout";
import { Title } from "@/ui/title";

export const LoadingPage = () => (
  <Layout aside={null}>
    <ClubMark />
    <p role="status" className="sr-only">
      불러오는 중
    </p>
  </Layout>
);

export const FailedPage = ({ onRetry }: { onRetry: () => void }) => (
  <Layout aside={null}>
    <ClubMark />
    <main className="contents">
      <div className="flex flex-1 flex-col justify-center lg:flex-none">
        <Content>
          <Title>불러오지 못했습니다</Title>
          <p className="text-ink-muted">
            인터넷 연결을 확인하고 다시 시도해 주세요.
          </p>
        </Content>
      </div>
      <Actions>
        <Button onClick={onRetry}>다시 시도</Button>
      </Actions>
    </main>
  </Layout>
);

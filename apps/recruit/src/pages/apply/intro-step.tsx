import type { OpenForm, QuestionGroup } from "@/model/contract";
import { formatDayTime } from "@/model/date";
import { Button } from "@/ui/button";
import { Actions, ClubMark, Content } from "@/ui/layout";
import { Title } from "@/ui/title";

export const IntroStep = ({
  form,
  groups,
  onStart,
}: {
  form: OpenForm;
  groups: QuestionGroup[];
  onStart: () => void;
}) => {
  const count = groups.flatMap((group) => group.questions).length;

  return (
    <>
      <ClubMark />
      <main className="contents">
        <Content>
          <div className="flex flex-col gap-3 pt-6 lg:pt-0">
            <p className="font-semibold text-accent-strong">{form.name}</p>
            <Title autoFocus={false}>
              신입부원을
              <br />
              모집합니다
            </Title>
            <p className="text-ink-muted">
              유도가 처음이어도 괜찮습니다. 구르기와 낙법부터 함께 배웁니다.
            </p>
          </div>

          <dl className="flex flex-col gap-5 rounded-lg bg-surface-subtle p-5">
            <Row term="지원 마감">{formatDayTime(form.closesAt)}</Row>
            <Row term="정규 운동">매주 월, 수, 금 18:00–20:00</Row>
            <Row term="장소">건설공학관 지하 1층</Row>
            <Row term="지원서">질문 {count}개</Row>
          </dl>

          <p className="text-caption text-ink-subtle">
            쓰던 내용은 저장되지 않습니다. 창을 닫거나 새로고침하면 처음부터
            다시 써야 합니다.
          </p>
        </Content>
        <Actions>
          <Button onClick={onStart} disabled={groups.length === 0}>
            지원서 쓰기
          </Button>
        </Actions>
      </main>
    </>
  );
};

const Row = ({
  term,
  children,
}: {
  term: string;
  children: React.ReactNode;
}) => (
  <div className="flex justify-between gap-6">
    <dt className="shrink-0 text-ink-muted">{term}</dt>
    <dd className="text-right font-semibold text-ink-strong">{children}</dd>
  </div>
);

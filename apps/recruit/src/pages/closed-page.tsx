import type { ClosedForm } from "@/model/contract";
import { formatDay } from "@/model/date";
import { ButtonLink, IconLink } from "@/ui/button";
import { InstagramIcon } from "@/ui/instagram-icon";
import { Actions, ClubMark, Content, Layout } from "@/ui/layout";
import { Title } from "@/ui/title";

const SITE_URL = "https://uosjudo.com";
const INSTAGRAM_URL = "https://www.instagram.com/uos_judo/";

/** 받는 중인 지원 폼이 없을 때 */
export const ClosedPage = ({ next }: Pick<ClosedForm, "next">) => (
  <Layout
    aside={
      <p className="text-title font-bold">
        다음 모집에서
        <br />
        만나요
      </p>
    }
  >
    <ClubMark />
    <main className="contents">
      <div className="flex flex-1 flex-col justify-center lg:flex-none">
        <Content>
          <Title autoFocus={false}>지금은 지원 기간이 아니에요</Title>
          {next ? (
            <p className="rounded-lg bg-surface-subtle px-5 py-4">
              <span className="block text-caption text-ink-muted">
                {next.name} 모집 시작
              </span>
              <strong className="text-subheading text-ink-strong">
                {formatDay(next.opensAt)}
              </strong>
            </p>
          ) : (
            <p className="text-ink-muted whitespace-pre-line">
              {
                "신입부원은 학기마다 기간을 정해 모집해요.\n모집이 시작되면 지원할 수 있어요."
              }
            </p>
          )}
          <p className="text-ink-muted whitespace-pre-line">
            그동안 홈페이지에서 훈련 모습과 부원들의 이야기를 만나 보세요.
          </p>
        </Content>
      </div>
      <Actions>
        <div className="flex gap-2.5">
          <ButtonLink href={SITE_URL}>지호 홈페이지 둘러보기</ButtonLink>
          <IconLink href={INSTAGRAM_URL} label="인스타그램 보기">
            <InstagramIcon />
          </IconLink>
        </div>
      </Actions>
    </main>
  </Layout>
);

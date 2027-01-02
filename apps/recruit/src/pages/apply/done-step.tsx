import { ButtonLink } from "@/ui/button";
import { Actions, ClubMark, Content } from "@/ui/layout";
import { Title } from "@/ui/title";

export const DoneStep = ({ name }: { name: string }) => (
  <>
    <ClubMark />
    <main className="contents">
      <div className="flex flex-1 flex-col justify-center lg:flex-none">
        <Content>
          <span
            aria-hidden
            className="flex size-16 items-center justify-center rounded-full bg-accent text-on-accent"
          >
            <svg viewBox="0 0 24 24" className="size-8">
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <Title>
            지원서를
            <br />
            받았습니다
          </Title>
          <p className="text-ink-muted">
            {name} 신입부원 모집에 지원해 주셔서 고맙습니다. 운영진이 지원서를
            읽고 적어 주신 연락처로 직접 알려 드립니다.
          </p>
        </Content>
      </div>
      <Actions>
        <ButtonLink href="https://uosjudo.com">
          지호 홈페이지 둘러보기
        </ButtonLink>
      </Actions>
    </main>
  </>
);

import logo from "@/assets/logo.webp";

const SITE_URL = "https://uosjudo.com";
const INSTAGRAM_URL = "https://www.instagram.com/uos_judo/";

/** 받는 중인 지원 폼이 없을 때. 지원 폼이 생기기 전까지는 늘 이 화면이다 */
export const ClosedPage = () => (
  <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-gutter pt-10 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
    <p className="flex items-center gap-2.5 text-caption font-semibold text-ink-strong">
      <img src={logo} alt="" className="size-9 object-contain" />
      서울시립대학교 유도부 지호
    </p>

    <div className="flex flex-1 flex-col justify-center gap-4 py-12">
      <h1 className="text-title font-bold text-ink-strong">
        지금은 지원 기간이
        <br />
        아닙니다
      </h1>
      <p className="text-body text-ink-muted">
        신입부원은 학기마다 기간을 정해 모집합니다. 모집이 시작되면 이
        페이지에서 지원할 수 있습니다.
      </p>
      <p className="text-body text-ink-muted">
        그동안 홈페이지에서 훈련 모습과 부원들의 이야기를 만나 보세요.
      </p>
    </div>

    <div className="flex flex-col gap-3">
      <a
        href={SITE_URL}
        className="flex min-h-13 items-center justify-center rounded-md bg-inverse px-5 font-semibold text-on-inverse"
      >
        지호 홈페이지 둘러보기
      </a>
      <a
        href={INSTAGRAM_URL}
        className="flex min-h-13 items-center justify-center rounded-md border border-line px-5 font-semibold text-ink"
      >
        인스타그램 보기
      </a>
    </div>
  </main>
);

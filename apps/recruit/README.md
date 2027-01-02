# apps/recruit

신입부원 지원 사이트 ([recruit.uosjudo.com](https://recruit.uosjudo.com)). 받는 중인
지원 폼이 있으면 질문 그룹을 한 단계씩 보여 주고, 없으면 지원 기간이 아니라고 알린다.

## 로컬에서 시험하기

```bash
pnpm dev:recruit          # http://localhost:3004
pnpm dev:recruit --host   # 같은 와이파이의 휴대폰에서도 열기
```

서버 없이 **가짜 API**(`dev/`)로 돈다. 모서리에 떠 있는 `Mock` 버튼을 누르면 상황을
고를 수 있다: 지원 기간, 기간 아님, 모집 예정, 느린 연결, 그리고 제출했을 때의 오류
네 가지. 제출 상황은 새로고침 없이 바뀌어 쓰던 답이 남는다. 버튼은 끌어서 다른
모서리로 옮길 수 있다. 가짜 API 와 이 도구는 배포한 사이트에 들어가지 않는다.

입부가 확정된 지원자가 여는 가입 화면은 `/join#아무값` 으로 연다. `/join#empty` 는
지원서에서 가져온 정보가 없을 때, `/join#used` 는 쓸 수 없는 링크일 때다. 이메일을
`used@` 로 시작하면 이미 가입한 이메일이라고 답한다.

실제 API 로 시험하려면:

```bash
VITE_API_PROXY_TARGET=http://localhost:4000 pnpm dev:recruit
```

## 공유 이미지

메신저 미리보기에 보이는 `public/og-recruit.png` 는 `dev/og.html` 을 1200×630 으로 찍은
것이다. 고치려면 그 파일을 고치고 다시 찍는다. 메신저가 옛 그림을 기억하므로 파일
이름도 바꾸고 `index.html` 의 주소를 맞춘다.

## 지킬 것

- **답은 React Hook Form 에만 둔다.** use-funnel 의 context 에 넣으면 브라우저 방문
  기록에 연락처와 학번이 남는다.
- **검사는 `resolver` 하나로 한다** (`model/answers.ts`). 칸마다 `rules` 를 붙이면
  지나간 단계의 틀린 답이 그대로 제출된다.
- **가입 링크의 토큰을 경로나 쿼리에 넣지 않는다.** `#` 뒤에 두어야 서버의 접속 기록에
  남지 않는다.
- 질문의 종류(전화번호, 학번)를 화면 코드에 적지 않는다. 서버가 준 `input` 대로 그린다.
- 색과 글자 크기는 `packages/jds/src/tokens.css` 의 토큰만 쓴다.

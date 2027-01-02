# apps/recruit

신입부원 지원 사이트 ([recruit.uosjudo.com](https://recruit.uosjudo.com)). 받는 중인
지원 폼이 있으면 질문 그룹을 한 단계씩 보여 주고, 없으면 지원 기간이 아니라고 알린다.

## 로컬에서 시험하기

```bash
pnpm dev:recruit          # http://localhost:3004
pnpm dev:recruit --host   # 같은 와이파이의 휴대폰에서도 열기
```

서버 없이 **가짜 API**(`dev/`)로 돈다. 화면 위의 노란 목록에서 상황을 고른다: 지원
기간, 기간 아님, 다음 모집 있음, 느린 연결, 그리고 제출했을 때의 오류 네 가지.
가짜 API 와 이 목록은 배포한 사이트에 들어가지 않는다.

실제 API 로 시험하려면:

```bash
VITE_API_PROXY_TARGET=http://localhost:4000 pnpm dev:recruit
```

## 지킬 것

- **답은 React Hook Form 에만 둔다.** use-funnel 의 context 에 넣으면 브라우저 방문
  기록에 연락처와 학번이 남는다.
- **검사는 `resolver` 하나로 한다** (`model/answers.ts`). 칸마다 `rules` 를 붙이면
  지나간 단계의 틀린 답이 그대로 제출된다.
- 질문의 종류(전화번호, 학번)를 화면 코드에 적지 않는다. 서버가 준 `input` 대로 그린다.
- 색과 글자 크기는 `packages/jds/src/tokens.css` 의 토큰만 쓴다.

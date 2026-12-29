/**
 * 수상이력 순서 변경에 쓰는 순수 계산들.
 *
 * 서버(`PUT /v2/admin/awards/order`)는 `{ items: [{ id, seq }] }` 를 받고
 * 목록을 `seq` 오름차순으로 내려준다. 새로 등록된 수상이력이 `seq: 1` 을
 * 받으므로(api `awardsRepository.createAward`) 여기서도 1부터 매긴다.
 */

type Identified = { id: number };

/** 화면에 보이는 순서를 그대로 `seq` 1..n 으로 매긴다. */
export const toReorderItems = (
  ordered: readonly Identified[],
): { id: number; seq: number }[] =>
  ordered.map((item, index) => ({ id: item.id, seq: index + 1 }));

/** 끌어다 놓기 전후의 순서가 같은지 — 같으면 요청을 보낼 필요가 없다. */
export const isSameOrder = (
  a: readonly Identified[],
  b: readonly Identified[],
): boolean =>
  a.length === b.length && a.every((item, index) => item.id === b[index]?.id);

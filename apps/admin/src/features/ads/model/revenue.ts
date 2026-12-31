/**
 * 쿠팡 파트너스 수수료를 우리 노출·클릭과 맞춰 단가로 바꾸는 계산.
 *
 * 광고 업계에서 자리의 값어치를 견줄 때 쓰는 값이다. 우리는 광고비를 받는 쪽이고
 * 구매가 일어나야 수입이 생기므로, 단가를 미리 정하는 CPM·CPC 가 아니라 번 돈을
 * 나눠서 구한다.
 */

export type RevenueInput = { commission: number; orders: number | null };

export type RevenueMetrics = {
  /** 노출 1,000회당 수수료(원). 우리 노출이 조회 가능 노출이라 vCPM 과 견줄 수 있다 */
  perThousandViews: number | null;
  /** 클릭 한 번당 수수료(원). 흔히 EPC 라고 부른다 */
  perClick: number | null;
  /** 구매 전환율(%) = 구매 / 클릭. 구매 건수를 적지 않으면 null */
  conversionRate: number | null;
};

const divide = (value: number, by: number) => (by === 0 ? null : value / by);

export const calculateRevenue = (
  { commission, orders }: RevenueInput,
  { impressions, clicks }: { impressions: number; clicks: number },
): RevenueMetrics => ({
  perThousandViews: divide(commission * 1000, impressions),
  perClick: divide(commission, clicks),
  conversionRate: orders === null ? null : divide(orders * 100, clicks),
});

/**
 * 구좌 몫의 추정 수수료. 쿠팡 리포트가 구좌를 구분하지 않으므로 **클릭 비율대로
 * 나눈 추정**이다. 구좌마다 구매 전환율이 같다고 보는 셈이라 실제와 다를 수 있다.
 */
export const shareByClicks = (
  commission: number,
  clicks: number,
  totalClicks: number,
) => (totalClicks === 0 ? null : (commission * clicks) / totalClicks);

/** 입력란의 글자를 수로. 쉼표는 무시하고, 비었거나 수가 아니면 null */
export const parseAmount = (text: string): number | null => {
  const digits = text.replace(/[,\s원건]/g, "");
  return /^\d+$/.test(digits) ? Number(digits) : null;
};

/** 원 단위 표기. 1원 미만의 차이가 의미 있는 값이라 100원 아래는 소수 한 자리까지 */
export const formatWon = (value: number | null) =>
  value === null
    ? "–"
    : `${value.toLocaleString("ko-KR", { maximumFractionDigits: value < 100 ? 1 : 0 })}원`;

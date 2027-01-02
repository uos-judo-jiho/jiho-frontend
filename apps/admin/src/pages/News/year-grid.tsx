import { Link } from "@tanstack/react-router";

import { newsYears } from "@/components/admin/Main/menu";

/** 최근 해부터 고르는 카드. 사이드바와 같은 해를 보여 준다 */
export const YearGrid = ({
  to,
  describe,
}: {
  to: "/news/$year" | "/news/$year/gallery";
  /** 연도 아래에 붙이는 설명 */
  describe?: (year: string) => string;
}) => (
  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
    {newsYears()
      .reverse()
      .map(String)
      .map((year) => (
        <li key={year}>
          <Link
            to={to}
            params={{ year }}
            className="flex flex-col gap-1 rounded-lg border border-gray-200 bg-white p-4 outline-none hover:border-neutral-400 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <span className="font-semibold">{year}년</span>
            {describe && (
              <span className="text-sm text-neutral-500">{describe(year)}</span>
            )}
          </Link>
        </li>
      ))}
  </ul>
);

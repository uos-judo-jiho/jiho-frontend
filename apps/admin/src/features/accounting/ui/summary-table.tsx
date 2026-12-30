import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { AccountingSummary } from "../api";
import { formatWon } from "../lib/format-won";

/** 차트와 같은 값을 표로. 차트를 볼 수 없거나 정확한 금액이 필요할 때 쓴다 */
export const SummaryTable = ({
  groups,
  labelHeader,
}: {
  groups: AccountingSummary["groups"];
  labelHeader: string;
}) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>{labelHeader}</TableHead>
        <TableHead className="text-right">수입</TableHead>
        <TableHead className="text-right">지출</TableHead>
        <TableHead className="text-right">순액</TableHead>
        <TableHead className="text-right">건수</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {groups.map((group) => (
        <TableRow key={group.key}>
          <TableCell className="whitespace-nowrap">{group.label}</TableCell>
          {[group.income, group.expense, group.net].map((value, index) => (
            <TableCell
              key={index}
              className="text-right whitespace-nowrap tabular-nums"
            >
              {formatWon(value)}
            </TableCell>
          ))}
          <TableCell className="text-right tabular-nums">
            {group.count.toLocaleString("ko-KR")}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

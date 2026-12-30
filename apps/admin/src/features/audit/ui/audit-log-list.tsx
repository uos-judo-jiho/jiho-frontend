import { Link } from "@tanstack/react-router";
import { format } from "date-fns";

import { cn } from "@/shared/lib/utils";

import type { AuditLog } from "../api";
import {
  ACTION_LABELS,
  actorName,
  describeChanges,
  isDestructive,
} from "../model/describe";

type AuditLogListProps = {
  logs: AuditLog[];
  /** 대상 하나의 이력을 보는 중이면 대상 이름을 되풀이하지 않는다 */
  hideTarget?: boolean;
};

export const AuditLogList = ({ logs, hideTarget }: AuditLogListProps) => (
  <ol className="flex flex-col divide-y border-y">
    {logs.map((log) => (
      <AuditLogItem key={log.id} log={log} hideTarget={hideTarget} />
    ))}
  </ol>
);

const AuditLogItem = ({
  log,
  hideTarget,
}: {
  log: AuditLog;
  hideTarget?: boolean;
}) => {
  const changes = describeChanges(log);

  return (
    <li className="flex flex-col gap-2 py-4">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <strong
          className={cn(
            "text-sm font-semibold",
            isDestructive(log.action) && "text-red-600",
          )}
        >
          {ACTION_LABELS[log.action] ?? log.action}
        </strong>
        {!hideTarget &&
          log.targetLabel &&
          (log.targetId ? (
            <Link
              to="/audit-logs"
              search={{ targetType: log.targetType, targetId: log.targetId }}
              className="text-sm break-all underline"
              title="이 대상의 이력만 보기"
            >
              {log.targetLabel}
            </Link>
          ) : (
            <span className="text-sm">{log.targetLabel}</span>
          ))}
      </div>

      {changes.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {changes.map(({ key, label, before, value }) => (
            <div key={key} className="contents">
              <dt className="whitespace-nowrap text-neutral-500">{label}</dt>
              <dd className="break-words [overflow-wrap:anywhere]">
                {before !== undefined && (
                  <>
                    <del className="text-neutral-500">{before}</del>
                    <span aria-hidden className="mx-1.5 text-neutral-400">
                      →
                    </span>
                  </>
                )}
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <p className="text-xs text-neutral-500">
        {actorName(log)} ·{" "}
        <time dateTime={log.createdAt}>
          {format(new Date(log.createdAt), "yyyy.MM.dd HH:mm")}
        </time>
        {log.ip && ` · ${log.ip}`}
      </p>
    </li>
  );
};

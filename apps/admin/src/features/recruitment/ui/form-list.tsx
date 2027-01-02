import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

import type { FormSummary } from "../api";
import { formatPeriod } from "../model/period";
import { StatusBadge } from "./status-badge";

export const FormList = ({ forms }: { forms: FormSummary[] }) => (
  <ul className="flex flex-col divide-y border-y">
    {forms.map((form) => (
      <li
        key={form.id}
        className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="flex items-center gap-2">
            <strong className="text-sm font-semibold [overflow-wrap:anywhere]">
              {form.name}
            </strong>
            <StatusBadge status={form.status} />
          </p>
          <p className="text-sm text-neutral-600">{formatPeriod(form)}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" className="flex-1">
            <Link
              to="/recruitment/$formId"
              params={{ formId: String(form.id) }}
              aria-label={`${form.name} 폼 고치기`}
            >
              질문 {form.questionCount}
            </Link>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link
              to="/recruitment/$formId/applications"
              params={{ formId: String(form.id) }}
              aria-label={`${form.name} 지원서 보기`}
            >
              지원서 {form.applicationCount}
            </Link>
          </Button>
        </div>
      </li>
    ))}
  </ul>
);

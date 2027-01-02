import { PageHeader } from "@/components/layouts/PageHeader";

import { YearGrid } from "./year-grid";

const NewsIndex = () => (
  <div className="flex flex-col gap-6">
    <PageHeader title="지호지" description="관리할 연도를 고르세요." />
    <YearGrid to="/news/$year" />
  </div>
);

export default NewsIndex;

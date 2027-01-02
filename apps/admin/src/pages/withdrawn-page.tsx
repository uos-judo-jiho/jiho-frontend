import { PageHeader } from "@/components/layouts/PageHeader";

export const WithdrawnPage = () => (
  <div className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
    <PageHeader
      title="탈퇴했습니다"
      description="계정과 개인정보를 지웠습니다. 그동안 함께해 주셔서 고맙습니다."
    />
    <a href="https://uosjudo.com" className="text-sm underline">
      지호 홈페이지로 가기
    </a>
  </div>
);

import { v2Admin } from "@packages/api";
import { Link } from "@tanstack/react-router";
import { type FormEvent, useRef, useState } from "react";

import { RouterUrl } from "@/app/routers/router-url";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { extractMessage } from "@/shared/lib/extract-message";

const Section = ({ title, items }: { title: string; items: string[] }) => (
  <section className="rounded-lg border border-gray-200 bg-white p-4">
    <h2 className="mb-2 text-sm font-semibold">{title}</h2>
    <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-600">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </section>
);

/** 지워지는 것과 남는 것을 보여 주고, 비밀번호로 본인을 확인한 뒤 탈퇴한다 */
export const WithdrawForm = ({ onDone }: { onDone: () => void }) => {
  const [password, setPassword] = useState("");
  const [isAgreed, setIsAgreed] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  const withdraw = v2Admin.useWithdrawMyAccount({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: onDone,
      onError: () => passwordRef.current?.focus(),
    },
  });
  const error =
    withdraw.error && extractMessage(withdraw.error, "탈퇴하지 못했습니다.");

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (withdraw.isPending) return;
    withdraw.mutate({ data: { password } });
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Section
        title="바로 지워집니다"
        items={[
          "이메일과 비밀번호 (더는 로그인할 수 없습니다)",
          "전화번호, 학번, 학과",
          "입부할 때 낸 지원서",
        ]}
      />
      <Section
        title="활동 기록으로 남습니다"
        items={[
          "이름, 기수, 직책 이력",
          "내가 쓴 글과 활동 사진, 훈련 참여 기록",
          "회계 기록의 작성자 표시",
        ]}
      />
      <p className="text-sm text-neutral-600">
        남는 이름이나 사진도 지우고 싶다면 탈퇴하기 전에 운영진에게 알려 주세요.
      </p>

      <div className="space-y-2">
        <label htmlFor="withdraw-password" className="text-sm font-medium">
          현재 비밀번호
        </label>
        <Input
          ref={passwordRef}
          id="withdraw-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (withdraw.isError) withdraw.reset();
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "withdraw-error" : undefined}
        />
        {error && (
          <p
            id="withdraw-error"
            role="alert"
            className="text-sm whitespace-pre-line text-red-600"
          >
            {error}
          </p>
        )}
      </div>

      <label className="flex items-start gap-2 py-1 text-sm">
        <input
          type="checkbox"
          className="mt-0.5 size-4 shrink-0"
          checked={isAgreed}
          onChange={(event) => setIsAgreed(event.target.checked)}
        />
        지워진 정보는 되돌릴 수 없다는 것을 확인했습니다.
      </label>

      <div className="flex gap-2">
        <Button asChild variant="outline">
          <Link to={RouterUrl.마이페이지.루트}>취소</Link>
        </Button>
        <Button
          type="submit"
          variant="destructive"
          disabled={!password || !isAgreed || withdraw.isPending}
        >
          {withdraw.isPending ? "탈퇴하는 중…" : "탈퇴하기"}
        </Button>
      </div>
    </form>
  );
};

import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  type Application,
  useCancelMembership,
  useCreateJoinLink,
} from "../api";
import { membershipOf } from "../model/membership";

const copy = (url: string) =>
  navigator.clipboard.writeText(url).then(
    () => toast.success("가입 링크를 복사했습니다."),
    () => toast.error("복사하지 못했습니다. 주소를 길게 눌러 복사해 주세요."),
  );

/** 입부를 확정하고 가입 링크를 만든다. 링크는 만든 직후에만 볼 수 있다 */
export const MembershipPanel = ({
  formId,
  application,
  title,
  generation,
  onGenerationChange,
}: {
  formId: number;
  application: Application;
  title: string;
  /** 이 화면에서 마지막으로 쓴 기수. 여러 명을 이어서 확정할 때 다시 쓰지 않는다 */
  generation: string;
  onGenerationChange: (generation: string) => void;
}) => {
  const create = useCreateJoinLink(formId);
  const cancel = useCancelMembership(formId);
  const [url, setUrl] = useState<string | null>(null);
  const status = membershipOf(application);
  const isPending = create.isPending || cancel.isPending;

  if (status === "joined") {
    return (
      <p className="text-sm">
        가입을 마쳤습니다.{" "}
        <Link
          to="/users/$id"
          params={{ id: String(application.member?.id) }}
          className="underline underline-offset-2"
        >
          {application.member?.name || "회원"} 정보 보기
        </Link>
      </p>
    );
  }

  const createLink = (event: React.FormEvent) => {
    event.preventDefault();
    create.mutate(
      {
        applicationId: application.id,
        data: { generation: generation ? Number(generation) : null },
      },
      { onSuccess: ({ data }) => setUrl(data.url) },
    );
  };

  return (
    <form
      onSubmit={createLink}
      aria-label={`${title} 입부 확정`}
      className="flex flex-col gap-3 rounded-lg border p-4 text-sm"
    >
      <p className="text-neutral-600">
        {status === "applied"
          ? "입부를 확정하면 7일 동안 한 번 쓸 수 있는 가입 링크가 나옵니다. 지원자에게 직접 보내 주세요. 가입하면 승인 없이 바로 부원이 됩니다."
          : status === "invited"
            ? `가입을 기다리고 있습니다. 링크는 ${format(new Date(application.joinLinkExpiresAt!), "MM.dd HH:mm")}까지 쓸 수 있습니다.`
            : "가입 링크의 기간이 지났습니다. 다시 만들어 보내 주세요."}
      </p>

      {url && status === "invited" ? (
        <div className="flex gap-2">
          <Input
            readOnly
            value={url}
            aria-label="가입 링크"
            onFocus={(event) => event.target.select()}
          />
          <Button
            type="button"
            className="shrink-0"
            onClick={() => void copy(url)}
          >
            복사
          </Button>
        </div>
      ) : (
        <div className="flex items-end justify-between gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-medium">
              기수{" "}
              <span className="font-normal text-neutral-500">(비워도 됨)</span>
            </span>
            <Input
              inputMode="numeric"
              maxLength={3}
              placeholder="43"
              className="w-24"
              value={generation}
              onChange={({ target }) =>
                onGenerationChange(
                  target.value.replace(/\D/g, "").replace(/^0+/, ""),
                )
              }
            />
          </label>
          <Button type="submit" disabled={isPending}>
            {status === "applied" ? "입부 확정" : "링크 다시 만들기"}
          </Button>
        </div>
      )}

      {url && status === "invited" && (
        <p className="text-neutral-500">
          이 화면을 떠나면 링크를 다시 볼 수 없습니다. 잃어버리면 새로 만들 수
          있고, 그러면 이 링크는 못 쓰게 됩니다.
        </p>
      )}

      {status !== "applied" && (
        <Button
          type="button"
          variant="ghost"
          className="self-start px-0 text-neutral-500 hover:bg-transparent"
          disabled={isPending}
          onClick={() =>
            cancel.mutate(
              {
                applicationId: application.id,
                data: { joined: false, userId: null },
              },
              { onSuccess: () => setUrl(null) },
            )
          }
        >
          입부 확정 취소
        </Button>
      )}
    </form>
  );
};

import { v2Admin } from "@packages/api";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { openConfirmDialog } from "@/components/common/Modals";
import { Button } from "@/components/ui/button";
import { extractMessage } from "@/shared/lib/extract-message";

/** 홈페이지 글에 내 이름이 나오게 할지 본인이 정한다 */
export const PublicationConsent = () => {
  const queryClient = useQueryClient();
  const { data: consent } = v2Admin.useGetMyProfileSuspense({
    axios: { withCredentials: true },
    query: { select: ({ data }) => data.user.publicationConsent },
  });
  const update = v2Admin.useUpdateMyPublicationConsent({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: async (_, { data }) => {
        await Promise.all(
          [
            v2Admin.getGetMyProfileQueryKey(),
            v2Admin.getListAdminUsersQueryKey(),
          ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
        );
        toast.success(
          data.consent
            ? "이제 홈페이지에 이름이 나옵니다."
            : "이제 홈페이지에 이름 대신 “부원”으로 나옵니다.",
        );
      },
      onError: (error) => {
        toast.error(extractMessage(error, "바꾸지 못했습니다."));
      },
    },
  });

  // 묻지 않은 부원(null)의 이름은 지금 나오고 있다
  const isHidden = consent === false;

  const onToggle = async () => {
    const confirmed = await openConfirmDialog({
      title: isHidden ? "이름 게시" : "이름 숨기기",
      description: isHidden
        ? "홈페이지 글의 작성자와 참여 인원에 내 이름이 나옵니다."
        : "홈페이지 글의 작성자와 참여 인원에 이름 대신 “부원”으로 나옵니다. 글 제목과 본문, 사진은 자동으로 가려지지 않으니 지우고 싶은 것이 있으면 운영진에게 알려 주세요.",
      confirmText: isHidden ? "게시하기" : "숨기기",
    });
    if (confirmed) update.mutate({ data: { consent: isHidden } });
  };

  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm break-keep">
        {isHidden
          ? "이름 대신 “부원”으로 나옵니다."
          : "글의 작성자와 참여 인원에 이름이 나옵니다."}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="shrink-0"
        disabled={update.isPending}
        onClick={onToggle}
      >
        {isHidden ? "이름 게시하기" : "이름 숨기기"}
      </Button>
    </div>
  );
};

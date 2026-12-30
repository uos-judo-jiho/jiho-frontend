import { Camera, X } from "lucide-react";
import { type ChangeEvent, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { extractMessage } from "@/shared/lib/extract-message";

import { useUploadReceipt } from "../api";

type ReceiptFieldProps = {
  value: string | null;
  onChange: (url: string | null) => void;
  /** 올리는 동안 저장을 막을 수 있게 알린다 */
  onUploadingChange: (uploading: boolean) => void;
};

/**
 * 영수증 사진. 고르자마자 올려서, 나머지를 적는 동안 업로드가 끝난다.
 * 크기는 서버가 줄인다.
 */
export const ReceiptField = ({
  value,
  onChange,
  onUploadingChange,
}: ReceiptFieldProps) => {
  const upload = useUploadReceipt();
  /** 방금 고른 사진. 올라가는 동안에도 바로 보여준다 */
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const handleSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    onUploadingChange(true);
    try {
      const { data } = await upload.mutateAsync({ data: { file } });
      onChange(data.url);
    } catch (error) {
      setPreview(null);
      toast.error(extractMessage(error, "영수증을 올리지 못했습니다."));
    } finally {
      onUploadingChange(false);
      // 같은 파일을 다시 골라도 change 가 일어나게 비운다
      input.value = "";
    }
  };

  const src = preview ?? value;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative">
        <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50 text-sm font-medium text-neutral-700 focus-within:ring-[3px] focus-within:ring-ring/50">
          {src ? (
            <img
              src={src}
              alt="첨부한 영수증"
              className="max-h-56 w-full object-contain"
            />
          ) : (
            <>
              <Camera aria-hidden className="size-7 text-neutral-500" />
              영수증 찍기 · 사진 고르기
            </>
          )}
          {/* HEIC 를 빼 두면 아이폰이 JPEG 로 바꿔서 준다 (서버가 HEIC 를 못 읽는다) */}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="영수증 사진"
            className="sr-only"
            disabled={upload.isPending}
            onChange={handleSelect}
          />
        </label>
        {src && !upload.isPending && (
          <Button
            type="button"
            size="icon"
            variant="secondary"
            aria-label="영수증 빼기"
            className="absolute top-2 right-2 rounded-full"
            onClick={() => {
              setPreview(null);
              onChange(null);
            }}
          >
            <X aria-hidden />
          </Button>
        )}
      </div>
      <p role="status" className="text-xs text-neutral-500">
        {upload.isPending
          ? "영수증을 올리는 중… 나머지를 먼저 적어도 됩니다."
          : "주소를 아는 사람은 누구나 볼 수 있습니다. 카드·계좌 번호는 가려 주세요."}
      </p>
    </div>
  );
};

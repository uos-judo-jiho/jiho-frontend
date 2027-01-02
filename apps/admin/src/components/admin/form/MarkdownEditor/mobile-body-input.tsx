import { Maximize2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { MarkdownWriter } from "./markdown-writer";
import { useBodyImages } from "./use-body-images";

type MobileBodyInputProps = {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
  invalid?: boolean;
};

/** 짧은 글은 그 자리에서, 긴 글은 전체 화면에서 쓰는 휴대폰용 본문 입력 */
export const MobileBodyInput = ({
  value,
  onChange,
  id,
  placeholder,
  invalid = false,
}: MobileBodyInputProps) => {
  const [isWriting, setIsWriting] = useState(false);
  // 전체 화면을 닫아도 사진 올리기가 이어지도록 여기서 맡는다
  const { addImages } = useBodyImages(value, onChange);

  return (
    <div className="flex flex-col gap-2">
      <Textarea
        id={id}
        rows={3}
        className="max-h-60 min-h-24 resize-none"
        placeholder={placeholder}
        aria-invalid={invalid}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <Button
        type="button"
        variant="outline"
        className="h-11 w-full"
        onClick={() => setIsWriting(true)}
      >
        <Maximize2 aria-hidden className="size-4" />
        크게 쓰기 (제목·목록·사진)
      </Button>
      {isWriting && (
        <MarkdownWriter
          value={value}
          onChange={onChange}
          onAddImages={addImages}
          onClose={() => setIsWriting(false)}
        />
      )}
    </div>
  );
};

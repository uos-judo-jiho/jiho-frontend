import { v2Admin } from "@packages/api";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

import { extractMessage } from "@/shared/lib/extract-message";

/** 본문에 잡아 두는 자리. `article-draft` 와 저장 전 확인이 이 모양을 찾는다 */
const placeholderFor = (fileName: string, text: string) => {
  const name = fileName.replace(/[[\]\n]/g, "");
  let placeholder = `![${name} 올리는 중…]()`;
  // 휴대폰 사진은 이름이 모두 같을 수 있다 (image.jpg)
  for (let n = 2; text.includes(placeholder); n++) {
    placeholder = `![${name} ${n} 올리는 중…]()`;
  }
  return placeholder;
};

/**
 * 본문에 넣을 사진을 올린다. 올리는 동안 자리를 잡아 두고, 끝나면 그 자리를
 * 사진으로 바꾼다. 올리는 중에도 글을 계속 쓸 수 있으므로 늘 최신 본문을 고친다.
 */
export const useBodyImages = (
  value: string,
  onChange: (value: string) => void,
) => {
  const latest = useRef({ value, onChange });
  useEffect(() => {
    latest.current = { value, onChange };
  });
  const { mutateAsync } = v2Admin.useUploadImage({
    axios: { withCredentials: true },
  });

  const replace = (from: string, to: string) => {
    const next = latest.current.value.replace(from, () => to);
    latest.current.value = next;
    latest.current.onChange(next);
  };

  /** `insert` 는 잡아 둔 자리들을 본문의 알맞은 곳에 넣는다 */
  const addImages = async (
    files: File[],
    insert: (placeholders: string) => string,
  ) => {
    let text = latest.current.value;
    const placeholders = files.map((file) => {
      const placeholder = placeholderFor(file.name, text);
      text += placeholder;
      return placeholder;
    });
    const next = insert(placeholders.join("\n"));
    latest.current.value = next;
    latest.current.onChange(next);

    for (const [index, file] of files.entries()) {
      const placeholder = placeholders[index];
      try {
        const { data } = await mutateAsync({ data: { file } });
        replace(placeholder, `![Image](${data.url})`);
      } catch (error) {
        console.error("Image upload failed:", error);
        toast.error(extractMessage(error, "사진을 올리지 못했습니다."));
        // 깨진 이미지 문법을 남기면 글쓴이가 직접 찾아 지워야 한다
        replace(placeholder, "");
      }
    }
  };

  return { addImages };
};

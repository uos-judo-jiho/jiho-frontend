import { ArticleBody } from "@packages/jds/article";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Bold,
  Heading,
  ImagePlus,
  Link,
  List,
  ListOrdered,
  type LucideIcon,
  TextQuote,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

import {
  continueBlock,
  insertLines,
  insertLink,
  keepSelection,
  type TextState,
  toggleBlock,
  toggleBold,
} from "./markdown-edit";
import { useVisualViewport } from "./use-visual-viewport";

type MarkdownWriterProps = {
  value: string;
  onChange: (value: string) => void;
  onAddImages: (
    files: File[],
    insert: (placeholders: string) => string,
  ) => void;
  onClose: () => void;
};

const TOOLS: {
  label: string;
  icon: LucideIcon;
  apply: (state: TextState) => TextState;
}[] = [
  { label: "제목", icon: Heading, apply: (s) => toggleBlock(s, "heading") },
  { label: "굵게", icon: Bold, apply: toggleBold },
  { label: "목록", icon: List, apply: (s) => toggleBlock(s, "bullet") },
  { label: "번호", icon: ListOrdered, apply: (s) => toggleBlock(s, "number") },
  { label: "인용", icon: TextQuote, apply: (s) => toggleBlock(s, "quote") },
  { label: "링크", icon: Link, apply: insertLink },
];

const TOOL_CLASS =
  "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] text-neutral-700 active:bg-neutral-100 disabled:opacity-30";

/** 안드로이드의 뒤로 가기로 글쓰기 화면만 닫는다. 지원하지 않는 브라우저는 그대로 둔다 */
const useCloseOnBack = (onClose: () => void) => {
  const latest = useRef(onClose);
  useEffect(() => {
    latest.current = onClose;
  });
  useEffect(() => {
    const { CloseWatcher } = window as typeof window & {
      CloseWatcher?: new () => EventTarget & { destroy: () => void };
    };
    if (!CloseWatcher) return;
    const watcher = new CloseWatcher();
    watcher.addEventListener("close", () => latest.current());
    return () => watcher.destroy();
  }, []);
};

/**
 * 휴대폰용 전체 화면 글쓰기. 마크다운 기호를 몰라도 키보드 바로 위의 버튼으로
 * 제목·목록·사진을 넣는다. 적는 대로 폼에 반영되어 닫아도 내용이 남는다.
 */
export const MarkdownWriter = ({
  value,
  onChange,
  onAddImages,
  onClose,
}: MarkdownWriterProps) => {
  const [isPreview, setIsPreview] = useState(false);
  const area = useVisualViewport();
  useCloseOnBack(onClose);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  /** 마지막으로 알던 본문과 커서. 사진을 고르는 동안에는 입력란에 커서가 없다 */
  const known = useRef<TextState>({
    text: value,
    start: value.length,
    end: value.length,
  });

  const remember = ({
    value: text,
    selectionStart,
    selectionEnd,
  }: HTMLTextAreaElement) => {
    known.current = { text, start: selectionStart, end: selectionEnd };
  };

  const edit = (next: TextState) => {
    known.current = next;
    onChange(next.text);
  };

  // 본문을 코드로 바꾸면 브라우저가 커서를 맨 끝으로 보내므로 되돌려 놓는다
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    if (known.current.text !== value) {
      known.current = keepSelection(known.current, value);
    }
    const { start, end } = known.current;
    if (textarea.selectionStart !== start || textarea.selectionEnd !== end) {
      textarea.setSelectionRange(start, end);
    }
  }, [value, isPreview]);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            textareaRef.current?.focus();
          }}
          className="fixed inset-x-0 z-50 flex flex-col bg-white outline-none"
          style={{ top: area.top, height: area.height }}
        >
          <header className="flex shrink-0 items-center justify-between border-b border-gray-200 px-4 py-2">
            <Dialog.Title className="text-base font-semibold">
              본문 쓰기
            </Dialog.Title>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                aria-pressed={isPreview}
                onClick={() => setIsPreview(!isPreview)}
              >
                {isPreview ? "이어 쓰기" : "미리보기"}
              </Button>
              <Button type="button" onClick={onClose}>
                완료
              </Button>
            </div>
          </header>

          {isPreview ? (
            <div className="min-h-0 flex-1 overflow-y-auto bg-(--jd-paper) p-4 [font-family:var(--jd-font-sans)] text-(--jd-ink)">
              {value.trim() ? (
                <ArticleBody content={value} />
              ) : (
                <p className="text-sm text-neutral-500">
                  아직 쓴 글이 없습니다.
                </p>
              )}
            </div>
          ) : (
            <>
              <textarea
                ref={textareaRef}
                aria-label="본문"
                className="min-h-0 w-full flex-1 resize-none overscroll-contain p-4 text-base leading-relaxed outline-none"
                placeholder="편하게 적어 주세요. 제목이나 목록은 아래 버튼으로 넣습니다."
                value={value}
                onSelect={(event) => remember(event.currentTarget)}
                onChange={({ currentTarget }) => {
                  const continued = continueBlock(
                    value,
                    currentTarget.value,
                    currentTarget.selectionStart,
                  );
                  if (continued) {
                    edit(continued);
                    return;
                  }
                  remember(currentTarget);
                  onChange(currentTarget.value);
                }}
              />
              <div
                role="toolbar"
                aria-label="서식"
                className="flex h-14 shrink-0 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] [box-sizing:content-box]"
                // 버튼을 눌러도 키보드가 내려가지 않게 커서를 본문에 둔다
                onMouseDown={(event) => event.preventDefault()}
              >
                {TOOLS.map(({ label, icon: Icon, apply }) => (
                  <button
                    key={label}
                    type="button"
                    className={TOOL_CLASS}
                    onClick={() => {
                      edit(apply(known.current));
                      textareaRef.current?.focus();
                    }}
                  >
                    <Icon aria-hidden className="size-5" />
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  className={TOOL_CLASS}
                  onClick={() => fileRef.current?.click()}
                >
                  <ImagePlus aria-hidden className="size-5" />
                  사진
                </button>
              </div>
            </>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            aria-label="본문에 넣을 사진"
            onChange={({ currentTarget }) => {
              const files = Array.from(currentTarget.files ?? []);
              // 같은 사진을 다시 골라도 알 수 있게 비운다
              currentTarget.value = "";
              if (files.length === 0) return;
              onAddImages(files, (placeholders) => {
                known.current = insertLines(known.current, placeholders);
                return known.current.text;
              });
            }}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

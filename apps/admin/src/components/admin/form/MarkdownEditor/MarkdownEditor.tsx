import { HelpMarkdown } from "@/components/admin/form/Help/HelpMarkdown";
import { Button } from "@/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { ArticleBody } from "@packages/jds/article";
import MDEditor from "@uiw/react-md-editor";
import "@uiw/react-md-editor/markdown-editor.css";
import { useState } from "react";
import { toast } from "sonner";

import { insertLines } from "./markdown-edit";
import { useBodyImages } from "./use-body-images";

type MarkdownEditorProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  /** 입력 textarea 의 id. 라벨과 오류 이동이 쓴다 */
  id?: string;
  invalid?: boolean;
};

type EditorMode = "edit" | "preview" | "live";

const MODES: { value: EditorMode; label: string }[] = [
  { value: "edit", label: "편집" },
  { value: "live", label: "실시간 프리뷰" },
  { value: "preview", label: "프리뷰" },
];

/**
 * 에디터 기본 높이(px).
 *
 * 800 이었는데 1080p 노트북에서는 그것만으로 화면을 거의 다 먹어서, 아래의
 * 저장 버튼까지 가려면 폼을 한참 스크롤해야 했다. 560 으로 줄이고 대신
 * 드래그바를 켜서 긴 글을 쓸 때는 쓰는 사람이 직접 늘리게 한다 — 어떤 숫자를
 * 골라도 화면 크기마다 맞지 않으므로 손잡이를 주는 쪽이 낫다.
 */
const DEFAULT_HEIGHT = 560;

export const MarkdownEditor = ({
  value,
  onChange,
  disabled = false,
  placeholder,
  id,
  invalid = false,
}: MarkdownEditorProps) => {
  const [mode, setMode] = useState<EditorMode>("live");
  const [isDragOver, setIsDragOver] = useState(false);
  const { addImages } = useBodyImages(value, onChange);

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);

    const imageFiles = Array.from(event.dataTransfer.files).filter((file) =>
      file.type.startsWith("image/"),
    );

    if (imageFiles.length === 0) {
      toast.warning("이미지 파일만 업로드할 수 있습니다.");
      return;
    }

    void addImages(
      imageFiles,
      (placeholders) =>
        insertLines(
          { text: value, start: value.length, end: value.length },
          placeholders,
        ).text,
    );
  };

  const handleDragEnter = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();

    const hasImageFile = Array.from(event.dataTransfer.items).some((item) =>
      item.type.startsWith("image/"),
    );

    if (hasImageFile) setIsDragOver(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();

    // 에디터 영역을 완전히 벗어났을 때만 끈다 — 안쪽 요소를 지날 때마다
    // dragleave 가 오므로 좌표로 확인한다
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const { clientX: x, clientY: y } = event;

    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setIsDragOver(false);
    }
  };

  if (disabled) {
    return (
      <div className="markdown-editor-styles w-full">
        <ArticleBody content={value} />
        <CharacterCount value={value} />
      </div>
    );
  }

  return (
    <div className="markdown-editor-container markdown-editor-styles w-full">
      <div className="mb-3 flex items-center justify-between gap-2">
        {/*
          예전에는 bg-blue-600 · border-gray-300 을 직접 써서 admin 의 다른
          버튼들과 색·높이가 달랐다. shadcn Button 으로 바꿔 팔레트를 따른다
        */}
        <div className="flex gap-1">
          {MODES.map(({ value: modeValue, label }) => (
            <Button
              key={modeValue}
              type="button"
              size="sm"
              variant={mode === modeValue ? "default" : "outline"}
              aria-pressed={mode === modeValue}
              onClick={() => setMode(modeValue)}
            >
              {label}
            </Button>
          ))}
        </div>
        <HelpMarkdown />
      </div>

      <div
        className={cn(
          "relative rounded-lg border-2 border-dashed transition-colors duration-200",
          isDragOver
            ? "border-primary bg-primary/5 before:pointer-events-none before:absolute before:top-1/2 before:left-1/2 before:z-10 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-lg before:bg-primary/90 before:px-6 before:py-3 before:font-medium before:text-primary-foreground before:content-['📁_이미지를_여기에_드롭하세요']"
            : "border-transparent",
        )}
        onDrop={handleDrop}
        onDragOver={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
      >
        <MDEditor
          value={value}
          onChange={(next) => onChange(next ?? "")}
          preview={mode}
          height={DEFAULT_HEIGHT}
          // 긴 글에서는 쓰는 사람이 직접 높이를 늘릴 수 있어야 한다
          visibleDragbar
          minHeight={320}
          maxHeight={1200}
          overflow
          // textareaProps 에 height 를 넣지 않는다. 라이브러리는 입력
          // textarea 를 `position:absolute; height:100%` 로 두어 내용에 따라
          // 자라는 하이라이트 층(.w-md-editor-text-pre, pointer-events:none)에
          // 맞춘다. 여기서 px 를 박으면 그 높이를 넘는 아래쪽 클릭이 textarea 를
          // 비켜 가 캐럿이 잡히지 않는다 — 긴 글에서 "아래를 눌러도 커서가 안
          // 간다" 던 원인이다
          textareaProps={{ id, placeholder, "aria-invalid": invalid }}
          // 기본 프리뷰(GitHub 모양) 대신 공개 사이트와 같은 본문을 그린다
          components={{
            preview: (source) => <ArticleBody content={source} />,
          }}
          data-color-mode="light"
        />
      </div>

      <CharacterCount value={value} />
    </div>
  );
};

const CharacterCount = ({ value }: { value: string }) => (
  <p className="mt-2 text-right text-sm text-muted-foreground tabular-nums">
    {value.length.toLocaleString()}자
  </p>
);

export default MarkdownEditor;

import { extractMessage } from "@/shared/lib/extract-message";
import { cn } from "@/shared/lib/utils";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { v2Admin } from "@packages/api";
import React, {
  ChangeEvent,
  DragEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Camera, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import {
  InputContainer,
  PreviewContainer,
  PreviewImg,
  PreviewImgContainer,
  StyledLabel,
  TagDeleteButton,
} from "../StyledComponent/FormContainer";

type ImageUploaderProps = {
  /** 업로드된 이미지 URL 목록. 폼이 들고 있는 값을 그대로 받는다. */
  value: string[];
  onChange: (next: string[]) => void;
  imageLimit?: number;
  disabled?: boolean;
  /** 올리는 동안 저장을 막을 수 있게 알린다 */
  onUploadingChange: (uploading: boolean) => void;
};

/** HEIC 를 빼 두면 아이폰이 JPEG 로 바꿔서 준다 (서버가 HEIC 를 못 읽는다) */
const ACCEPT = "image/jpeg,image/png,image/webp";

interface SortableItemProps {
  id: string;
  index: number;
  onDelete: (event: React.MouseEvent<HTMLButtonElement>, index: number) => void;
  disabled?: boolean;
}

const SortableImage = ({
  id,
  index,
  onDelete,
  disabled = false,
}: SortableItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <PreviewImgContainer
      ref={setNodeRef}
      style={style}
      key={id}
      className="group aspect-square overflow-hidden rounded-md border border-gray-300 bg-gray-100 relative"
    >
      <div
        {...attributes}
        {...listeners}
        className={cn(
          "w-full h-full",
          disabled ? "cursor-default" : "cursor-grab active:cursor-grabbing",
        )}
      >
        <div className="w-full h-full flex items-center justify-center">
          <PreviewImg src={id} className="h-full" />
        </div>
      </div>
      {!disabled && (
        <TagDeleteButton
          type="button"
          aria-label={`${index + 1}번째 사진 삭제`}
          // 손가락으로 쓰는 화면에는 마우스를 올린 상태가 없어 늘 보여 준다
          className="absolute top-1 right-1 bg-white/90 border border-black/30 rounded-full text-black flex items-center justify-center size-8 shadow-sm z-20 transition-opacity [@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          onClick={(event) => onDelete(event, index)}
        >
          <X aria-hidden className="size-4" />
        </TagDeleteButton>
      )}
      <div className="absolute bottom-1 left-1 bg-white/50 text-black-600 size-5 rounded flex items-center justify-center text-xs">
        {index + 1}
      </div>
    </PreviewImgContainer>
  );
};

const ImageUploader = ({
  value,
  onChange,
  imageLimit = 10,
  disabled = false,
  onUploadingChange,
}: ImageUploaderProps) => {
  /** 올리는 중인 사진 수 */
  const [uploadingCount, setUploadingCount] = useState(0);
  // 올리는 동안 사진을 지우거나 순서를 바꿔도 끝났을 때 되돌아가지 않게 한다
  const latestValue = useRef(value);
  useEffect(() => {
    latestValue.current = value;
  }, [value]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isUploading = uploadingCount > 0;
  const isFull = value.length >= imageLimit;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const imageUploadMutation = v2Admin.useUploadImage({
    axios: {
      withCredentials: true,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  });

  const handleFiles = async (files: FileList | File[]) => {
    const currentCount = value.length;
    // 끌어다 놓기는 잠긴 입력칸을 거치지 않는다
    if (uploadingCount > 0) return;
    if (isFull) {
      toast.warning(`사진은 최대 ${imageLimit}장까지 추가할 수 있습니다.`);
      return;
    }

    const fileArr = Array.from(files).slice(0, imageLimit - currentCount);

    if (fileArr.length === 0) return;

    for (const file of fileArr) {
      if (!file.type.startsWith("image/")) {
        toast.error("이미지 파일만 업로드할 수 있습니다.");
        return;
      }
    }

    setUploadingCount(fileArr.length);
    onUploadingChange(true);
    // 하나가 실패해도 올라간 사진은 남긴다
    const results = await Promise.allSettled(
      fileArr.map((file) =>
        imageUploadMutation.mutateAsync({ data: { file } }),
      ),
    );
    setUploadingCount(0);
    onUploadingChange(false);

    const uploaded = results.flatMap((result) =>
      result.status === "fulfilled" ? [result.value.data.url] : [],
    );
    const failed = results.filter((result) => result.status === "rejected");

    if (uploaded.length > 0) onChange([...latestValue.current, ...uploaded]);
    if (failed.length > 0) {
      console.error("image upload failed:", failed);
      toast.error(
        extractMessage(
          failed[0].reason,
          `사진 ${failed.length}장을 올리지 못했습니다.`,
        ),
      );
    }
  };

  const onDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleFiles(e.dataTransfer.files);
    }
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await handleFiles(e.target.files);
      e.target.value = "";
    }
  };

  const deleteImg = (
    event: React.MouseEvent<HTMLButtonElement>,
    index: number,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    onChange(value.filter((_url, current) => current !== index));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = value.indexOf(active.id as string);
      const newIndex = value.indexOf(over.id as string);

      onChange(arrayMove(value, oldIndex, newIndex));
    }
  };

  return (
    <InputContainer data-field="images">
      <StyledLabel htmlFor="file">
        사진 {value.length}/{imageLimit}
      </StyledLabel>
      <div
        className={cn(
          "flex flex-col items-center justify-center border border-dashed rounded-lg p-4 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          disabled
            ? "border-gray-200 bg-gray-50 cursor-not-allowed"
            : isDragging
              ? "border-primary bg-muted cursor-pointer"
              : "border-gray-300 bg-background cursor-pointer",
        )}
        style={{ minHeight: 120 }}
        onDrop={disabled ? undefined : onDrop}
        onDragOver={disabled ? undefined : onDragOver}
        onDragLeave={disabled ? undefined : onDragLeave}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(event) => {
          if (disabled || (event.key !== "Enter" && event.key !== " ")) return;
          event.preventDefault();
          inputRef.current?.click();
        }}
        tabIndex={disabled ? -1 : 0}
        role="button"
        aria-label="사진 고르기"
        aria-disabled={disabled}
      >
        <input
          ref={inputRef}
          id="file"
          accept={ACCEPT}
          type="file"
          name="file"
          onChange={onFileChange}
          multiple
          className="hidden"
          disabled={disabled || isFull || isUploading}
        />
        {!disabled &&
          (isUploading ? (
            <Loader2
              aria-hidden
              className="mb-1.5 size-7 animate-spin text-neutral-500"
            />
          ) : (
            <Camera aria-hidden className="mb-1.5 size-7 text-neutral-500" />
          ))}
        <span role="status" className="text-sm text-gray-500 text-center">
          {disabled
            ? "이미지 업로드 권한이 없습니다."
            : isUploading
              ? `사진 ${uploadingCount}장을 올리는 중…`
              : "사진 찍기 · 사진 고르기"}
        </span>
        {!disabled && (
          <span className="text-xs text-gray-400 mt-1">
            여러 장을 한 번에 고르거나 끌어다 놓을 수 있습니다.
          </span>
        )}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={value} strategy={rectSortingStrategy}>
          <PreviewContainer className="grid-rows-none grid-cols-3 md:grid-cols-5">
            {value.map((url, index) => (
              <SortableImage
                key={url}
                id={url}
                index={index}
                onDelete={deleteImg}
                disabled={disabled}
              />
            ))}
          </PreviewContainer>
        </SortableContext>
      </DndContext>
    </InputContainer>
  );
};

export default ImageUploader;

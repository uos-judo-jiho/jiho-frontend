import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/shared/lib/utils";

import { type Award, useReorderAwards } from "../api";
import { toOrderItems } from "../model/award";

const SortableAward = ({ award }: { award: Award }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: award.id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex items-center gap-2 bg-neutral-50 py-1",
        isDragging && "relative z-10 shadow-md",
      )}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        aria-label={`${award.title} 옮기기`}
        // 손잡이에서 시작한 손가락 움직임은 화면 스크롤로 쓰지 않는다
        className="flex size-11 shrink-0 cursor-grab touch-none items-center justify-center text-neutral-500"
        {...attributes}
        {...listeners}
      >
        <GripVertical aria-hidden className="size-5" />
      </button>
      <span className="min-w-0 flex-1 break-keep">{award.title}</span>
    </li>
  );
};

/** 사이트에 보이는 순서를 바꾼다. 저장을 눌러야 반영된다 */
export const AwardReorder = ({
  awards,
  onDone,
}: {
  awards: Award[];
  onDone: () => void;
}) => {
  const [ordered, setOrdered] = useState(awards);
  const reorder = useReorderAwards();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const isChanged = ordered.some(({ id }, index) => id !== awards[index]?.id);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setOrdered((prev) =>
      arrayMove(
        prev,
        prev.findIndex(({ id }) => id === active.id),
        prev.findIndex(({ id }) => id === over.id),
      ),
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="sticky top-0 z-20 max-md:top-14 flex items-center justify-between gap-3 bg-neutral-50 py-2">
        <p className="text-sm text-neutral-500">손잡이를 끌어 옮기세요.</p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onDone}>
            취소
          </Button>
          <Button
            type="button"
            disabled={!isChanged || reorder.isPending}
            onClick={() =>
              reorder.mutate(
                { data: { items: toOrderItems(ordered) } },
                { onSuccess: onDone },
              )
            }
          >
            {reorder.isPending ? "저장 중…" : "순서 저장"}
          </Button>
        </div>
      </div>
      <DndContext
        sensors={sensors}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={ordered} strategy={verticalListSortingStrategy}>
          <ul className="divide-y divide-gray-200 border-y border-gray-200">
            {ordered.map((award) => (
              <SortableAward key={award.id} award={award} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
};

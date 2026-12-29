// TODO: 리펙토링 필요

import FormContainer from "@/components/admin/form/FormContainer";
import {
  NewArticleButton,
  FormContainer as SectionContainer,
  StyledInput,
} from "@/components/admin/form/StyledComponent/FormContainer";
import { openConfirmDialog } from "@/components/common/Modals";
import Row from "@/components/layouts/Row";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { v2Admin, v2Api } from "@packages/api";
import { v2ApiModel } from "@packages/api/model";
import { useQueryClient } from "@tanstack/react-query";
import {
  useEffect,
  useState,
  type CSSProperties,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { toast } from "sonner";
import { isSameOrder, toReorderItems } from "./reorder";

const emptyForm = {
  title: "",
  gold: 0,
  silver: 0,
  bronze: 0,
  menGroup: 0,
  womenGroup: 0,
  group: 0,
};

type AwardFormState = typeof emptyForm;

type AwardItem = v2ApiModel.Award;

type SortableRowProps = {
  id: number;
  children: ReactNode;
  handle: ReactNode;
};

const SortableRow = ({ id, children, handle }: SortableRowProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <tr ref={setNodeRef} style={style}>
      {children}
      <td className="px-3 py-3 text-center">
        <button
          ref={setActivatorNodeRef}
          className="text-slate-600 hover:text-slate-900"
          {...attributes}
          {...listeners}
          type="button"
          aria-label="순서 변경"
        >
          {handle}
        </button>
      </td>
    </tr>
  );
};

export const Awards = () => {
  const queryClient = useQueryClient();
  const [createValues, setCreateValues] = useState<AwardFormState>(emptyForm);
  const [editValues, setEditValues] = useState<AwardFormState>(emptyForm);
  const [editingAwardId, setEditingAwardId] = useState<number | null>(null);
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [orderedAwards, setOrderedAwards] = useState<AwardItem[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const {
    data: awards = [],
    isLoading,
    refetch,
  } = v2Api.useListAwards(undefined, {
    // 첫 인자는 limit/offset 쿼리 파라미터 자리다. 관리 화면은 전체를 다루므로
    // undefined 를 넘긴다.
    query: {
      // 다른 목록과 같은 봉투 키 — 옛 `awards` 키는 deprecated (api#41)
      select: (response) => response.data.items,
    },
  });

  const invalidateAwards = () => {
    queryClient.invalidateQueries({
      queryKey: v2Api.getListAwardsQueryKey(),
    });
  };

  const createAwardMutation = v2Admin.useCreateAward({
    mutation: {
      onSuccess: () => {
        invalidateAwards();
        setCreateValues(emptyForm);
        setIsCreateOpen(false);
      },
      onError: (error) => {
        console.error("award create failed:", error);
        toast.error("수상이력 등록에 실패했습니다.");
      },
    },
    axios: {
      withCredentials: true,
    },
  });

  const updateAwardMutation = v2Admin.useUpdateAward({
    mutation: {
      onSuccess: () => {
        invalidateAwards();
        cancelEdit();
      },
      onError: (error) => {
        console.error("award update failed:", error);
        toast.error("수상이력 수정에 실패했습니다.");
      },
    },
    axios: {
      withCredentials: true,
    },
  });

  const deleteAwardMutation = v2Admin.useDeleteAward({
    mutation: {
      onSuccess: invalidateAwards,
      onError: (error) => {
        console.error("award delete failed:", error);
        toast.error("수상이력 삭제에 실패했습니다.");
      },
    },
    axios: {
      withCredentials: true,
    },
  });

  const reorderAwardsMutation = v2Admin.useReorderAwards({
    mutation: {
      onSuccess: () => {
        invalidateAwards();
        setIsReorderMode(false);
        toast.success("수상이력 순서를 저장했습니다.");
      },
      onError: (error) => {
        console.error("award reorder failed:", error);
        // 저장에 실패하면 순서 변경 모드를 유지한다 — 끌어다 놓은 결과를
        // 화면에서 지워 버리면 무엇을 다시 해야 하는지 알 수 없다.
        toast.error("순서 저장에 실패했습니다.");
      },
    },
    axios: {
      withCredentials: true,
    },
  });

  const handleNumberChange = (
    setter: Dispatch<SetStateAction<AwardFormState>>,
    key: keyof AwardFormState,
    value: string,
  ) => {
    setter((prev) => ({
      ...prev,
      [key]: Number(value),
    }));
  };

  const handleTextChange = (
    setter: Dispatch<SetStateAction<AwardFormState>>,
    value: string,
  ) => {
    setter((prev) => ({
      ...prev,
      title: value,
    }));
  };

  const handleCreate = () => {
    createAwardMutation.mutate({ data: createValues });
  };

  const startEdit = (award: AwardItem) => {
    setEditingAwardId(award.id);
    setEditValues({
      title: award.title,
      gold: award.gold,
      silver: award.silver,
      bronze: award.bronze,
      menGroup: award.menGroup,
      womenGroup: award.womenGroup,
      group: award.group,
    });
  };

  const cancelEdit = () => {
    setEditingAwardId(null);
    setEditValues(emptyForm);
  };

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    setOrderedAwards((prev) => {
      const oldIndex = prev.findIndex((item) => item.id === active.id);
      const newIndex = prev.findIndex((item) => item.id === over.id);

      if (oldIndex < 0 || newIndex < 0) {
        return prev;
      }

      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const handleUpdate = async () => {
    if (editingAwardId === null) return;

    const confirmed = await openConfirmDialog({
      title: "수상이력 수정",
      description: "수상이력을 수정할까요?",
      confirmText: "수정",
    });

    if (!confirmed) return;

    updateAwardMutation.mutate({ awardId: editingAwardId, data: editValues });
  };

  const handleDelete = async (awardId: number) => {
    const confirmed = await openConfirmDialog({
      title: "수상이력 삭제",
      description: "수상이력을 삭제할까요? 삭제한 뒤에는 되돌릴 수 없습니다.",
      confirmText: "삭제",
      destructive: true,
    });

    if (!confirmed) return;

    deleteAwardMutation.mutate({ awardId });
  };

  const startReorder = () => {
    setOrderedAwards(awards);
    setIsReorderMode(true);
  };

  const cancelReorder = () => {
    setOrderedAwards([]);
    setIsReorderMode(false);
  };

  /**
   * 순서 변경을 서버에 저장한다 (`seq` 계산은 `./reorder`).
   * 끌어다 놓은 것이 없으면 요청하지 않고 모드만 닫는다.
   */
  const saveReorder = () => {
    if (isSameOrder(orderedAwards, awards)) {
      cancelReorder();
      return;
    }

    reorderAwardsMutation.mutate({
      data: { items: toReorderItems(orderedAwards) },
    });
  };

  useEffect(() => {
    if (!isReorderMode) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const previousOverflowX = document.body.style.overflowX;
    const previousOverflowY = document.body.style.overflowY;
    document.body.style.overflow = "hidden";
    document.body.style.overflowX = "hidden";
    document.body.style.overflowY = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.overflowX = previousOverflowX;
      document.body.style.overflowY = previousOverflowY;
    };
  }, [isReorderMode]);

  const displayAwards = isReorderMode ? orderedAwards : awards;

  return (
    <FormContainer title="수상이력 관리">
      <div className="space-y-6">
        <Row justifyContent="space-between" style={{ marginBottom: "4px" }}>
          <div className="text-sm text-slate-500">
            수상 기록을 최신 상태로 유지하세요.
          </div>
          <Row gap={10} justifyContent="end" className="w-auto">
            {!isReorderMode && (
              <>
                <NewArticleButton
                  className="rounded-full px-5 shadow-sm"
                  onClick={() => {
                    setCreateValues(emptyForm);
                    setIsCreateOpen(!isCreateOpen);
                  }}
                >
                  {isCreateOpen ? "취소" : "신규 등록"}
                </NewArticleButton>
                <NewArticleButton
                  className="rounded-full px-5 shadow-sm"
                  onClick={() => {
                    setCreateValues(emptyForm);
                    setIsCreateOpen(false);
                    cancelEdit();
                    startReorder();
                  }}
                >
                  순서 변경
                </NewArticleButton>
                <NewArticleButton
                  className="rounded-full px-5 shadow-sm"
                  onClick={() => refetch()}
                >
                  새로고침
                </NewArticleButton>
              </>
            )}
            {isReorderMode && (
              <>
                <NewArticleButton
                  className="rounded-full border border-slate-300 bg-white px-5 text-slate-700 shadow-sm hover:opacity-60 disabled:cursor-not-allowed disabled:opacity-40"
                  onClick={cancelReorder}
                  disabled={reorderAwardsMutation.isPending}
                >
                  취소
                </NewArticleButton>
                <NewArticleButton
                  className="rounded-full px-5 shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
                  onClick={saveReorder}
                  disabled={reorderAwardsMutation.isPending}
                >
                  {reorderAwardsMutation.isPending ? "저장 중…" : "저장"}
                </NewArticleButton>
              </>
            )}
          </Row>
        </Row>

        <SectionContainer className="bg-white p-6 mb-0 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-semibold text-slate-900">
                수상이력 목록
              </div>
              <div className="text-sm text-slate-500">
                {awards.length}건의 수상이력이 있습니다.
              </div>
            </div>
          </div>
          {isLoading ? (
            <div className="py-6 text-slate-500">로딩중...</div>
          ) : (
            <div
              className={`mt-4 rounded-xl border border-slate-200 ${
                isReorderMode
                  ? "overflow-x-hidden overflow-y-hidden"
                  : "overflow-x-auto overflow-y-auto"
              }`}
              style={isReorderMode ? { maxHeight: 480 } : {}}
            >
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold">순번</th>
                    <th className="px-4 py-3 text-left font-semibold">제목</th>
                    <th className="px-3 py-3 font-semibold">금</th>
                    <th className="px-3 py-3 font-semibold">은</th>
                    <th className="px-3 py-3 font-semibold">동</th>
                    <th className="px-3 py-3 font-semibold">남단체</th>
                    <th className="px-3 py-3 font-semibold">여단체</th>
                    <th className="px-3 py-3 font-semibold">단체</th>
                    <th className="px-3 py-3 font-semibold text-center">
                      {isReorderMode ? "순서" : "작업"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isCreateOpen && !isReorderMode && (
                    <tr className="bg-blue-50/40">
                      <td className="px-4 py-3 text-left text-slate-500">
                        신규
                      </td>
                      <td className="px-4 py-3 text-left text-slate-900">
                        <StyledInput
                          type="text"
                          value={createValues.title}
                          className="h-9 rounded-md px-3 border border-slate-300 focus:border-slate-400"
                          onChange={(event) =>
                            handleTextChange(
                              setCreateValues,
                              event.target.value,
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-3 text-center">
                        <StyledInput
                          type="number"
                          min={0}
                          value={createValues.gold}
                          className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                          onChange={(event) =>
                            handleNumberChange(
                              setCreateValues,
                              "gold",
                              event.target.value,
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-3 text-center">
                        <StyledInput
                          type="number"
                          min={0}
                          value={createValues.silver}
                          className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                          onChange={(event) =>
                            handleNumberChange(
                              setCreateValues,
                              "silver",
                              event.target.value,
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-3 text-center">
                        <StyledInput
                          type="number"
                          min={0}
                          value={createValues.bronze}
                          className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                          onChange={(event) =>
                            handleNumberChange(
                              setCreateValues,
                              "bronze",
                              event.target.value,
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-3 text-center">
                        <StyledInput
                          type="number"
                          min={0}
                          value={createValues.menGroup}
                          className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                          onChange={(event) =>
                            handleNumberChange(
                              setCreateValues,
                              "menGroup",
                              event.target.value,
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-3 text-center">
                        <StyledInput
                          type="number"
                          min={0}
                          value={createValues.womenGroup}
                          className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                          onChange={(event) =>
                            handleNumberChange(
                              setCreateValues,
                              "womenGroup",
                              event.target.value,
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-3 text-center">
                        <StyledInput
                          type="number"
                          min={0}
                          value={createValues.group}
                          className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                          onChange={(event) =>
                            handleNumberChange(
                              setCreateValues,
                              "group",
                              event.target.value,
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-3">
                        <Row gap={10} justifyContent="center">
                          <button
                            className="text-blue-600 hover:underline"
                            onClick={() => handleCreate()}
                          >
                            등록
                          </button>
                          <button
                            className="text-slate-500 hover:underline"
                            onClick={() => setIsCreateOpen(false)}
                          >
                            취소
                          </button>
                        </Row>
                      </td>
                    </tr>
                  )}
                  {displayAwards.length === 0 ? (
                    <tr>
                      <td
                        className="px-4 py-6 text-center text-slate-500"
                        colSpan={9}
                      >
                        등록된 수상이력이 없습니다.
                      </td>
                    </tr>
                  ) : isReorderMode ? (
                    <DndContext
                      sensors={sensors}
                      modifiers={[
                        restrictToVerticalAxis,
                        restrictToParentElement,
                      ]}
                      collisionDetection={closestCenter}
                      onDragEnd={handleDragEnd}
                    >
                      <SortableContext
                        items={displayAwards.map((award) => award.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        {displayAwards.map((award, index) => (
                          <SortableRow
                            key={award.id}
                            id={award.id}
                            handle={<span className="cursor-grab">::</span>}
                          >
                            <td className="px-4 py-3 text-left text-slate-500">
                              {index + 1}
                            </td>
                            <td className="px-4 py-3 text-left text-slate-900">
                              {award.title}
                            </td>
                            <td className="px-3 py-3 text-center">
                              {award.gold}
                            </td>
                            <td className="px-3 py-3 text-center">
                              {award.silver}
                            </td>
                            <td className="px-3 py-3 text-center">
                              {award.bronze}
                            </td>
                            <td className="px-3 py-3 text-center">
                              {award.menGroup}
                            </td>
                            <td className="px-3 py-3 text-center">
                              {award.womenGroup}
                            </td>
                            <td className="px-3 py-3 text-center">
                              {award.group}
                            </td>
                          </SortableRow>
                        ))}
                      </SortableContext>
                    </DndContext>
                  ) : (
                    displayAwards.map((award, index) => {
                      const isEditing =
                        !isReorderMode && editingAwardId === award.id;

                      return (
                        <tr
                          key={award.id}
                          className={
                            isEditing
                              ? "bg-slate-50"
                              : "hover:bg-slate-50 transition-colors"
                          }
                        >
                          <td className="px-4 py-3 text-left text-slate-500">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 text-left text-slate-900">
                            {isEditing ? (
                              <StyledInput
                                type="text"
                                value={editValues.title}
                                className="h-9 rounded-md px-3 border border-slate-300 focus:border-slate-400"
                                onChange={(event) =>
                                  handleTextChange(
                                    setEditValues,
                                    event.target.value,
                                  )
                                }
                              />
                            ) : (
                              award.title
                            )}
                          </td>
                          <td className="px-3 py-3 text-center">
                            {isEditing ? (
                              <StyledInput
                                type="number"
                                min={0}
                                value={editValues.gold}
                                className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                                onChange={(event) =>
                                  handleNumberChange(
                                    setEditValues,
                                    "gold",
                                    event.target.value,
                                  )
                                }
                              />
                            ) : (
                              award.gold
                            )}
                          </td>
                          <td className="px-3 py-3 text-center">
                            {isEditing ? (
                              <StyledInput
                                type="number"
                                min={0}
                                value={editValues.silver}
                                className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                                onChange={(event) =>
                                  handleNumberChange(
                                    setEditValues,
                                    "silver",
                                    event.target.value,
                                  )
                                }
                              />
                            ) : (
                              award.silver
                            )}
                          </td>
                          <td className="px-3 py-3 text-center">
                            {isEditing ? (
                              <StyledInput
                                type="number"
                                min={0}
                                value={editValues.bronze}
                                className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                                onChange={(event) =>
                                  handleNumberChange(
                                    setEditValues,
                                    "bronze",
                                    event.target.value,
                                  )
                                }
                              />
                            ) : (
                              award.bronze
                            )}
                          </td>
                          <td className="px-3 py-3 text-center">
                            {isEditing ? (
                              <StyledInput
                                type="number"
                                min={0}
                                value={editValues.menGroup}
                                className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                                onChange={(event) =>
                                  handleNumberChange(
                                    setEditValues,
                                    "menGroup",
                                    event.target.value,
                                  )
                                }
                              />
                            ) : (
                              award.menGroup
                            )}
                          </td>
                          <td className="px-3 py-3 text-center">
                            {isEditing ? (
                              <StyledInput
                                type="number"
                                min={0}
                                value={editValues.womenGroup}
                                className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                                onChange={(event) =>
                                  handleNumberChange(
                                    setEditValues,
                                    "womenGroup",
                                    event.target.value,
                                  )
                                }
                              />
                            ) : (
                              award.womenGroup
                            )}
                          </td>
                          <td className="px-3 py-3 text-center">
                            {isEditing ? (
                              <StyledInput
                                type="number"
                                min={0}
                                value={editValues.group}
                                className="h-9 w-16 rounded-md px-2 text-center border border-slate-300 focus:border-slate-400"
                                onChange={(event) =>
                                  handleNumberChange(
                                    setEditValues,
                                    "group",
                                    event.target.value,
                                  )
                                }
                              />
                            ) : (
                              award.group
                            )}
                          </td>
                          <td className="px-3 py-3 text-center">
                            <Row gap={10} justifyContent="center">
                              {isEditing ? (
                                <>
                                  <button
                                    className="text-blue-600 hover:underline"
                                    onClick={() => handleUpdate()}
                                  >
                                    저장
                                  </button>
                                  <button
                                    className="text-slate-500 hover:underline"
                                    onClick={cancelEdit}
                                  >
                                    취소
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    className="text-blue-600 hover:underline"
                                    onClick={() => startEdit(award)}
                                  >
                                    수정
                                  </button>
                                  <button
                                    className="text-rose-500 hover:underline"
                                    onClick={() => handleDelete(award.id)}
                                  >
                                    삭제
                                  </button>
                                </>
                              )}
                            </Row>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </SectionContainer>
      </div>
    </FormContainer>
  );
};

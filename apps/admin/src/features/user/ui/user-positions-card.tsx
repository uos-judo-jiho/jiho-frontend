import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  flattenPositions,
  formatYearMonth,
  hasPositionChanges,
  toPositionsPayload,
  validatePositionRows,
  type PositionHistoryRow,
} from "../utils/positions";

type UserPositionsCardProps = {
  userId: number;
  positions: v2AdminModel.GetAdminUser200UserPositionsItem[];
  canManage: boolean;
};

const toRows = (
  positions: readonly v2AdminModel.GetAdminUser200UserPositionsItem[],
): PositionHistoryRow[] =>
  positions.map((position) => ({
    positionId: position.positionId,
    positionName: position.positionName,
    startDate: position.startDate,
    endDate: position.endDate,
  }));

/**
 * 회원 직책 이력 (`GET /v2/admin/users/{adminId}` 의 `positions`,
 * 수정은 `PUT /v2/admin/users/{adminId}` 의 `positions`).
 *
 * 서버는 받은 줄을 (직책, 시작 년월) 기준으로 추가하거나 종료 년월만 고치고
 * 빠진 줄은 그대로 둔다. 그래서 이미 저장된 줄은 여기서도 지울 수 없고,
 * 종료 년월만 고칠 수 있다 — 아직 저장하지 않은 줄만 뺄 수 있다.
 */
export const UserPositionsCard = ({
  userId,
  positions,
  canManage,
}: UserPositionsCardProps) => {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [rows, setRows] = useState<PositionHistoryRow[]>([]);

  const savedCount = positions.length;
  const initialRows = toRows(positions);

  const { data: positionOptions = [] } = v2Admin.useListPositions({
    axios: { withCredentials: true },
    query: {
      // 직책 목록은 수정할 때만 필요하다 — 상세를 열 때마다 받아올 이유가 없다.
      enabled: isEditing,
      staleTime: 10 * 60 * 1000,
      select: (response) => flattenPositions(response.data.positions),
    },
  });

  const updateUserMutation = v2Admin.useUpdateAdminUser({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: v2Admin.getGetAdminUserQueryKey(userId),
        });
        toast.success("직책 이력을 저장했습니다.");
        setIsEditing(false);
      },
      onError: (error) => {
        console.error("positions update failed:", error);
        toast.error(
          error.response?.status === 403
            ? "이 회원의 직책을 수정할 권한이 없습니다."
            : (error.response?.data?.message ??
                "직책 이력 저장에 실패했습니다."),
        );
      },
    },
  });

  const startEditing = () => {
    setRows(toRows(positions));
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setRows([]);
    setIsEditing(false);
  };

  const updateRow = (index: number, patch: Partial<PositionHistoryRow>) => {
    setRows((previous) =>
      previous.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row,
      ),
    );
  };

  const addRow = () => {
    setRows((previous) => [
      ...previous,
      { positionId: 0, positionName: "", startDate: "", endDate: null },
    ]);
  };

  const removeRow = (index: number) => {
    setRows((previous) => previous.filter((_, rowIndex) => rowIndex !== index));
  };

  const save = () => {
    const message = validatePositionRows(rows);

    if (message !== null) {
      toast.error(message);
      return;
    }

    if (!hasPositionChanges(initialRows, rows)) {
      cancelEditing();
      return;
    }

    updateUserMutation.mutate({
      adminId: userId,
      data: { positions: toPositionsPayload(rows) },
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">직책 이력</CardTitle>
        {canManage && !isEditing && (
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-xs"
            onClick={startEditing}
          >
            수정
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {!isEditing ? (
          positions.length === 0 ? (
            <p className="text-sm text-neutral-400">등록된 직책이 없습니다.</p>
          ) : (
            <ul className="space-y-2">
              {positions.map((position) => (
                <li
                  key={`${position.positionId}:${position.startDate}`}
                  className="flex flex-wrap items-center gap-2 text-sm"
                >
                  <span className="font-medium">{position.positionName}</span>
                  <span className="text-neutral-500">
                    {formatYearMonth(position.startDate)} ~{" "}
                    {formatYearMonth(position.endDate)}
                  </span>
                </li>
              ))}
            </ul>
          )
        ) : (
          <>
            {rows.length === 0 && (
              <p className="text-sm text-neutral-400">
                아래에서 직책을 추가해주세요.
              </p>
            )}

            {rows.map((row, index) => {
              const isSaved = index < savedCount;

              return (
                <div
                  key={index}
                  className="grid gap-2 border-b border-gray-50 pb-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end"
                >
                  <div>
                    <label
                      className="text-xs font-medium text-neutral-500"
                      htmlFor={`position-${index}`}
                    >
                      직책
                    </label>
                    {isSaved ? (
                      <p
                        className="py-2 text-sm font-medium"
                        id={`position-${index}`}
                      >
                        {row.positionName}
                      </p>
                    ) : (
                      <select
                        id={`position-${index}`}
                        className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm"
                        value={row.positionId}
                        onChange={(event) => {
                          const positionId = Number(event.target.value);
                          const selected = positionOptions.find(
                            (option) => option.id === positionId,
                          );

                          updateRow(index, {
                            positionId,
                            positionName: selected?.name ?? "",
                          });
                        }}
                      >
                        <option value={0}>직책 선택</option>
                        {positionOptions.map((option) => (
                          <option key={option.id} value={option.id}>
                            {`${"\u00a0".repeat(option.depth * 2)}${option.name}`}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label
                      className="text-xs font-medium text-neutral-500"
                      htmlFor={`start-${index}`}
                    >
                      시작 년월
                    </label>
                    {isSaved ? (
                      <p className="py-2 text-sm" id={`start-${index}`}>
                        {formatYearMonth(row.startDate)}
                      </p>
                    ) : (
                      <Input
                        id={`start-${index}`}
                        type="month"
                        value={row.startDate}
                        onChange={(event) =>
                          updateRow(index, { startDate: event.target.value })
                        }
                      />
                    )}
                  </div>

                  <div>
                    <label
                      className="text-xs font-medium text-neutral-500"
                      htmlFor={`end-${index}`}
                    >
                      종료 년월
                    </label>
                    <Input
                      id={`end-${index}`}
                      type="month"
                      value={row.endDate ?? ""}
                      onChange={(event) =>
                        updateRow(index, {
                          endDate: event.target.value || null,
                        })
                      }
                    />
                  </div>

                  <div className="pb-1">
                    {isSaved ? (
                      <span className="text-xs text-neutral-400">
                        비우면 현직
                      </span>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeRow(index)}
                      >
                        빼기
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addRow}
              >
                직책 추가
              </Button>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={cancelEditing}
                  disabled={updateUserMutation.isPending}
                >
                  취소
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={save}
                  disabled={updateUserMutation.isPending}
                >
                  {updateUserMutation.isPending ? "저장 중..." : "저장"}
                </Button>
              </div>
            </div>

            <p className="text-xs text-neutral-400">
              이미 저장된 직책은 이 화면에서 지울 수 없습니다 (서버가 삭제를
              지원하지 않습니다). 종료 년월만 고칠 수 있고, 잘못 넣은 직책은
              운영자에게 문의해주세요.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
};

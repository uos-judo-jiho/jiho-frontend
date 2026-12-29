import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";
import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  buildUserInfoPayload,
  hasUserInfoChanges,
  toUserInfoFormValues,
} from "../utils/build-user-info-payload";

/** `users` 테이블의 varchar(20) 컬럼들. 서버도 20자까지만 받는다. */
const MAX_TEXT_LENGTH = 20;

/**
 * 비어 있는 숫자 칸을 "모름"(null) 으로 받는다.
 *
 * `valueAsNumber` 는 빈 칸을 NaN 으로 주는데, 그러면 스키마가 숫자로 검사해
 * 버려서 "비워 둘 수 있음" 을 표현할 수 없다.
 */
const numberOrNull = (value: unknown) => {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const parsed = Number(value);

  return Number.isNaN(parsed) ? null : parsed;
};

const editUserInfoSchema = z.object({
  name: z
    .string()
    .max(MAX_TEXT_LENGTH, `이름은 ${MAX_TEXT_LENGTH}자 이내입니다.`),
  generation: z
    .number()
    .int("기수는 정수로 입력해주세요.")
    .min(0, "기수는 0 이상이어야 합니다.")
    .max(100, "올바른 기수를 입력해주세요.")
    .nullable(),
  studentId: z
    .string()
    .max(MAX_TEXT_LENGTH, `학번은 ${MAX_TEXT_LENGTH}자 이내입니다.`),
  major: z
    .string()
    .max(MAX_TEXT_LENGTH, `학과는 ${MAX_TEXT_LENGTH}자 이내입니다.`),
  phoneNumber: z
    .string()
    .max(MAX_TEXT_LENGTH, `연락처는 ${MAX_TEXT_LENGTH}자 이내입니다.`),
  graduationYear: z
    .number()
    .int("졸업 년도는 정수로 입력해주세요.")
    .min(1970, "1970년 이후만 입력할 수 있습니다.")
    // 서버도 올해까지만 받는다 (예정 년도는 넣을 수 없다).
    .max(new Date().getFullYear(), "올해까지만 입력할 수 있습니다.")
    .nullable(),
});

type EditUserInfoFormValues = z.infer<typeof editUserInfoSchema>;

type EditUserInfoFormProps = {
  userId: number;
  additionalInfo: v2AdminModel.GetAdminUser200UserAdditionalInfo;
  onClose: () => void;
};

/**
 * 회원 추가 정보 수정 폼 (`PUT /v2/admin/users/{adminId}`).
 *
 * 등급은 같은 화면의 "권한 변경" 이, 직책 이력은 아직 어느 화면도 다루지 않으므로
 * 여기서는 인적 사항만 건드린다 — 바뀐 키만 보내므로 나머지는 그대로 남는다.
 */
export const EditUserInfoForm = ({
  userId,
  additionalInfo,
  onClose,
}: EditUserInfoFormProps) => {
  const queryClient = useQueryClient();
  const initialValues = toUserInfoFormValues(additionalInfo);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditUserInfoFormValues>({
    resolver: zodResolver(editUserInfoSchema),
    defaultValues: initialValues,
  });

  const updateUserMutation = v2Admin.useUpdateAdminUser({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: async () => {
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: v2Admin.getGetAdminUserQueryKey(userId),
          }),
          queryClient.invalidateQueries({
            queryKey: v2Admin.getListAdminUsersQueryKey(),
          }),
        ]);
        toast.success("회원 정보를 수정했습니다.");
        onClose();
      },
      onError: (error) => {
        console.error("admin user update failed:", error);
        toast.error(
          error.response?.status === 403
            ? "이 회원의 정보를 수정할 권한이 없습니다."
            : (error.response?.data?.message ??
                "회원 정보 수정에 실패했습니다."),
        );
      },
    },
  });

  const onSubmit = (values: EditUserInfoFormValues) => {
    const payload = buildUserInfoPayload(initialValues, values);

    if (!hasUserInfoChanges(payload)) {
      onClose();
      return;
    }

    updateUserMutation.mutate({ adminId: userId, data: payload });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <Field id="name" label="이름" error={errors.name?.message}>
        <Input id="name" placeholder="이름" {...register("name")} />
      </Field>

      <Field
        id="generation"
        label="기수"
        error={errors.generation?.message}
        hint="비워 두면 모름으로 남습니다 (예: 34)"
      >
        <Input
          id="generation"
          type="number"
          placeholder="기수"
          {...register("generation", { setValueAs: numberOrNull })}
        />
      </Field>

      <Field id="studentId" label="학번" error={errors.studentId?.message}>
        <Input id="studentId" placeholder="학번" {...register("studentId")} />
      </Field>

      <Field id="major" label="학과" error={errors.major?.message}>
        <Input id="major" placeholder="학과" {...register("major")} />
      </Field>

      <Field
        id="phoneNumber"
        label="연락처"
        error={errors.phoneNumber?.message}
        hint="숫자만 입력해주세요 (예: 01012345678)"
      >
        <Input
          id="phoneNumber"
          placeholder="연락처"
          {...register("phoneNumber")}
        />
      </Field>

      <Field
        id="graduationYear"
        label="졸업 년도"
        error={errors.graduationYear?.message}
        hint="비워 두면 재학생으로 표시됩니다"
      >
        <Input
          id="graduationYear"
          type="number"
          placeholder="졸업 년도"
          {...register("graduationYear", { setValueAs: numberOrNull })}
        />
      </Field>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={updateUserMutation.isPending}
        >
          취소
        </Button>
        <Button type="submit" disabled={updateUserMutation.isPending}>
          {updateUserMutation.isPending ? "저장 중..." : "저장"}
        </Button>
      </div>
    </form>
  );
};

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

const Field = ({ id, label, error, hint, children }: FieldProps) => (
  <div className="grid gap-1 sm:grid-cols-3 sm:items-center">
    <label className="text-sm font-medium text-neutral-500" htmlFor={id}>
      {label}
    </label>
    <div className="sm:col-span-2">
      {children}
      {error ? (
        <p className="mt-1 text-xs text-red-500">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-neutral-400">{hint}</p>
      ) : null}
    </div>
  </div>
);

import { type ReactNode, useId, useState } from "react";
import { useForm } from "react-hook-form";

import type { JoinPreview } from "@/model/contract";
import { join } from "@/model/join-api";
import { Button } from "@/ui/button";
import { Actions, Content } from "@/ui/layout";
import { Notice } from "@/ui/notice";
import { TextField } from "@/ui/text-field";
import { Title } from "@/ui/title";

type Values = {
  name: string;
  major: string;
  studentId: string;
  phoneNumber: string;
  email: string;
  password: string;
  consent: boolean;
  publicationConsent: boolean;
};

const REQUIRED = "필수 항목이에요.";
const digits = (value: string) => value.replace(/\D/g, "");
/** 비어 있으면 보내지 않는다. 그러면 서버가 지원서의 답을 쓴다 */
const filled = (value: string | undefined) => value?.trim() || undefined;

const NOTICE = {
  tooMany: "요청이 너무 많아요. 잠시 뒤 다시 눌러 주세요.",
  failed: "가입하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.",
};

export const JoinForm = ({
  token,
  preview,
  deadline,
  onJoined,
  onInvalid,
}: {
  token: string;
  preview: JoinPreview;
  deadline: string;
  onJoined: () => void;
  onInvalid: () => void;
}) => {
  const { register, handleSubmit, setError, formState } = useForm<Values>();
  const { errors, isSubmitting } = formState;
  const [notice, setNotice] = useState<keyof typeof NOTICE | null>(null);

  const submit = handleSubmit(async (values) => {
    setNotice(null);
    const result = await join({
      token,
      email: values.email.trim(),
      password: values.password,
      publicationConsent: values.publicationConsent,
      name: filled(values.name),
      major: filled(values.major),
      studentId: filled(digits(values.studentId ?? "")),
      phoneNumber: filled(digits(values.phoneNumber ?? "")),
    });

    if (result === "joined") return onJoined();
    if (result === "invalidLink") return onInvalid();
    if (result === "emailTaken") {
      return setError(
        "email",
        { message: "이미 가입한 이메일이에요. 다른 이메일을 써 주세요." },
        { shouldFocus: true },
      );
    }
    setNotice(result);
  });

  const known = [
    ["이름", preview.name],
    ["기수", preview.generation && `${preview.generation}기`],
    ["학과", preview.major],
    ["학번", preview.studentId],
    ["연락처", preview.maskedPhoneNumber],
  ].filter(([, value]) => value);

  return (
    <form noValidate onSubmit={submit} className="contents">
      <main className="contents">
        <Content>
          <div className="flex flex-col gap-3 pt-6 lg:pt-0">
            <Title autoFocus={false}>
              {preview.name ? `${preview.name}님, 환영해요` : "환영해요"}
            </Title>
            <p className="text-ink-muted">
              이메일과 비밀번호만 정하면 바로 지호의 부원이 돼요. {deadline}까지
              가입해 주세요.
            </p>
          </div>

          {known.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <dl className="flex flex-col gap-4 rounded-lg bg-surface-subtle p-5">
                {known.map(([term, value]) => (
                  <div key={term} className="flex justify-between gap-6">
                    <dt className="shrink-0 text-ink-muted">{term}</dt>
                    <dd className="text-right font-semibold text-ink-strong">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="text-caption text-ink-subtle">
                지원서에서 가져왔어요. 다른 내용이 있으면 운영진에게 알려
                주세요.
              </p>
            </section>
          )}

          {!preview.name && (
            <TextField
              label="이름"
              autoComplete="name"
              maxLength={20}
              error={errors.name?.message}
              {...register("name", {
                validate: (value) => Boolean(value.trim()) || REQUIRED,
              })}
            />
          )}
          {!preview.studentId && (
            <TextField
              label="학번"
              inputMode="numeric"
              placeholder="2027000000"
              error={errors.studentId?.message}
              {...register("studentId", {
                required: REQUIRED,
                validate: (value) =>
                  digits(value).length === 10 || "학번 10자리를 입력해 주세요.",
              })}
            />
          )}
          {!preview.major && (
            <TextField
              label="학과"
              isOptional
              maxLength={20}
              error={errors.major?.message}
              {...register("major")}
            />
          )}
          {!preview.maskedPhoneNumber && (
            <TextField
              label="연락처"
              type="tel"
              autoComplete="tel-national"
              placeholder="010-0000-0000"
              error={errors.phoneNumber?.message}
              {...register("phoneNumber", {
                required: REQUIRED,
                validate: (value) =>
                  /^010\d{8}$/.test(digits(value)) ||
                  "010으로 시작하는 11자리 번호를 입력해 주세요.",
              })}
            />
          )}
          <TextField
            label="이메일"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            hint="로그인할 때 써요."
            error={errors.email?.message}
            {...register("email", {
              required: REQUIRED,
              validate: (value) =>
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ||
                "이메일 주소를 확인해 주세요.",
            })}
          />
          <TextField
            label="비밀번호"
            type="password"
            autoComplete="new-password"
            maxLength={72}
            hint="숫자를 넣어 8자 이상으로 정해 주세요."
            error={errors.password?.message}
            {...register("password", {
              required: REQUIRED,
              validate: (value) =>
                (value.length >= 8 && /\d/.test(value)) ||
                "숫자를 넣어 8자 이상으로 정해 주세요.",
            })}
          />

          <section className="flex flex-col gap-3 border-t border-line pt-8">
            <h2 className="text-subheading font-bold text-ink-strong">
              개인정보 이용 동의
            </h2>
            <Consent
              {...register("consent", {
                required: "가입하려면 동의해 주세요.",
              })}
              title="개인정보 수집과 이용"
              badge="필수"
              error={errors.consent?.message}
            >
              이름, 학번, 학과, 연락처, 이메일을 부원 관리와 연락, 로그인에
              써요. 탈퇴할 때까지 보관해요. 동의하지 않을 수 있지만, 그러면
              가입할 수 없어요.
            </Consent>
            <Consent
              {...register("publicationConsent")}
              title="홈페이지에 이름과 사진 게시"
              badge="선택"
            >
              훈련일지와 앨범에 이름, 기수, 학과와 활동 사진이 실릴 수 있어요.
              탈퇴한 뒤에도 이름과 기수, 사진은 활동 기록으로 남을 수 있어요.
              동의하지 않아도 가입할 수 있고, 나중에 내려 달라고 할 수 있어요.
            </Consent>
            <a
              href="https://uosjudo.com/privacy"
              target="_blank"
              rel="noreferrer"
              className="self-start py-1 text-caption text-ink-muted underline underline-offset-4"
            >
              개인정보 처리방침 보기 (새 탭)
            </a>
          </section>

          {notice && <Notice>{NOTICE[notice]}</Notice>}
        </Content>
        <Actions>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "가입하는 중" : "가입하기"}
          </Button>
        </Actions>
      </main>
    </form>
  );
};

const Consent = ({
  title,
  badge,
  error,
  children,
  ...props
}: React.ComponentProps<"input"> & {
  title: string;
  badge: "필수" | "선택";
  error?: string;
  children: ReactNode;
}) => {
  const id = useId();

  return (
    <div className="flex flex-col gap-2">
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-line p-4 has-checked:border-ink-strong">
        <input
          {...props}
          type="checkbox"
          aria-invalid={Boolean(error)}
          // 긴 설명까지 이름으로 읽히지 않게 나눈다
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-description${error ? ` ${id}-error` : ""}`}
          className="mt-0.5 size-5 shrink-0 accent-ink-strong"
        />
        <span className="flex flex-col gap-1">
          <span id={`${id}-title`} className="font-semibold text-ink-strong">
            {title} ({badge})
          </span>
          <span
            id={`${id}-description`}
            className="text-caption text-ink-muted"
          >
            {children}
          </span>
        </span>
      </label>
      {error && (
        <p id={`${id}-error`} className="text-caption text-danger">
          {error}
        </p>
      )}
    </div>
  );
};

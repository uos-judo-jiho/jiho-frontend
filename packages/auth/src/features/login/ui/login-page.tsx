import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { AUTH_PATHS } from "#shared/config/paths";
import { resolveRedirectUrl } from "#shared/lib/redirect-url";
import { getRateLimit } from "#shared/lib/rate-limit";
import { useCooldown } from "#shared/lib/use-cooldown";
import { loginSchema, type LoginFormValues } from "../lib/schema";
import { useLoginMutation } from "../remote/use-login";

type LoginPageProps = {
  /**
   * 로그인 후 돌아갈 경로. 라우트가 `validateSearch` 로 읽어 넘겨준다.
   * 같은 origin 의 경로만 따르고, 그 밖의 값은 홈으로 바꾼다. (resolveRedirectUrl)
   */
  redirectTo?: string;
};

export const LoginPage = ({ redirectTo }: LoginPageProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // 로그인은 IP 당 20회/분 · 같은 계정 10회/15분 제한이 있다. (api#95)
  const cooldown = useCooldown();

  const loginMutation = useLoginMutation({
    mutation: {
      onSuccess: () => {
        toast.success("로그인에 성공했습니다.");
        // 세션 쿠키가 바뀌었으므로 라우터 이동이 아니라 문서를 새로 읽어
        // 앱 상태(쿼리 캐시 · 가드)를 처음부터 다시 맞춘다.
        // 외부 URL 은 resolveRedirectUrl 이 홈으로 바꾼다. (오픈 리다이렉트 방지)
        window.location.replace(resolveRedirectUrl(redirectTo));
      },
      onError: (error) => {
        const rateLimit = getRateLimit(error);
        if (rateLimit) cooldown.start(rateLimit.retryAfter);
        const message =
          // 서버의 답이 없으면 계정 문제가 아니라 연결 문제다
          error.response?.data?.message ||
          "서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해주세요.";
        toast.error(message);
      },
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate({
      data: values,
    });
  };

  return (
    <div className="h-dvh overflow-y-auto bg-white text-slate-900 flex flex-col">
      <div className="mx-auto flex flex-col gap-4 max-w-lg items-center justify-center px-6 py-12 flex-1">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-lg shadow-slate-200/60">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">로그인</h1>
            <p className="text-sm text-slate-500">
              계정 정보를 입력해 로그인하세요.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-sm font-medium text-slate-600"
              >
                Email
              </label>
              <input
                id="email"
                {...register("email")}
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-4 text-base md:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                placeholder="이메일(아이디)"
              />
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-sm font-medium text-slate-600"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                {...register("password")}
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-4 text-base md:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                placeholder="비밀번호"
              />
              {errors.password && (
                <p className="text-xs text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>
            <button
              className="h-11 w-full rounded-lg bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
              type="submit"
              disabled={loginMutation.isPending || cooldown.remaining > 0}
            >
              {loginMutation.isPending
                ? "로그인 중..."
                : cooldown.remaining > 0
                  ? `${cooldown.remaining}초 후 다시 시도할 수 있어요`
                  : "로그인"}
            </button>
          </form>
        </div>

        {/* 회원가입 */}
        <div className="text-center">
          <p className="text-sm text-slate-500">
            계정이 없으신가요?
            <br />
            <Link
              to={AUTH_PATHS.register}
              className="text-slate-900 font-medium hover:text-slate-700"
            >
              {"회원가입 >"}
            </Link>
          </p>
        </div>
      </div>
      <footer className="border-t border-slate-200 py-4 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
        <ul>
          {/* 문의 이메일 정보 */}
          <li>
            <dl className="flex flex-wrap justify-center gap-2">
              <div>문의:</div>
              <div>
                <dt className="sr-only">Email</dt>
                <dd>
                  <a
                    href="mailto:uosjudojiho@gmail.com"
                    className="text-slate-900 hover:text-slate-700"
                  >
                    uosjudojiho@gmail.com
                  </a>
                </dd>
              </div>
            </dl>
          </li>
          {/* 서비스 담당자 */}
          <li>
            <dl className="flex flex-wrap justify-center gap-2">
              <div>서비스 담당자:</div>
              <div>
                <dt className="sr-only">Name</dt>
                <dd>34기 김영민</dd>
              </div>
            </dl>
          </li>
        </ul>
        <ul></ul>
        &copy; {new Date().getFullYear()} UOS Judo. All rights reserved.
      </footer>
    </div>
  );
};

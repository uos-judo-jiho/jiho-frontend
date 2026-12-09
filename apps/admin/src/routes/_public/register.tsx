import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

import { Register, resolveRedirectUrl } from "@packages/auth";
import { ensureMe } from "@/shared/auth/ensure-me";

const registerSearchSchema = z.object({
  redirectTo: z.string().optional(),
});

export const Route = createFileRoute("/_public/register")({
  validateSearch: (search: Record<string, unknown>) =>
    registerSearchSchema.parse(search),
  beforeLoad: async ({ context, search }) => {
    // refresh 가 429 로 막혀도(RateLimitedError) 로그인 화면은 그대로 보여준다.
    const me = await ensureMe(context.queryClient).catch(() => null);

    if (me) {
      throw redirect({ href: resolveRedirectUrl(search.redirectTo) });
    }
  },
  staticData: { title: "회원가입" },
  component: Register,
});

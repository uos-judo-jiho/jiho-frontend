import type { Application, RecruitmentForm } from "./contract";

// 개발 중에는 vite 가 같은 주소에서 받아 가짜 서버나 실제 API 로 넘긴다
const ORIGIN = import.meta.env.DEV ? "" : "https://api.uosjudo.com";

export type SubmitResult =
  | { ok: true }
  /** 질문 id 별 이유 */
  | { ok: false; reason: "invalid"; fields: Record<string, string> }
  | { ok: false; reason: "changed" | "closed" | "failed" };

export const fetchForm = async (): Promise<RecruitmentForm> => {
  const response = await fetch(`${ORIGIN}/api/v2/recruitment/form`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

export const submitApplication = async (
  application: Application,
): Promise<SubmitResult> => {
  let response: Response;
  try {
    response = await fetch(`${ORIGIN}/api/v2/recruitment/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(application),
    });
  } catch {
    return { ok: false, reason: "failed" };
  }

  if (response.ok) return { ok: true };
  if (response.status === 409) return { ok: false, reason: "changed" };
  if (response.status === 403) return { ok: false, reason: "closed" };
  if (response.status === 400) {
    const body = await response.json().catch(() => null);
    if (body?.fields) {
      return { ok: false, reason: "invalid", fields: body.fields };
    }
  }
  return { ok: false, reason: "failed" };
};

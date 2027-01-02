import type { JoinPreview, JoinRequest } from "./contract";

const ORIGIN = import.meta.env.DEV ? "" : "https://api.uosjudo.com";

const post = (path: string, body: unknown) =>
  fetch(`${ORIGIN}/api/v2/recruitment${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

/** 쓸 수 없는 링크면 null */
export const fetchJoinPreview = async (
  token: string,
): Promise<JoinPreview | null> => {
  const response = await post("/join/preview", { token });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

export type JoinResult =
  | "joined"
  | "emailTaken"
  | "invalidLink"
  | "tooMany"
  | "failed";

export const join = async (request: JoinRequest): Promise<JoinResult> => {
  const response = await post("/join", request).catch(() => null);
  if (response?.ok) return "joined";
  switch (response?.status) {
    case 404:
      return "invalidLink";
    case 409:
      return "emailTaken";
    case 429:
      return "tooMany";
    default:
      return "failed";
  }
};

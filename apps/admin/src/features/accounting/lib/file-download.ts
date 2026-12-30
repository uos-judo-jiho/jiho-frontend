import { isAxiosError } from "axios";

/** `Content-Disposition` 의 파일 이름. 헤더가 없거나 읽지 못하면 null */
export const parseFilename = (disposition: unknown): string | null =>
  typeof disposition === "string"
    ? (/filename="?([^";]+)"?/i.exec(disposition)?.[1] ?? null)
    : null;

export const saveBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  // 바로 해제하면 일부 브라우저가 저장을 시작하기 전에 주소가 사라진다
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** `responseType: "blob"` 요청은 오류 본문도 Blob 으로 온다. 풀어서 서버 문구를 꺼낸다 */
export const readBlobErrorMessage = async (
  error: unknown,
  fallback: string,
): Promise<string> => {
  if (!isAxiosError(error) || !(error.response?.data instanceof Blob)) {
    return fallback;
  }
  try {
    const body = JSON.parse(await error.response.data.text()) as {
      message?: string;
    };
    return body.message ?? fallback;
  } catch {
    return fallback;
  }
};

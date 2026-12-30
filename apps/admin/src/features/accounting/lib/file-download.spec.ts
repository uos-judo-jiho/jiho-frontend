import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";

import { parseFilename, readBlobErrorMessage } from "./file-download";

describe("parseFilename", () => {
  it("파일 이름을 꺼내고, 헤더를 못 읽으면 null", () => {
    expect(
      parseFilename(
        'attachment; filename="accounting_2026-03-01_2026-08-31.xlsx"',
      ),
    ).toBe("accounting_2026-03-01_2026-08-31.xlsx");
    expect(parseFilename("attachment")).toBeNull();
    expect(parseFilename(undefined)).toBeNull();
  });
});

describe("readBlobErrorMessage", () => {
  const errorWith = (data: unknown) =>
    new AxiosError("실패", undefined, undefined, undefined, {
      data,
    } as AxiosResponse);

  it("Blob 으로 온 오류 본문에서 서버 문구를 꺼낸다", async () => {
    const body = new Blob([JSON.stringify({ message: "권한이 없습니다." })]);
    expect(await readBlobErrorMessage(errorWith(body), "기본")).toBe(
      "권한이 없습니다.",
    );
  });

  it("JSON 이 아니거나 응답이 없으면 기본 문구", async () => {
    const html = new Blob(["<html>"]);
    expect(await readBlobErrorMessage(errorWith(html), "기본")).toBe("기본");
    expect(await readBlobErrorMessage(new Error("x"), "기본")).toBe("기본");
  });
});

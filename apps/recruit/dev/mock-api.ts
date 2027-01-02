import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";

import type { Application } from "../src/model/contract";
import { CHANGED_FORM, MOCK_FORM } from "./mock-form";
import { type Scenario, SCENARIOS } from "./scenarios";

const readScenario = (request: IncomingMessage): Scenario => {
  const value = /(?:^|;\s*)mock=([\w-]+)/.exec(
    request.headers.cookie ?? "",
  )?.[1];
  return value && value in SCENARIOS ? (value as Scenario) : "open";
};

const send = (response: ServerResponse, status: number, body: unknown) => {
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(body));
};

const readBody = async (request: IncomingMessage): Promise<Application> => {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  return JSON.parse(Buffer.concat(chunks).toString());
};

/**
 * 개발용 가짜 서버. 지원자용 API 를 흉내 낸다.
 *
 * 받은 지원서는 저장하지 않고 터미널에 답의 개수만 적는다.
 */
export const mockApi = (): Plugin => {
  /** "질문이 바뀜"에서 한 번 제출하면 그때부터 바뀐 폼을 준다 */
  let isChanged = false;
  /** "모집이 끝남"에서 한 번 제출하면 그때부터 기간이 아니다 */
  let isClosed = false;

  return {
    name: "recruit-mock-api",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(
        "/api/v2/recruitment",
        async (request, response) => {
          const scenario = readScenario(request);
          if (scenario !== "submit-changed") isChanged = false;
          if (scenario !== "submit-closed") isClosed = false;
          if (scenario === "slow") {
            await new Promise((resolve) => setTimeout(resolve, 3000));
          }

          if (request.method === "GET") {
            if (scenario === "error") return send(response, 500, {});
            if (scenario === "scheduled") {
              return send(response, 200, {
                status: "closed",
                next: {
                  name: MOCK_FORM.name,
                  opensAt: "2027-03-02T00:00:00+09:00",
                },
              });
            }
            if (scenario === "closed" || isClosed) {
              return send(response, 200, { status: "closed", next: null });
            }
            return send(response, 200, isChanged ? CHANGED_FORM : MOCK_FORM);
          }

          const { answers, formVersion } = await readBody(request);
          if (scenario === "submit-failed") return send(response, 500, {});
          if (scenario === "submit-closed") {
            isClosed = true;
            return send(response, 403, {});
          }
          if (
            scenario === "submit-changed" &&
            formVersion === MOCK_FORM.version
          ) {
            isChanged = true;
            return send(response, 409, {});
          }
          if (scenario === "submit-invalid") {
            const [{ id }] = MOCK_FORM.groups[0].questions;
            return send(response, 400, {
              fields: { [id]: "서버가 거절한 답입니다. (개발용)" },
            });
          }
          server.config.logger.info(
            `지원서를 받았습니다 (답 ${Object.keys(answers).length}개)`,
          );
          return send(response, 201, {});
        },
      );
    },
  };
};

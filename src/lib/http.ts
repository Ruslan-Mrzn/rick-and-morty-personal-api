import type http from "node:http";
import { StatusCodes } from "http-status-codes";

const JSON_TYPE = "application/json";

export function getPathname(url?: string): string {
  if (!url) return "";

  const queryIndex = url.indexOf("?");
  return queryIndex === -1 ? url : url.slice(0, queryIndex);
}

export function parseCharacterId(pathname: string): string | null {
  const match = pathname.match(/^\/characters\/([^/]+)$/);
  return match?.[1] ?? null;
}

export type ReadBodyResult =
  | { ok: true; body: unknown }
  | { ok: false; message: string };

export function readBody(req: http.IncomingMessage): Promise<ReadBodyResult> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];

    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("error", () => resolve({ ok: false, message: "Invalid JSON" }));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");

      if (!raw.trim()) {
        resolve({ ok: false, message: "Request body is required" });
        return;
      }

      try {
        resolve({ ok: true, body: JSON.parse(raw) });
      } catch {
        resolve({ ok: false, message: "Invalid JSON" });
      }
    });
  });
}

export function sendJson(
  res: http.ServerResponse,
  status: number,
  body?: unknown,
): void {
  if (status === StatusCodes.NO_CONTENT) {
    res.writeHead(StatusCodes.NO_CONTENT);
    res.end();
    return;
  }

  res.writeHead(status, {
    "Content-Type": JSON_TYPE,
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(body));
}

export function sendError(
  res: http.ServerResponse,
  status: number,
  message: string,
): void {
  sendJson(res, status, { error: message });
}

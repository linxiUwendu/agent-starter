import { randomUUID } from "node:crypto";

/** 一轮旅游聊天的运行 ID，贯穿 SSE 与日志 */
export function createTravelRunId(): string {
  return randomUUID();
}

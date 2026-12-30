import type { TravelContext } from "../travel.types";
import type { TravelToolsService } from "../travel-tools.service";
import type { GoldenCaseResult, GoldenTravelCase } from "./golden-eval.types";

export function evaluateGoldenCase(
  golden: GoldenTravelCase,
  context: TravelContext,
): GoldenCaseResult {
  const errors: string[] = [];
  const tools = context.toolCalls.map((c) => c.name);
  const finish = [...(context.toolLoopSteps ?? [])]
    .reverse()
    .find((s) => s.action === "finish");

  if (context.city !== golden.expectCity) {
    errors.push(`city ${context.city} != ${golden.expectCity}`);
  }
  for (const name of golden.mustIncludeTools) {
    if (!tools.includes(name)) errors.push(`missing tool ${name}`);
  }
  if (golden.minPois != null && context.pois.length < golden.minPois) {
    errors.push(`pois ${context.pois.length} < ${golden.minPois}`);
  }
  if (golden.minPhotoSpots != null && context.photoSpots.length < golden.minPhotoSpots) {
    errors.push(`photoSpots ${context.photoSpots.length} < ${golden.minPhotoSpots}`);
  }
  if (golden.expectItinerary && !context.itinerary) {
    errors.push("expected itinerary");
  }
  if (golden.expectRag && context.ragChunks.length === 0) {
    errors.push("expected rag chunks");
  }
  if (!finish) {
    errors.push("tool loop did not finish");
  }

  return {
    id: golden.id,
    ok: errors.length === 0,
    errors,
    city: context.city,
    tools,
    pois: context.pois.length,
    rag: context.ragChunks.length,
    finishReason: finish && finish.action === "finish" ? finish.reason : undefined,
  };
}

export async function runGoldenEval(
  tools: TravelToolsService,
  cases: GoldenTravelCase[],
): Promise<GoldenCaseResult[]> {
  const results: GoldenCaseResult[] = [];
  for (const golden of cases) {
    const context = await tools.runToolLoop(
      [{ role: "user", content: golden.message }],
      golden.city,
    );
    results.push(evaluateGoldenCase(golden, context));
  }
  return results;
}

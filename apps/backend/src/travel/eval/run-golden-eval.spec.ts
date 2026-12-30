import { evaluateGoldenCase } from "./run-golden-eval";
import type { TravelContext } from "../travel.types";

describe("evaluateGoldenCase", () => {
  const base: TravelContext = {
    city: "chengdu",
    cityName: "成都",
    pois: [
      {
        id: "p1",
        city_id: "chengdu",
        name: "火锅",
        type: "food",
        tags: [],
        lat: null,
        lng: null,
        address: null,
        open_hours: null,
        ticket: null,
        avg_duration_min: null,
        price_level: null,
        description: null,
        tips: null,
        best_time: null,
        rating: null,
      },
    ],
    photoSpots: [],
    itinerary: null,
    toolCalls: [
      { name: "search_poi", args: {}, resultCount: 1 },
      { name: "search_rag", args: {}, resultCount: 1 },
    ],
    ragChunks: [
      { chunkId: "c1", documentTitle: "成都美食指南", content: "微辣", score: 1 },
    ],
    toolLoopSteps: [{ iteration: 0, action: "finish", reason: "mock: tools executed" }],
  };

  it("passes when expectations match", () => {
    const result = evaluateGoldenCase(
      {
        id: "ok",
        message: "成都火锅",
        city: "chengdu",
        expectCity: "chengdu",
        mustIncludeTools: ["search_poi", "search_rag"],
        minPois: 1,
        expectRag: true,
      },
      base,
    );
    expect(result.ok).toBe(true);
  });

  it("fails when a required tool is missing", () => {
    const result = evaluateGoldenCase(
      {
        id: "miss",
        message: "成都火锅",
        city: "chengdu",
        expectCity: "chengdu",
        mustIncludeTools: ["recommend_food"],
      },
      base,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("recommend_food"))).toBe(true);
  });
});

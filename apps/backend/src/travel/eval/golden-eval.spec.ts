import { Test, type TestingModule } from "@nestjs/testing";
import type { INestApplication } from "@nestjs/common";

import { AppModule } from "../../app.module";
import { TravelToolsService } from "../travel-tools.service";
import goldenCases from "./golden-travel.json";
import { runGoldenEval } from "./run-golden-eval";
import type { GoldenTravelCase } from "./golden-eval.types";

describe("golden travel eval (20 cases)", () => {
  let app: INestApplication;
  let tools: TravelToolsService;

  beforeAll(async () => {
    process.env.MOCK_AGENT = "true";
    process.env.TRAVEL_TOOL_PLANNER = "rules";
    process.env.TRAVEL_ANSWER = "fallback";

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    tools = app.get(TravelToolsService);
  });

  afterAll(async () => {
    await app.close();
  });

  it("loads exactly 20 golden cases", () => {
    expect(goldenCases).toHaveLength(20);
  });

  it("passes all golden cases against travel.db", async () => {
    const results = await runGoldenEval(tools, goldenCases as GoldenTravelCase[]);
    const failed = results.filter((r) => !r.ok);
    if (failed.length) {
      const detail = failed
        .map((r) => `${r.id}: ${r.errors.join("; ")} tools=${r.tools.join(",")}`)
        .join("\n");
      throw new Error(`golden eval failed ${failed.length}/20\n${detail}`);
    }
    expect(results.every((r) => r.ok)).toBe(true);
  }, 60_000);
});

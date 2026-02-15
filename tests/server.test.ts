import { afterEach, describe, expect, it } from "vitest";
import { buildServer } from "../src/server";

const apps: Array<{ close: () => Promise<void> }> = [];

afterEach(async () => {
  await Promise.all(apps.splice(0).map((app) => app.close()));
});

describe("urlbrief server", () => {
  it("summarizes a fetched URL", async () => {
    const fetchMock = async () => {
      return {
        ok: true,
        status: 200,
        text: async () => "<html><head><title>Demo</title></head><body><p>Demo service emits metrics. Metrics improve decisions.</p></body></html>"
      } as unknown as Response;
    };

    const app = buildServer({ fetchImpl: fetchMock as typeof fetch });
    apps.push(app);

    const response = await app.inject({
      method: "POST",
      url: "/summarize",
      payload: { url: "https://example.com", maxKeywords: 5 }
    });

    expect(response.statusCode).toBe(200);
    const payload = response.json() as { title: string; summary: string; keywords: string[] };
    expect(payload.title).toBe("Demo");
    expect(payload.summary).toContain("Demo service emits metrics.");
    expect(payload.keywords.length).toBeGreaterThan(0);
  });

  it("returns 400 on invalid URL", async () => {
    const app = buildServer();
    apps.push(app);

    const response = await app.inject({
      method: "POST",
      url: "/summarize",
      payload: { url: "not-a-url" }
    });

    expect(response.statusCode).toBe(400);
  });
});

import { describe, expect, it } from "vitest";
import { extractKeywords, extractTitle, stripHtml, summarizeText } from "../src/summarize";

describe("summarize helpers", () => {
  it("extracts title and strips html", () => {
    const html = "<html><head><title>Example page</title></head><body><h1>Example text</h1></body></html>";
    expect(extractTitle(html)).toBe("Example page");
    expect(stripHtml(html)).toContain("Example text");
  });

  it("builds a short summary and keywords", () => {
    const text = "Alpha release is stable. Alpha release includes dashboard tools. Dashboard tools improve metrics.";
    expect(summarizeText(text, 2)).toContain("Alpha release is stable.");
    expect(extractKeywords(text, 3)).toContain("alpha");
  });
});

import { describe, expect, it, vi } from "vitest";
import { detectPlatform } from "../detect";
import { fetchText } from "../http";
import { fetchArxiv } from "./arxiv";

vi.mock("../http", () => ({ fetchText: vi.fn() }));

describe("fetchArxiv", () => {
  const url = "https://arxiv.org/pdf/1706.03762v2.pdf#page=3";
  const match = detectPlatform(url)!;

  it("loads citation metadata from the abstract while preserving the PDF link", async () => {
    vi.mocked(fetchText).mockResolvedValueOnce(`
      <head>
        <link rel="icon" href="/favicon.png">
        <meta content="A Reader's &quot;Guide&quot;" name="citation_title">
        <meta name="citation_author" content="Doe, Jane">
        <meta name="citation_author" content="Smith, John">
        <meta name="citation_abstract" content="A short
        abstract with &lt; and &amp; symbols.">
      </head>
    `);

    expect(await fetchArxiv(match, 8000)).toEqual({
      url,
      platform: "arxiv",
      kind: "article",
      title: 'A Reader\'s "Guide"',
      description: "A short abstract with < and & symbols.",
      author: "Doe, Jane; Smith, John",
      favicon: "https://arxiv.org/favicon.png",
      siteName: "arXiv",
      degraded: false,
    });
    expect(fetchText).toHaveBeenCalledWith(
      "https://arxiv.org/abs/1706.03762v2",
      { timeoutMs: 8000 },
    );
  });

  it("keeps the original link and paper ID when metadata is unavailable", async () => {
    vi.mocked(fetchText).mockResolvedValueOnce(null);
    expect(await fetchArxiv(match, 8000)).toMatchObject({
      url,
      platform: "arxiv",
      title: "arXiv:1706.03762v2",
      degraded: true,
    });
  });
});

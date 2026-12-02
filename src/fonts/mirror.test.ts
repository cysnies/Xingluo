import { describe, expect, it, vi } from "vitest";

vi.mock("@/config", () => ({
  default: {
    fonts: { family: "system" },
    features: {
      googleFontsMirror: {
        enabled: true,
        url: "https://fonts.googleapis.cn",
        npmMirror: true,
      },
    },
  },
}));

import { maybeMirrorCssUrl } from "./resolve";

describe("font CDN mirrors", () => {
  it("rewrites Google Fonts CSS to fonts.googleapis.cn", () => {
    const src =
      "https://fonts.googleapis.com/css2?family=Inter:wght@400&display=swap";
    expect(maybeMirrorCssUrl(src)).toBe(
      "https://fonts.googleapis.cn/css2?family=Inter:wght@400&display=swap",
    );
  });

  it("rewrites a jsDelivr npm webfont to JSDMirror with the same version and path", () => {
    const src =
      "https://cdn.jsdelivr.net/npm/lxgw-wenkai-lite-webfont@1.7.0/style.css";
    expect(maybeMirrorCssUrl(src)).toBe(
      "https://cdn.jsdmirror.com/npm/lxgw-wenkai-lite-webfont@1.7.0/style.css",
    );
  });

  it("leaves local paths untouched", () => {
    expect(maybeMirrorCssUrl("/fonts/mine.css")).toBe("/fonts/mine.css");
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import type { FontMode, FontsConfig } from "../types/config";

afterEach(() => {
  vi.doUnmock("../../xingluo.config");
  vi.resetModules();
});

const cases: Array<{
  name: string;
  fonts: Partial<FontsConfig>;
  mode: FontMode;
  active: string;
}> = [
  {
    name: "fixed mode overrides the legacy switcher flag",
    fonts: { mode: "fixed", family: "lxgw-wenkai-lite", showSwitcher: true },
    mode: "fixed",
    active: "lxgw-wenkai-lite",
  },
  {
    name: "default mode allows overriding the configured global font",
    fonts: { mode: "default", family: "lxgw-wenkai-lite", showSwitcher: false },
    mode: "default",
    active: "lxgw-wenkai-lite",
  },
  {
    name: "user mode starts with the system font even when family is provided",
    fonts: { mode: "user", family: "lxgw-wenkai-lite" },
    mode: "user",
    active: "system",
  },
  {
    name: "legacy family-only configurations remain selectable",
    fonts: { family: "lxgw-wenkai-lite" },
    mode: "default",
    active: "lxgw-wenkai-lite",
  },
  {
    name: "legacy hidden switchers resolve to a fixed global font",
    fonts: { family: "lxgw-wenkai-lite", showSwitcher: false },
    mode: "fixed",
    active: "lxgw-wenkai-lite",
  },
  {
    name: "omitted font settings retain the system font and reader selection",
    fonts: {},
    mode: "default",
    active: "system",
  },
];

describe("font modes", () => {
  it.each(cases)("$name", async ({ fonts, mode, active }) => {
    vi.resetModules();
    vi.doMock("../../xingluo.config", () => ({ default: { fonts } }));
    const { default: config } = await import("../config");
    const { maybeMirrorCssUrl, resolveActiveFont } = await import("./resolve");

    const font = resolveActiveFont();
    expect(config.fonts.mode).toBe(mode);
    expect(font.id).toBe(active);
    if (font.id === "lxgw-wenkai-lite") {
      expect(font.source).toBe("cdn");
      expect(font.cssUrls?.map(maybeMirrorCssUrl)).toEqual([
        "https://cdn.jsdmirror.com/npm/lxgw-wenkai-lite-webfont@1.7.0/lxgwwenkailite-regular.css",
        "https://cdn.jsdmirror.com/npm/lxgw-wenkai-lite-webfont@1.7.0/lxgwwenkailite-bold.css",
      ]);
    }
  });
});

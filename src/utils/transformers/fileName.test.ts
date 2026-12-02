import { describe, expect, it } from "vitest";
import { transformerFileName } from "./fileName";

describe("transformerFileName", () => {
  it("保留包含空格的文件名，并将工具栏放在代码区之外", () => {
    const code = { type: "element", tagName: "code", children: [] };
    const pre = { type: "element", tagName: "pre", children: [code] };
    const node = { type: "root", children: [pre] };

    transformerFileName().root?.call(
      { options: { meta: 'filename="src/my app.ts"', lang: "ts" } },
      node,
    );

    const frame = node.children[0];
    expect(frame.tagName).toBe("div");
    expect(frame.children[1]).toBe(pre);
    expect(pre.children).toEqual([code]);
    expect(frame.children[0]).toMatchObject({
      children: [
        { children: [{}, { properties: { title: "src/my app.ts" } }] },
        {},
      ],
    });
  });
});

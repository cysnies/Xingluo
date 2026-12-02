import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { transformerNotationDiff } from "@shikijs/transformers";
import { describe, expect, it } from "vitest";
import { transformerFenceHighlights } from "./fenceHighlights";
import { transformerFileName } from "./fileName";

describe("transformerFenceHighlights", () => {
  it("保留带斜杠和花括号的文件名，按源码行号应用高亮", async () => {
    const renderer = await createMarkdownProcessor({
      shikiConfig: {
        transformers: [transformerFenceHighlights(), transformerFileName()],
      },
    });
    const { code } = await renderer.render(
      [
        '```ts filename="src/{2}/build.ts" {1,3-999999999999} lines=2',
        'const first = "build";',
        'const second = "src/{2}/build.ts";',
        'const third = "output";',
        "```",
      ].join("\n"),
    );

    expect(code).toContain('title="src/{2}/build.ts"');
    expect(code).toContain("--xng-code-lines: 2");
    expect(
      [...code.matchAll(/class="(line[^\"]*)"/g)].map((match) => match[1]),
    ).toEqual(["line highlighted", "line", "line highlighted"]);
    expect(code).not.toContain("highlighted-word");
  });

  it("支持重叠的字面匹配和转义斜杠，并保留注释标记的行为", async () => {
    const renderer = await createMarkdownProcessor({
      shikiConfig: {
        transformers: [transformerNotationDiff(), transformerFenceHighlights()],
      },
    });
    const { code } = await renderer.render(
      [
        "```ts /out/ /output/ /src\\/output/ /code/",
        'const output = "src/output"; // [!code ++]',
        "```",
      ].join("\n"),
    );

    expect(code).toContain('class="line diff add"');
    expect(code).toContain('class="highlighted-word">output</span>');
    expect(code).toContain('class="highlighted-word">src/output</span>');
    expect(code).not.toContain("[!code");
  });
});

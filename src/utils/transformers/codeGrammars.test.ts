import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { describe, expect, it } from "vitest";
import { codeGrammars } from "./codeGrammars";

describe("嵌入语法高亮", () => {
  it.each([
    ["markdown", "js", 'const name = "星罗";'],
    ["markdown", "bash", 'printf "%s" "$HOME"'],
    ["markdown", "powershell", '$path = Get-Item "example.txt"'],
    ["mdx", "yaml", "enabled: true"],
    ["mdx", "json", '{"enabled": true}'],
  ])("在 %s 围栏中高亮 %s", async (outer, inner, line) => {
    const renderer = await createMarkdownProcessor({
      shikiConfig: { theme: "night-owl", langs: codeGrammars },
    });
    const { code } = await renderer.render(
      [`~~~~${outer}`, `~~~${inner}`, line, "~~~", "~~~~"].join("\n"),
    );

    expect(
      new Set(code.split("\n")[1].match(/color:#[\da-f]+/gi)).size,
    ).toBeGreaterThan(1);
  });

  it.each([
    ["scss", "$color: red;"],
    ["less", "@color: red;"],
    ["sass", "$color: red"],
    ["stylus", "body\n  color red"],
  ])("在 Astro 围栏中高亮 %s 样式", async (lang, body) => {
    const renderer = await createMarkdownProcessor({
      shikiConfig: { theme: "night-owl", langs: codeGrammars },
    });
    const { code } = await renderer.render(
      ["~~~astro", `<style lang="${lang}">`, body, "</style>", "~~~"].join(
        "\n",
      ),
    );

    const styleLines = code.split("\n").slice(1, -1).join("\n");
    expect(new Set(styleLines.match(/color:#[\da-f]+/gi)).size).toBeGreaterThan(
      1,
    );
  });
});

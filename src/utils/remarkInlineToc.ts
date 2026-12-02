import type { UIStrings } from "../i18n/types";
import { resolveMarkdownLocale } from "./markdownLocale";

const languageFiles = import.meta.glob<{ default: UIStrings }>(
  "../i18n/lang/*.ts",
  { eager: true },
);

interface MarkdownNode {
  type: string;
  value?: string;
  children?: MarkdownNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, string>;
  };
}

export function remarkInlineToc() {
  return (
    tree: MarkdownNode,
    file: Parameters<typeof resolveMarkdownLocale>[0],
  ) => {
    const nodes = tree.children ?? [];
    const index = nodes.findIndex(
      (node) =>
        node.type === "heading" &&
        node.children?.length === 1 &&
        node.children[0].type === "text" &&
        node.children[0].value?.trim().toLowerCase() === "table of contents",
    );
    if (index < 0 || nodes[index + 1]?.type !== "list") return;

    const locale = resolveMarkdownLocale(file);
    const { post } = (
      languageFiles[`../i18n/lang/${locale}.ts`] ??
      languageFiles["../i18n/lang/zh-cn.ts"]
    ).default;
    const heading = nodes[index];
    heading.data = {
      ...heading.data,
      hProperties: {
        ...heading.data?.hProperties,
        id: "table-of-contents",
        "data-inline-toc-heading": "",
      },
    };
    heading.children = [{ type: "text", value: post.tableOfContents }];

    nodes.splice(index + 1, 1, {
      type: "paragraph",
      data: { hName: "details", hProperties: { "data-inline-toc": "" } },
      children: [
        {
          type: "paragraph",
          data: { hName: "summary" },
          children: [{ type: "text", value: post.expandToc }],
        },
        nodes[index + 1],
      ],
    });
  };
}

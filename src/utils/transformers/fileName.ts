/** Shiki 转换器最小类型定义（避免依赖 shiki 主包） */
interface ShikiHastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: ShikiHastNode[];
  value?: string;
}

interface ShikiTransformer {
  name: string;
  // 使用 any 以兼容 @shikijs/types 的 ShikiTransformer，避免类型耦合
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  root?: (this: any, node: any) => any;
}

interface FileNameTransformerOptions {
  /** 是否隐藏文件名前的绿色圆点 */
  hideDot?: boolean;
}

/** 不展示语言徽标的语言（无意义的高亮语言） */
const HIDDEN_LANGS = new Set(["text", "plaintext", "txt", "plain", "ansi", ""]);

/** 读取围栏参数，带引号的文件名可以包含空格。 */
function parseMeta(meta: unknown) {
  const fields =
    meta && typeof meta === "object"
      ? (meta as Record<string, unknown>)
      : undefined;
  const raw = typeof meta === "string" ? meta : fields?.__raw;
  const options = new Map<string, string>();
  if (typeof raw === "string") {
    for (const [, key, double, single, backtick, bare] of raw.matchAll(
      /(?:^|\s)([\w-]+)=(?:"([^"]*)"|'([^']*)'|`([^`]*)`|([^\s]+))/g,
    )) {
      options.set(key, double ?? single ?? backtick ?? bare);
    }
  }
  const filename =
    fields?.filename ??
    fields?.file ??
    options.get("filename") ??
    options.get("file");
  const lines = fields?.lines ?? options.get("lines");
  const count =
    typeof lines === "number" ||
    (typeof lines === "string" && /^\d+$/.test(lines))
      ? Number(lines)
      : 0;
  return {
    filename: typeof filename === "string" ? filename : undefined,
    visibleLines: Number.isSafeInteger(count) && count > 0 ? count : undefined,
  };
}

/**
 * Shiki 代码块头部转换器
 * 通过 ```ts filename="src/lib/utils.ts" 语法在代码块顶部显示语言徽标与文件名
 *
 * 工具栏与可滚动的 pre 是同级元素。
 */
export function transformerFileName(
  options: FileNameTransformerOptions = {},
): ShikiTransformer {
  const { hideDot = false } = options;

  return {
    name: "xingluo:filename",
    root(node) {
      const pre = node.children?.[0] as ShikiHastNode | undefined;
      if (pre?.tagName !== "pre") return;
      const { filename, visibleLines } = parseMeta(this.options?.meta);
      const lang = String(this.options?.lang ?? "").toLowerCase();
      const showLang = !HIDDEN_LANGS.has(lang);

      const meta: ShikiHastNode[] = [];
      if (showLang) {
        meta.push({
          type: "element",
          tagName: "span",
          properties: {
            class:
              "xng-code-lang font-mono text-[0.7rem] uppercase tracking-wide text-muted-foreground",
          },
          children: [{ type: "text", value: lang }],
        });
      }
      const centered: ShikiHastNode[] = [];
      if (filename) {
        const dotClass = hideDot
          ? ""
          : "before:inline-block before:size-1.5 before:shrink-0 before:rounded-full before:bg-green-500";
        centered.push({
          type: "element",
          tagName: "span",
          properties: {
            class: [
              "xng-code-filename flex min-w-0 items-center gap-1.5 font-medium text-foreground",
              dotClass,
            ]
              .filter(Boolean)
              .join(" "),
            title: filename,
          },
          children: [
            {
              type: "element",
              tagName: "span",
              properties: { class: "truncate" },
              children: [{ type: "text", value: filename }],
            },
          ],
        });
      }

      const header: ShikiHastNode = {
        type: "element",
        tagName: "div",
        properties: {
          class: "xng-code-header",
          ...(filename && { "data-has-filename": "" }),
        },
        children: [
          {
            type: "element",
            tagName: "div",
            properties: {
              class: "xng-code-meta flex min-w-0 items-center gap-2",
            },
            children: meta,
          },
          ...centered,
          {
            type: "element",
            tagName: "div",
            properties: { class: "xng-code-actions shrink-0" },
            children: [],
          },
        ],
      };

      node.children[0] = {
        type: "element",
        tagName: "div",
        properties: {
          class: "xng-code-frame",
          ...(visibleLines && { style: "--xng-code-lines: " + visibleLines }),
        },
        children: [header, pre],
      };
    },
  };
}

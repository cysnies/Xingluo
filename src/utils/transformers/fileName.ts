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

/** 从 meta 原始字符串解析文件名，兼容 file= 与 filename= 两种写法 */
function parseRawMeta(raw: string): string | undefined {
  const match =
    /(?:^|\s)(?:filename|file)=(?:"([^"]*)"|'([^']*)'|`([^`]*)`|([^\s]+))/.exec(
      raw,
    );
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? match?.[4];
}

/** 从 meta 解析文件名，兼容字符串与对象两种形态 */
function parseFileNameFromMeta(meta: unknown): string | undefined {
  if (!meta) return undefined;

  // 字符串形态：直接解析
  if (typeof meta === "string") {
    return parseRawMeta(meta);
  }

  // 对象形态：优先取已解析字段，再回退 __raw
  if (typeof meta === "object") {
    const obj = meta as Record<string, unknown>;
    if (typeof obj.filename === "string") return obj.filename;
    if (typeof obj.file === "string") return obj.file;
    if (typeof obj.__raw === "string") return parseRawMeta(obj.__raw);
  }

  return undefined;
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
      const filename = parseFileNameFromMeta(this.options?.meta);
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
      if (filename) {
        const dotClass = hideDot
          ? ""
          : "before:inline-block before:size-1.5 before:shrink-0 before:rounded-full before:bg-green-500";
        meta.push({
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
        properties: { class: "xng-code-header" },
        children: [
          {
            type: "element",
            tagName: "div",
            properties: {
              class: "xng-code-meta flex min-w-0 items-center gap-2",
            },
            children: meta,
          },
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
        properties: { class: "xng-code-frame" },
        children: [header, pre],
      };
    },
  };
}

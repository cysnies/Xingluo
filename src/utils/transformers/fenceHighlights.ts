import {
  findAllSubstringIndexes,
  type transformerMetaWordHighlight,
} from "@shikijs/transformers";

type ShikiTransformer = ReturnType<typeof transformerMetaWordHighlight>;
type Element = Parameters<NonNullable<ShikiTransformer["line"]>>[0];
type Range = [start: number, end: number];

// 整段跳过键值参数，避免把文件路径中的斜杠或文件名中的花括号当成高亮语法。
const FENCE_OPTIONS =
  /(?:^|\s)(?:[\w-]+=(?:"[^"]*"|'[^']*'|`[^`]*`|\S+)|\{([\d,-]+)\}(?=\s|$)|\/((?:\\.|[^/\\]|\/(?=\S))+?)\/(?=\s|$))/g;

function markWords(line: Element, words: string[]) {
  const text = textContent(line);
  const matches = words
    .flatMap((word) =>
      findAllSubstringIndexes(text, word).map(
        (start): Range => [start, start + word.length],
      ),
    )
    .sort(([left], [right]) => left - right);
  if (!matches.length) return;

  const ranges: Range[] = [];
  for (const [start, end] of matches) {
    const previous = ranges.at(-1);
    if (previous && start < previous[1])
      previous[1] = Math.max(previous[1], end);
    else ranges.push([start, end]);
  }

  let offset = 0;
  let rangeIndex = 0;
  function markChildren(element: Element) {
    element.children = element.children.flatMap(
      (child): Element["children"] => {
        if (child.type === "element") markChildren(child);
        if (child.type !== "text") return [child];

        const result: Element["children"] = [];
        const endOffset = offset + child.value.length;
        let cursor = offset;
        while (
          rangeIndex < ranges.length &&
          ranges[rangeIndex][0] < endOffset
        ) {
          const [start, end] = ranges[rangeIndex];
          const from = Math.max(start, cursor);
          const to = Math.min(end, endOffset);
          if (from < to) {
            if (from > cursor) {
              result.push({
                type: "text",
                value: child.value.slice(cursor - offset, from - offset),
              });
            }
            result.push({
              type: "element",
              tagName: "span",
              properties: { className: ["highlighted-word"] },
              children: [
                {
                  type: "text",
                  value: child.value.slice(from - offset, to - offset),
                },
              ],
            });
            cursor = to;
          }
          if (end > endOffset) break;
          rangeIndex++;
        }
        if (cursor < endOffset) {
          result.push({
            type: "text",
            value: child.value.slice(cursor - offset),
          });
        }
        offset = endOffset;
        return result;
      },
    );
  }
  markChildren(line);
}

function textContent(element: Element): string {
  return element.children
    .map((child) =>
      child.type === "text"
        ? child.value
        : child.type === "element"
          ? textContent(child)
          : "",
    )
    .join("");
}

export function transformerFenceHighlights(): ShikiTransformer {
  const highlights = new WeakMap<
    object,
    { ranges: Range[]; words: string[] }
  >();

  return {
    name: "xingluo:fence-highlights",
    preprocess(_, options) {
      const raw = options.meta?.__raw;
      if (!raw) return;

      const ranges: Range[] = [];
      const words: string[] = [];
      for (const [, rows, phrase] of raw.matchAll(FENCE_OPTIONS)) {
        if (phrase) words.push(phrase.replace(/\\(.)/g, "$1"));
        if (!rows) continue;
        for (const range of rows.split(",")) {
          if (!/^\d+(?:-\d+)?$/.test(range)) continue;
          const [start, end = start] = range.split("-").map(Number);
          // 直接比较区间，避免为超出代码长度的行号生成数组元素。
          if (start > 0 && Number.isSafeInteger(end) && end >= start) {
            ranges.push([start, end]);
          }
        }
      }
      if (ranges.length || words.length)
        highlights.set(this.meta, { ranges, words });
    },
    line(node, number) {
      if (
        highlights
          .get(this.meta)
          ?.ranges.some(([start, end]) => number >= start && number <= end)
      ) {
        this.addClassToHast(node, "highlighted");
      }
    },
    code(node) {
      const words = highlights.get(this.meta)?.words;
      if (!words?.length) return;
      // 在注释标记处理之后高亮文本，重叠词组不会破坏语法 token 或注释标记。
      for (const line of node.children) {
        if (line.type === "element") markWords(line, words);
      }
    },
  };
}

import {
  defineConfig,
  envField,
  fontProviders,
  svgoOptimizer,
} from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";
import icon from "astro-icon";
import remarkToc from "remark-toc";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeMathjax from "rehype-mathjax/svg";
import { version as katexVersion } from "katex";
import { remarkInlineToc } from "./src/utils/remarkInlineToc";
import rehypeCallouts from "rehype-callouts";
import {
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationFocus,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import { transformerFileName } from "./src/utils/transformers/fileName";
import { codeGrammars } from "./src/utils/transformers/codeGrammars";
import { transformerFenceHighlights } from "./src/utils/transformers/fenceHighlights";
import { rehypeWrapTable } from "./src/utils/rehypeWrapTable";
import { remarkPlayers } from "./src/utils/remarkPlayers";
import { remarkWebCards } from "./src/utils/remarkWebCards";
import { googleFontsMirrorProvider } from "./src/utils/googleFontsMirrorProvider";
import { NPM_FONT_MIRROR } from "./src/fonts/npmMirror";
import config from "./xingluo.config";
import { optionalDepsPlugin } from "./src/vite/optionalDepsPlugin";

/** UI 语言全集（须与 src/i18n/lang/*.ts 对齐） */
const ALL_UI_LOCALES = [
  "zh-cn",
  "zh-tw",
  "en",
  "ja",
  "ko",
  "fr",
  "de",
  "es",
  "pt",
  "ru",
  "ar",
  "eo",
] as const;

/**
 * 按 features.enabledLocales 收缩构建语言；省略则全部启用。
 * 始终包含默认语言 zh-cn。
 */
const requestedLocales = config.features?.enabledLocales;
const enabledLocales = (
  requestedLocales && requestedLocales.length > 0
    ? ALL_UI_LOCALES.filter(
        (l) => l === "zh-cn" || requestedLocales.includes(l),
      )
    : [...ALL_UI_LOCALES]
) as string[];

/** sitemap hreflang 映射：仅输出启用中的语言 */
const ALL_HREFLANG: Record<string, string> = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  en: "en",
  ja: "ja",
  ko: "ko",
  fr: "fr",
  de: "de",
  es: "es",
  pt: "pt",
  ru: "ru",
  ar: "ar",
  eo: "eo",
};
const enabledHreflang = Object.fromEntries(
  enabledLocales.map((l) => [l, ALL_HREFLANG[l] ?? l]),
);

/** MDX 集成按需启用：关闭时既不加载集成，也不收集 .mdx 文件 */
const mdxEnabled = config.features?.mdx !== false;
const integrations = [
  ...(mdxEnabled ? [mdx()] : []),
  sitemap({
    filter: (page) =>
      (config.features?.showArchives !== false ||
        !page.endsWith("/archives/")) &&
      (config.features?.showCategories !== false ||
        !page.includes("/categories/")),
    // 启用 sitemap 内 hreflang 声明，映射 locale 到 hreflang 值
    i18n: {
      defaultLocale: "zh-cn",
      locales: enabledHreflang,
    },
  }),
  // 构建期内联 Font Awesome SVG 图标，零运行时 JS
  icon(),
];

/** 播放器 remark 插件按需启用：任一播放器开启时才注入 */
const playersConfig = config.features?.players;
const playersEnabled = Boolean(
  playersConfig && (playersConfig.aplayer || playersConfig.dplayer),
);
// remark 插件类型复杂（unified PluggableList），用 any[] 保持配置可读性
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const remarkPlugins: any[] = [remarkToc, remarkInlineToc];
const mathRenderer = config.features?.math ?? "katex";
const rehypePlugins: NonNullable<
  Parameters<typeof unified>[0]
>["rehypePlugins"] = [rehypeCallouts, rehypeWrapTable];
if (mathRenderer !== false) {
  remarkPlugins.unshift(remarkMath);
}
if (mathRenderer === "katex") {
  rehypePlugins.push(rehypeKatex);
}
if (mathRenderer === "mathjax") {
  rehypePlugins.push(rehypeMathjax);
}

if (playersEnabled) {
  remarkPlugins.push([
    remarkPlayers,
    {
      aplayer: playersConfig?.aplayer ?? false,
      dplayer: playersConfig?.dplayer ?? false,
    },
  ]);
}

/** 网页卡片：构建期抓取，默认开启 */
const webCardsCfg = config.features?.webCards;
if (webCardsCfg?.enabled !== false) {
  remarkPlugins.push([
    remarkWebCards,
    {
      enabled: true,
      timeoutMs: webCardsCfg?.timeoutMs ?? 8000,
      cache: webCardsCfg?.cache !== false,
      fallbackMetadata: webCardsCfg?.fallbackMetadata,
    },
  ]);
}

/**
 * CI 环境变量覆盖：允许在构建期通过环境变量改写站点 URL 与 base 子路径，
 * 用于 GitHub Pages 项目页（https://<user>.github.io/<repo>/）等子路径部署场景。
 * 未设置时回退到 xingluo.config.ts 的用户配置。
 */
const ciSiteUrl = process.env.CI_SITE_URL;
const ciBaseUrl = process.env.CI_BASE_URL;
const siteUrl = ciSiteUrl || config.site?.url;
const baseUrl = ciBaseUrl || undefined;
const googleFontsMirror = config.features?.googleFontsMirror;

export default defineConfig({
  site: siteUrl,
  base: baseUrl,
  integrations,
  i18n: {
    locales: enabledLocales,
    defaultLocale: "zh-cn",
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    // 将 remark/rehype 插件传入 unified 处理器，避免使用已弃用的顶级字段
    processor: unified({
      remarkPlugins,
      rehypePlugins,
    }),
    shikiConfig: {
      langs: codeGrammars,
      themes: { light: "min-light", dark: "night-owl" },
      defaultColor: false,
      wrap: false,
      transformers: [
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff(),
        transformerNotationErrorLevel(),
        transformerNotationFocus(),
        transformerFenceHighlights(),
        transformerFileName(),
      ],
    },
  },
  vite: {
    plugins: [
      optionalDepsPlugin(),
      tailwindcss(),
      {
        name: "xingluo-katex-font-mirror",
        enforce: "pre",
        transform(css, id) {
          if (!id.endsWith("/katex/dist/katex.min.css")) return;
          const fonts = `${NPM_FONT_MIRROR}katex@${katexVersion}/dist/fonts/`;
          return css.replaceAll("url(fonts/", `url(${fonts}`);
        },
      },
    ],
  },
  experimental: {
    // 启用 SVG 优化，自动压缩内联与引用的 SVG 图标
    svgOptimizer: svgoOptimizer(),
  },
  // 动态 OG 图使用的字体：仅构建期供 satori 取用，不注入站点 CSS
  fonts: [
    {
      name: "Noto Sans SC",
      cssVariable: "--font-og",
      provider:
        googleFontsMirror?.enabled === false
          ? fontProviders.google()
          : googleFontsMirrorProvider({
              mirrorUrl:
                googleFontsMirror?.url ?? "https://fonts.googleapis.cn",
            }),
      fallbacks: ["sans-serif"],
      weights: [400, 700],
      styles: ["normal"],
      formats: ["woff", "ttf"],
    },
  ],
  env: {
    schema: {
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
    },
  },
});

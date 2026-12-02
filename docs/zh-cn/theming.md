# 主题与样式

星罗采用 shadcn/ui 风格组件与语义化 CSS 变量（默认 Zinc 基色 + new-york 圆角），基于 Tailwind CSS v4 构建。色值以官方 themes 注册表 HSL 为准。

## 样式文件结构

[`src/styles/`](../src/styles/)：

| 文件             | 内容                                              |
| ---------------- | ------------------------------------------------- |
| `theme.css`      | 默认 Zinc 主题变量（亮色 `:root` + 暗色 `.dark`） |
| `global.css`     | Tailwind 入口、基础层、自定义工具类、标注框主题   |
| `typography.css` | `.app-prose` 排版（文章/关于页按需加载）          |
| `palettes.css`   | 基色 `data-palette` + 品牌强调色 `data-accent`    |

## 主题变量

`theme.css` 以 **HSL 语义令牌**定义默认 Zinc 主题（亮色 `:root` + 暗色 `.dark`）。也可自行改成 OKLCH 等，只要保持变量名稳定：

```css
:root {
  --radius: 0.625rem;
  --background: hsl(0 0% 100%);
  --foreground: hsl(240 10% 3.9%);
  --card: hsl(0 0% 100%);
  --primary: hsl(240 5.9% 10%);
  /* ... secondary、muted、accent（表面 hover 底）、border、ring ... */
  --code: hsl(240 4.8% 95.9%);
  --content-width: 72rem;
}

.dark {
  --background: hsl(240 10% 3.9%);
  --foreground: hsl(0 0% 98%);
  /* ... 暗色对应值 ... */
}
```

这些变量在 `global.css` 的 `@theme inline` 中映射为 Tailwind 令牌，可直接用 `bg-background`、`text-foreground`、`border-border` 等类名。

## Tailwind CSS v4

星罗使用 Tailwind v4，通过 `@tailwindcss/vite` 插件集成（见 `astro.config.ts` 的 `vite.plugins`）。

### 关键配置（`global.css`）

```css
@import "tailwindcss";
@import "./theme.css";
@import "./typography.css";
@plugin "@tailwindcss/typography";
@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  /* ... 颜色映射 ... */
  --radius: var(--radius);
  --font-sans: "Noto Sans SC", ui-sans-serif, system-ui, sans-serif;
  --content-width: 72rem;
}
```

### 自定义工具类

- `max-w-app`：壳层最大宽度（`--content-width: 72rem`）
- `max-w-prose-app`：正文舒适行宽（`--prose-width: 42rem`）
- `app-layout`：应用布局（min-height 100vh，flex 列布局）

正文排版见 `typography.css` 的 `.app-prose`（字号阶梯、窄屏代码块/图片、舒适行宽）。字体切换见 [字体配置](./fonts.md)。

## 暗色模式

### FOUC 防护

`Layout.astro` 在 `<head>` 内联同步脚本（`is:inline`），在首屏渲染前设置主题：

```js
// 读取 localStorage.theme，否则用 prefers-color-scheme
// 设置 html 的 data-theme 属性与 .dark 类
```

避免刷新时主题闪烁。

### 主题切换运行时

[`src/scripts/theme.ts`](../src/scripts/theme.ts)：

- `getPreferredTheme`：localStorage 优先，回退系统偏好
- `persist`：持久化到 localStorage
- `reflect`：同步 `data-theme` 属性、`.dark` 类、`#theme-btn` 的 `aria-label`、`<meta name="theme-color">`
- 绑定 `#theme-btn` click 切换
- 适配 View Transitions：`astro:after-swap` 重绑、`astro:before-swap` 携带 theme-color
- 监听系统 `prefers-color-scheme` 变化（仅当用户未显式选择时跟随）

### 评论与播放器主题同步

- giscus：通过 `postMessage({giscus:{setConfig:{theme}}})` 切换
- waline：`dark:"html.dark"` 选择器自动跟随
- twikoo：监听 `.dark` 类变化重建（twikoo 不支持运行时切换）
- 详见 [评论系统](./comments.md)

## 排版（.app-prose）

`typography.css` 的 `.app-prose` 基于 `@tailwindcss/typography` 的 `prose`，并做主题覆盖：

- 链接主色（`--primary`）
- 行内代码背景（`--code`）
- 代码块双主题（Shiki `--shiki-light-bg` / `--shiki-dark-bg`）
- diff / highlight / word 行高亮样式
- blockquote、hr、img 样式
- details / summary 折叠样式
- 图片 `role="button"` 灯箱光标
- 标题锚点 `scroll-margin`

文章正文容器使用 `<article class="app-prose">`。

## shadcn 组件

[`src/components/ui/`](../../src/components/ui/) 提供按 shadcn/ui New York v4 编写的 Astro 组件。交互组件使用 Starwind 的无样式 Astro 原语处理键盘操作和焦点，样式使用星罗的 Tailwind 主题令牌。

| 用途 | 组件                                                                                         |
| ---- | -------------------------------------------------------------------------------------------- |
| 操作 | Button、ButtonGroup、Toggle、ToggleGroup、DropdownMenu、ContextMenu                          |
| 表单 | Label、Input、Textarea、Checkbox、RadioGroup、Switch、Slider、Select、NativeSelect、Combobox |
| 浮层 | Dialog、AlertDialog、Sheet、Popover、HoverCard、Tooltip                                      |
| 内容 | Tabs、Accordion、Collapsible、Card、Avatar、Badge、Table、ScrollArea、Separator              |
| 图表 | ChartContainer、ChartTooltip、ChartTooltipContent、ChartLegendContent                        |
| 反馈 | Alert、Progress、Skeleton、Spinner、Kbd                                                      |

Button 的文字尺寸 `xs`、`sm`、`default`、`lg` 分别为 24、32、36、40 CSS 像素的高度，图标按钮的 `icon-xs`、`icon-sm`、`icon`、`icon-lg` 与之对应。Button 支持 `href`、禁用态和表单提交。需要在触发器中使用自带按钮时，可在支持 `asChild` 的触发器上启用该属性。

在 MDX 中从 `@/components/ui/<组件名>.astro` 导入组件。带多个部分的组件使用独立导入，比如 `Tabs`、`TabsList`、`TabsTrigger` 和 `TabsContent`。旧版的 `data-tab-trigger` / `data-tab-panel`、`data-dialog-open`，以及 DropdownMenu 的 `label` 和 Tooltip 的 `content` 写法仍可使用。

[可运行示例和源码](../../src/content/posts/doc-feature-examples.mdx) · [官方 New York 注册表源码](https://github.com/shadcn-ui/ui/tree/main/apps/v4/registry/new-york-v4/ui) · [Starwind Astro 原语](https://starwind.dev/docs/primitives/)

图表组件从 `@/components/ui/chart` 导入。支持柱状图、折线图、面积图、饼图与环形图、雷达图和径向条形图。数据通过 `data` 传入，系列名称、颜色和明暗主题通过 `config` 指定。`interactive={false}` 输出静态 SVG 和图例，适合无需交互的图表。

## 图标体系

星罗的图标通过 astro-icon + Font Awesome 实现构建期内联 SVG（sprite `<symbol>` 模式），**零运行时 JS、无字体网络请求**。

### 图标映射（FA5）

| 用途         | 图标名                                  |
| ------------ | --------------------------------------- |
| 搜索         | `fa-solid:search`                       |
| 关闭         | `fa-solid:times`                        |
| 邮件         | `fa-solid:envelope`                     |
| 其余 socials | `fa-brands:{name}`                      |
| x 社交       | `fa-brands:twitter`（FA5 无 x-twitter） |

### 社交图标动态解析

[`src/lib/socialIcons.ts`](../src/lib/socialIcons.ts) 通过 `import.meta.glob` 按文件名收集 `src/assets/icons/socials/*.astro`，`getSocialIcon(name)` 按名称解析。新增社交平台只需在 `socials/` 下加图标文件。

## 色板与视觉风格（配置切换）

构建期通过 `html[data-palette]` / `html[data-accent]` / `html[data-ui-style]` 应用 CSS 变量，零运行时主题包。

在 `xingluo.config.ts`：

```ts
features: {
  palette: "zinc",       // 基色：zinc | slate | stone | gray | neutral
  accent: "none",        // 强调色：none | blue | green | rose | orange | violet
  uiStyle: "new-york",   // 或 "default"
}
```

| 配置      | 取值                                                  | 说明                                                              |
| --------- | ----------------------------------------------------- | ----------------------------------------------------------------- |
| `palette` | `zinc`（默认）`slate` `stone` `gray` `neutral`        | 完整表面令牌；改编自 shadcn themes 注册表                         |
| `accent`  | `none`（默认）`blue` `green` `rose` `orange` `violet` | **品牌强调色**（primary 族）；≠ 表面 token `--accent`（hover 底） |
| `uiStyle` | `new-york`（默认）                                    | 圆角 0.625rem，贴近官网                                           |
| `uiStyle` | `default`                                             | 圆角 0.5rem，略强阴影                                             |

参考：[shadcn Theming](https://ui.shadcn.com/docs/theming)、官方 themes JSON（`ui.shadcn.com/r/themes/{zinc,slate,stone,gray,neutral}.json`）、[v4 colors](https://v4.shadcn.com/colors)、[theme generator](https://ui.shadcn.com/themes)。实现：`theme.css` + `palettes.css`。

## shadcn token 对齐

含 chart、sidebar、radius 阶梯。`components.json` 标注 style；不要对 Astro 主题直接 `npx shadcn add` React 组件。

## UI 原语示例

见文章「UI 组件示例」（`doc-ui-components`）。

---
title: 星罗内置功能示例（Markdown）
description: 用 Markdown 围栏试播带歌词的音频和带字幕的视频，并查看星罗支持的全部网页卡片和公式。
pubDatetime: 2026-12-02T15:30:00+08:00
category: 文档
tags:
  - 文档
  - 星罗
locale: zh-cn
---

本篇适合用 `.md` 写文章。每组效果下方都有可复制的原始代码。需要在正文中引入选项卡、对话框或图表，可参阅 [MDX 版](../doc-feature-examples/)。

把用到的功能合并到 `xingluo.config.ts` 的 `features` 中。两个播放器可以分别启用。

```ts
features: {
  players: { aplayer: true, dplayer: true },
  webCards: { enabled: true },
  math: "katex",
},
```

## Table of contents

### 插入文章目录

```markdown
## Table of contents
```

## APlayer 音频与同步歌词

这首《Daisy Bell》由 Edward M. Favor 演唱。录音与乐谱封面均为公版素材。播放或拖动进度条时，APlayer 会按时间戳切换歌词。[录音与许可](https://commons.wikimedia.org/wiki/File:Daisy_Bell_sung_by_Edward_M._Favor_denoised.ogg) · [乐谱封面与权利声明](https://digitalcollections.nypl.org/items/7a4a12ce-c701-6890-e040-e00a18067ca6)

```aplayer
{
  "audio": [
    {
      "name": "Daisy Bell (A Bicycle Built for Two)",
      "artist": "Edward M. Favor",
      "url": "https://upload.wikimedia.org/wikipedia/commons/transcoded/0/07/Daisy_Bell_sung_by_Edward_M._Favor_denoised.ogg/Daisy_Bell_sung_by_Edward_M._Favor_denoised.ogg.mp3",
      "cover": "https://images.nypl.org/index.php?id=1689561&t=w",
      "lrc": "[00:00.00]♪\n[00:06.10]There is a flower within my heart, Daisy, Daisy!\n[00:13.50]Planted one day by a glancing dart,\n[00:17.40]Planted by Daisy Bell!\n[00:20.30]Whether she loves me or loves me not,\n[00:24.10]Sometimes it's hard to tell;\n[00:27.20]Yet I am longing to share the lot\n[00:31.20]Of beautiful Daisy Bell!\n[00:36.50]Daisy, Daisy,\n[00:40.20]Give me your answer, do!\n[00:44.20]I'm half crazy,\n[00:47.20]All for the love of you!\n[00:50.10]It won't be a stylish marriage,\n[00:54.00]I can't afford a carriage,\n[00:57.60]But you'll look sweet upon the seat\n[01:01.20]Of a bicycle built for two!\n[01:06.50]We will go tandem as man and wife,\n[01:12.30]Daisy, Daisy!\n[01:16.10]Wheeling away down the road of life,\n[01:19.40]I and my Daisy Bell!\n[01:22.00]When the night's dark we can both despise\n[01:26.30]Policeman and lamps as well;\n[01:29.60]There are bright lights in the dazzling eyes\n[01:33.10]Of beautiful Daisy Bell!\n[01:39.10]Daisy, Daisy,\n[01:43.00]Give me your answer, do!\n[01:46.20]I'm half crazy,\n[01:49.70]All for the love of you!\n[01:53.20]It won't be a stylish marriage,\n[01:56.50]I can't afford a carriage,\n[02:00.70]But you'll look sweet upon the seat\n[02:03.10]Of a bicycle built for two!"
    }
  ],
  "lrcType": 1,
  "loop": "none",
  "volume": 0.4
}
```

````markdown
```aplayer
{
  "audio": [
    {
      "name": "Daisy Bell (A Bicycle Built for Two)",
      "artist": "Edward M. Favor",
      "url": "https://upload.wikimedia.org/wikipedia/commons/transcoded/0/07/Daisy_Bell_sung_by_Edward_M._Favor_denoised.ogg/Daisy_Bell_sung_by_Edward_M._Favor_denoised.ogg.mp3",
      "cover": "https://images.nypl.org/index.php?id=1689561&t=w",
      "lrc": "[00:00.00]♪\n[00:06.10]There is a flower within my heart, Daisy, Daisy!\n[00:13.50]Planted one day by a glancing dart,\n[00:17.40]Planted by Daisy Bell!\n[00:20.30]Whether she loves me or loves me not,\n[00:24.10]Sometimes it's hard to tell;\n[00:27.20]Yet I am longing to share the lot\n[00:31.20]Of beautiful Daisy Bell!\n[00:36.50]Daisy, Daisy,\n[00:40.20]Give me your answer, do!\n[00:44.20]I'm half crazy,\n[00:47.20]All for the love of you!\n[00:50.10]It won't be a stylish marriage,\n[00:54.00]I can't afford a carriage,\n[00:57.60]But you'll look sweet upon the seat\n[01:01.20]Of a bicycle built for two!\n[01:06.50]We will go tandem as man and wife,\n[01:12.30]Daisy, Daisy!\n[01:16.10]Wheeling away down the road of life,\n[01:19.40]I and my Daisy Bell!\n[01:22.00]When the night's dark we can both despise\n[01:26.30]Policeman and lamps as well;\n[01:29.60]There are bright lights in the dazzling eyes\n[01:33.10]Of beautiful Daisy Bell!\n[01:39.10]Daisy, Daisy,\n[01:43.00]Give me your answer, do!\n[01:46.20]I'm half crazy,\n[01:49.70]All for the love of you!\n[01:53.20]It won't be a stylish marriage,\n[01:56.50]I can't afford a carriage,\n[02:00.70]But you'll look sweet upon the seat\n[02:03.10]Of a bicycle built for two!"
    }
  ],
  "lrcType": 1,
  "loop": "none",
  "volume": 0.4
}
```
````

## DPlayer 视频与字幕

视频及英文 WebVTT 字幕来自 MDN 的共享素材。播放后可通过播放器的字幕按钮切换显示。[视频和字幕出处](https://github.com/mdn/shared-assets)

```dplayer
{
  "video": {
    "url": "https://mdn.github.io/shared-assets/videos/friday.mp4"
  },
  "subtitle": {
    "url": "https://mdn.github.io/shared-assets/misc/friday.vtt",
    "type": "webvtt"
  },
  "preload": "metadata",
  "hotkey": false
}
```

````markdown
```dplayer
{
  "video": {
    "url": "https://mdn.github.io/shared-assets/videos/friday.mp4"
  },
  "subtitle": {
    "url": "https://mdn.github.io/shared-assets/misc/friday.vtt",
    "type": "webvtt"
  },
  "preload": "metadata",
  "hotkey": false
}
```
````

## 网页卡片

将完整网址独占一段，并在网址之间留出空行。星罗在构建时按 URL 类型获取卡片信息。平台限制访问时，卡片使用站点信息或配置中的备用标题，仍可点击访问原链接。

### GitHub

**仓库**

https://github.com/withastro/astro

**用户或组织**

https://github.com/withastro

**Issue**

https://github.com/withastro/astro/issues/1234

**Pull Request**

https://github.com/withastro/astro/pull/18918

```markdown
https://github.com/withastro/astro

https://github.com/withastro

https://github.com/withastro/astro/issues/1234

https://github.com/withastro/astro/pull/18918
```

### 哔哩哔哩

**视频**

https://www.bilibili.com/video/BV1q5411L7GR

**用户主页**

https://space.bilibili.com/208259

**动态**

https://www.bilibili.com/opus/447831987941662339

**专栏文章**

https://www.bilibili.com/read/cv28798524

```markdown
https://www.bilibili.com/video/BV1q5411L7GR

https://space.bilibili.com/208259

https://www.bilibili.com/opus/447831987941662339

https://www.bilibili.com/read/cv28798524
```

### 知乎

**用户主页**

https://www.zhihu.com/people/zhihu

**专栏文章**

https://zhuanlan.zhihu.com/p/21496568

**回答**

https://www.zhihu.com/question/439768601/answer/1683913941

```markdown
https://www.zhihu.com/people/zhihu

https://zhuanlan.zhihu.com/p/21496568

https://www.zhihu.com/question/439768601/answer/1683913941
```

### X / Twitter

**推文**

https://x.com/NASAWebb/status/1546621080298835970

```markdown
https://x.com/NASAWebb/status/1546621080298835970
```

### Hugging Face

**模型**

https://huggingface.co/google-bert/bert-base-uncased

**数据集**

https://huggingface.co/datasets/stanfordnlp/imdb

**Space**

https://huggingface.co/spaces/gradio/hello_world

```markdown
https://huggingface.co/google-bert/bert-base-uncased

https://huggingface.co/datasets/stanfordnlp/imdb

https://huggingface.co/spaces/gradio/hello_world
```

### arXiv

**论文**

https://arxiv.org/abs/1706.03762

```markdown
https://arxiv.org/abs/1706.03762
```

### 通用网页

**页面**

https://astro.build/

```markdown
https://astro.build/
```

## 正文样式

### 正文排版

点击图片可以打开灯箱。

示例包含 **粗体**、_斜体_、~~删除线~~、行内代码 `pnpm build`、键帽 <kbd>Esc</kbd> 和 [站内锚点](#数学公式)。

> 引用可以保留多段内容。
>
> 下一段仍然在引用中。

1. 安装依赖
2. 启动开发服务器
   - 编辑一篇 Markdown 文章
   - 在浏览器中预览

- [x] 构建页面
- [ ] 发布页面

正文也可以添加脚注。[^feature-example]

[^feature-example]: 星罗在文章末尾渲染脚注，并提供返回正文的链接。

---

![《Daisy Bell》乐谱封面](https://images.nypl.org/index.php?id=1689561&t=w)

```markdown
示例包含 **粗体**、_斜体_、~~删除线~~、行内代码 `pnpm build`、键帽 <kbd>Esc</kbd> 和 [站内锚点](#数学公式)。

> 引用可以保留多段内容。
>
> 下一段仍然在引用中。

1. 安装依赖
2. 启动开发服务器
   - 编辑一篇 Markdown 文章
   - 在浏览器中预览

- [x] 构建页面
- [ ] 发布页面

正文也可以添加脚注。[^feature-example]

[^feature-example]: 星罗在文章末尾渲染脚注，并提供返回正文的链接。

---

![《Daisy Bell》乐谱封面](https://images.nypl.org/index.php?id=1689561&t=w)
```

### 表格

列宽超过正文时，可在表格内横向滚动。

| 功能       | Markdown 写法  | MDX 写法      | 处理时机           |
| ---------- | -------------- | ------------- | ------------------ |
| 音乐播放器 | `aplayer` 围栏 | `<APlayer />` | 滚动到视口后初始化 |
| 网页卡片   | 独占一段的链接 | `<WebCard />` | 构建时获取信息     |
| 数学公式   | 美元符号       | 美元符号      | 构建时渲染         |

```markdown
| 功能       | Markdown 写法  | MDX 写法      | 处理时机           |
| ---------- | -------------- | ------------- | ------------------ |
| 音乐播放器 | `aplayer` 围栏 | `<APlayer />` | 滚动到视口后初始化 |
| 网页卡片   | 独占一段的链接 | `<WebCard />` | 构建时获取信息     |
| 数学公式   | 美元符号       | 美元符号      | 构建时渲染         |
```

### 标注框

下面展示 13 种标注样式，以及默认展开和默认折叠的写法。

> [!NOTE] 笔记
> 记录关键配置。

> [!ABSTRACT] 摘要
> 概览本节内容。

> [!INFO] 信息
> 展示运行环境。

> [!TODO] 待办
> 列出尚未完成的步骤。

> [!TIP] 技巧
> 用快捷键快速搜索。

> [!SUCCESS] 成功
> 静态页面构建完成。

> [!QUESTION] 问题
> 如何启用 MathJax？

> [!WARNING] 警告
> 更新前请备份配置。

> [!FAILURE] 失败
> 示例媒体下载失败。

> [!DANGER] 危险
> 删除操作会清空数据。

> [!BUG] 缺陷
> 记录可复现的显示异常。

> [!EXAMPLE] 示例
> 可以在标注内嵌入代码。

> [!QUOTE] 引用
> 静态页面也可以包含交互。

> [!TIP]+ 默认展开
> 再次点击标题即可收起。

> [!NOTE]- 默认折叠
> 点击标题展开正文。

```markdown
> [!NOTE] 笔记
> 记录关键配置。

> [!ABSTRACT] 摘要
> 概览本节内容。

> [!INFO] 信息
> 展示运行环境。

> [!TODO] 待办
> 列出尚未完成的步骤。

> [!TIP] 技巧
> 用快捷键快速搜索。

> [!SUCCESS] 成功
> 静态页面构建完成。

> [!QUESTION] 问题
> 如何启用 MathJax？

> [!WARNING] 警告
> 更新前请备份配置。

> [!FAILURE] 失败
> 示例媒体下载失败。

> [!DANGER] 危险
> 删除操作会清空数据。

> [!BUG] 缺陷
> 记录可复现的显示异常。

> [!EXAMPLE] 示例
> 可以在标注内嵌入代码。

> [!QUOTE] 引用
> 静态页面也可以包含交互。

> [!TIP]+ 默认展开
> 再次点击标题即可收起。

> [!NOTE]- 默认折叠
> 点击标题展开正文。
```

### 折叠内容

<details>
  <summary>展开查看命令</summary>
  <p>执行 <code>pnpm build</code> 可生成静态站点。</p>
</details>

```markdown
<details>
  <summary>展开查看命令</summary>
  <p>执行 <code>pnpm build</code> 可生成静态站点。</p>
</details>
```

### 代码高亮

代码块顶部显示文件名和复制按钮。围栏中的 `{1,3-4}` 按源码行号高亮，`/output/` 高亮字面文本。

默认显示全部行。围栏加上 `lines=3` 后，代码区最多显示三行，可以滚动查看其余内容，复制按钮仍会复制完整代码。

```ts file=build.ts
const output = "dist"; // [!code highlight]
const draft = true; // [!code --]
const draft = false; // [!code ++]
console.log("build", output, draft); // [!code word:build]
```

````text
```ts file=build.ts
const output = "dist"; // [!code highlight]
const draft = true; // [!code --]
const draft = false; // [!code ++]
console.log("build", output, draft); // [!code word:build]
```
````

```ts filename="src/preview/build.ts" {1,3-4} /output/
const output = "dist";
const options = { draft: false };
console.log(output, options);
await build(output, options);
```

````text
```ts filename="src/preview/build.ts" {1,3-4} /output/
const output = "dist";
const options = { draft: false };
console.log(output, options);
await build(output, options);
```
````

注释标记还可以标出增删行、聚焦行及提示、警告和错误。鼠标移入代码框或用键盘聚焦时，普通行会恢复原有亮度。

```ts file=build-check.ts
const output = "dist";
const draft = true; // [!code --]
const draft = false; // [!code ++]
await build(output, { draft }); // [!code focus]
console.info("已启用构建缓存"); // [!code info]
console.warn("跳过草稿"); // [!code warning]
throw new Error("发布失败"); // [!code error]
```

````text
```ts file=build-check.ts
const output = "dist";
const draft = true; // [!code --]
const draft = false; // [!code ++]
await build(output, { draft }); // [!code focus]
console.info("已启用构建缓存"); // [!code info]
console.warn("跳过草稿"); // [!code warning]
throw new Error("发布失败"); // [!code error]
```
````

```text filename="deploy log.txt" lines=3
安装依赖
检查类型
构建页面
生成索引
发布站点
```

````markdown
```text filename="deploy log.txt" lines=3
安装依赖
检查类型
构建页面
生成索引
发布站点
```
````

### 数学公式

行内公式 $a^2+b^2=c^2$。块级公式单独成行。

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$

```markdown
行内公式 $a^2+b^2=c^2$。块级公式单独成行。

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$
```

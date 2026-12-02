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

本篇适合用 `.md` 写文章。每组效果下方都有可复制的原始代码。需要在正文中引入选项卡或对话框，可参阅 [MDX 版](../doc-feature-examples/)。

把用到的功能合并到 `xingluo.config.ts` 的 `features` 中。两个播放器可以分别启用。

```ts
features: {
  players: { aplayer: true, dplayer: true },
  webCards: { enabled: true },
  math: "katex",
},
```

## APlayer 音频与同步歌词

录音来自 Wikimedia Commons，由 CommandSpry 演唱，采用 CC BY-SA 3.0。示例用 `lrcType` 的值 `1` 读取内嵌 LRC 歌词。播放后可在进度条拖动定位。[录音与许可](<https://commons.wikimedia.org/wiki/File:Twinkle_twinkle_little_star_(vocal).ogg>)

```aplayer
{
  "audio": [
    {
      "name": "Twinkle, Twinkle, Little Star",
      "artist": "CommandSpry",
      "url": "https://upload.wikimedia.org/wikipedia/commons/2/25/Twinkle_twinkle_little_star_%28vocal%29.ogg",
      "lrc": "[00:00.00]♪\n[00:04.40]Twinkle, twinkle, little star,\n[00:07.40]How I wonder what you are!\n[00:10.00]Up above the world so high,\n[00:13.00]Like a diamond in the sky.\n[00:16.70]Twinkle, twinkle, little star,\n[00:20.00]How I wonder what you are!"
    }
  ],
  "lrcType": 1,
  "loop": "none",
  "volume": 0.4
}
```

`markdown` 代码块外层的四个反引号用于展示源码。复制播放器时，保留内部的 `aplayer` 围栏。

````markdown
```aplayer
{
  "audio": [
    {
      "name": "Twinkle, Twinkle, Little Star",
      "artist": "CommandSpry",
      "url": "https://upload.wikimedia.org/wikipedia/commons/2/25/Twinkle_twinkle_little_star_%28vocal%29.ogg",
      "lrc": "[00:00.00]♪\n[00:04.40]Twinkle, twinkle, little star,\n[00:07.40]How I wonder what you are!\n[00:10.00]Up above the world so high,\n[00:13.00]Like a diamond in the sky.\n[00:16.70]Twinkle, twinkle, little star,\n[00:20.00]How I wonder what you are!"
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

将完整网址独占一段，并在网址之间留出空行。星罗在构建时按 URL 类型获取卡片信息。部分哔哩哔哩和知乎页面会限制构建请求，卡片可能只显示站点或验证页标题，仍可点击访问原链接。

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

https://www.bilibili.com/video/BV1xx411c7mD

**用户主页**

https://space.bilibili.com/208259

**动态**

https://www.bilibili.com/opus/447831987941662339

**专栏文章**

https://www.bilibili.com/read/cv28798524

```markdown
https://www.bilibili.com/video/BV1xx411c7mD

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

## 标注与数学公式

> [!TIP]
> 行内公式用单个美元符号，例如 $a^2+b^2=c^2$。独立一行的公式用两个美元符号包裹。

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$

```markdown
> [!TIP]
> 行内公式用单个美元符号，例如 $a^2+b^2=c^2$。独立一行的公式用两个美元符号包裹。

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$
```

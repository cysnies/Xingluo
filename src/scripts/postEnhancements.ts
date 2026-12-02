/**
 * 文章详情页客户端交互增强
 *
 * 包含四项功能：
 * - 标题锚点链接：为 h2~h6 追加可复制的 # 锚点
 * - 代码块复制按钮：为每个 pre 块生成复制按钮
 * - 图片灯箱：点击文章内图片打开无障碍预览，支持缩放与平移
 * - 阅读进度条：顶部滚动进度指示
 *
 * 所有功能在 View Transitions 切换后重新初始化
 */

import { bindPostLightbox } from "./bindPostLightbox";
import { getReadingProgress } from "@/utils/readingProgress";

/** 文章正文容器 */
const ARTICLE_SELECTOR = "#article";
/** 进度条容器 id */
const PROGRESS_BAR_ID = "reading-progress-bar";

/** 从文章容器读取 i18n 文案 */
function readLabels(root: HTMLElement) {
  const ds = root.dataset;
  return {
    copy: ds.copy ?? "Copy",
    copied: ds.copied ?? "Copied",
    copyFailed: ds.copyFailed ?? "Could not copy",
    linkHeading: ds.linkHeading ?? "Link to this heading",
  };
}

/** 为标题元素追加锚点链接 */
function addHeadingLinks(root: HTMLElement, linkHeading: string) {
  const headings = Array.from(root.querySelectorAll("h2, h3, h4, h5, h6"));
  for (const heading of headings) {
    if (heading.closest(".not-prose, dialog")) continue;
    if (heading.querySelector(".heading-link")) continue;
    if (!heading.id) continue;
    heading.classList.add("group", "heading-anchor");

    const link = document.createElement("a");
    link.className = "heading-link no-underline";
    link.href = "#" + heading.id;
    link.setAttribute("aria-label", linkHeading);

    // 将标题的所有现有子节点移入链接内（使标题文本本身也成为可点击的超链接）
    while (heading.firstChild) {
      link.appendChild(heading.firstChild);
    }

    // 添加 # 符号，默认隐藏，鼠标悬停到标题上时显示
    const hashSpan = document.createElement("span");
    hashSpan.setAttribute("aria-hidden", "true");
    hashSpan.textContent = "#";
    hashSpan.className =
      "ms-1 opacity-0 transition-opacity group-hover:opacity-100";
    link.appendChild(hashSpan);

    heading.appendChild(link);
  }
}

function localizeInlineToc(root: HTMLElement) {
  const title = root.querySelector("[data-inline-toc-heading]");
  if (title && root.dataset.inlineTocTitle)
    title.textContent = root.dataset.inlineTocTitle;
  const details = root.querySelector<HTMLDetailsElement>("[data-inline-toc]");
  const summary = details?.querySelector("summary");
  if (!details || !summary) return;
  const updateLabel = () => {
    const label = details.open
      ? root.dataset.inlineTocCollapse
      : root.dataset.inlineTocExpand;
    if (label) summary.textContent = label;
  };
  details.addEventListener("toggle", updateLabel);
  updateLabel();
}

/** 为代码块追加复制按钮 */
function attachCopyButtons(
  root: HTMLElement,
  labels: { copy: string; copied: string; copyFailed: string },
) {
  const codeBlocks = root.querySelectorAll<HTMLPreElement>("pre");
  for (const codeBlock of codeBlocks) {
    const code = codeBlock.querySelector(":scope > code");
    if (!code || codeBlock.dataset.copyBound) continue;
    codeBlock.dataset.copyBound = "true";
    const actions = codeBlock
      .closest(".xng-code-frame")
      ?.querySelector(":scope > .xng-code-header > .xng-code-actions");

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "copy-code";
    copyButton.setAttribute("aria-label", labels.copy);
    copyButton.textContent = labels.copy;
    codeBlock.tabIndex = 0;
    const status = document.createElement("span");
    status.className = "sr-only";
    status.setAttribute("role", "status");

    if (actions) {
      actions.append(copyButton, status);
    } else {
      const wrapper = document.createElement("div");
      wrapper.className = "xng-code-frame";
      const header = document.createElement("div");
      header.className = "xng-code-header";
      header.append(copyButton, status);
      codeBlock.before(wrapper);
      wrapper.append(header, codeBlock);
    }

    let reset: ReturnType<typeof setTimeout> | undefined;
    copyButton.addEventListener("click", async () => {
      let feedback: string;
      try {
        await navigator.clipboard.writeText(code.textContent ?? "");
        feedback = labels.copied;
      } catch {
        feedback = labels.copyFailed;
      }
      clearTimeout(reset);
      copyButton.textContent = feedback;
      status.textContent = feedback;
      reset = setTimeout(() => {
        copyButton.textContent = labels.copy;
        status.textContent = "";
      }, 1600);
    });
  }
}

/** 阅读进度条：创建并绑定滚动监听（监听仅绑定一次，跨导航复用） */
let progressBarBound = false;
let progressFrame: number | null = null;
let progressResizeObserver: ResizeObserver | null = null;

function updateReadingProgress() {
  const article = document.querySelector<HTMLElement>(ARTICLE_SELECTOR);
  if (!article) return;
  const rect = article.getBoundingClientRect();
  const headerBottom =
    document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
  const summaryHeight =
    document
      .querySelector("[data-toc-mobile] > summary")
      ?.getBoundingClientRect().height ?? 0;
  const ratio = getReadingProgress(
    rect.top,
    rect.height,
    window.innerHeight,
    Math.max(0, headerBottom) + summaryHeight + 24,
  );
  const percent = Math.round(ratio * 100);
  const bar = document.getElementById(PROGRESS_BAR_ID);
  if (bar) bar.style.transform = `scaleX(${ratio})`;
  document
    .querySelectorAll<HTMLElement>("[data-reading-progress-value]")
    .forEach((value) => {
      value.textContent = `${percent}%`;
    });
  document
    .querySelectorAll<HTMLElement>("[data-reading-progress-meter]")
    .forEach((meter) => {
      meter.setAttribute("aria-valuenow", String(percent));
    });
}

function scheduleReadingProgress() {
  if (progressFrame !== null) return;
  progressFrame = requestAnimationFrame(() => {
    progressFrame = null;
    updateReadingProgress();
  });
}

function setupProgressBar() {
  const existing = document.getElementById(PROGRESS_BAR_ID);
  if (!existing) {
    const bar = document.createElement("div");
    bar.id = PROGRESS_BAR_ID;
    bar.setAttribute("aria-hidden", "true");
    bar.className =
      "fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-primary transition-transform duration-75 ease-out motion-reduce:transition-none";
    bar.style.transform = "scaleX(0)";
    document.body.appendChild(bar);
  }

  progressResizeObserver?.disconnect();
  const article = document.querySelector(ARTICLE_SELECTOR);
  if (article && typeof ResizeObserver !== "undefined") {
    progressResizeObserver = new ResizeObserver(scheduleReadingProgress);
    progressResizeObserver.observe(article);
  }
  updateReadingProgress();
  if (progressBarBound) return;
  progressBarBound = true;
  window.addEventListener("scroll", scheduleReadingProgress, { passive: true });
  window.addEventListener("resize", scheduleReadingProgress, { passive: true });
  document.addEventListener("astro:page-load", scheduleReadingProgress);
}

let destroyLightbox: (() => void) | undefined;
let enhancedArticle: HTMLElement | undefined;

/** 初始化全部文章页交互 */
function setupPostEnhancements() {
  const root = document.querySelector<HTMLElement>(ARTICLE_SELECTOR);
  if (!root || root === enhancedArticle) return;
  enhancedArticle = root;

  const labels = readLabels(root);
  localizeInlineToc(root);
  addHeadingLinks(root, labels.linkHeading);
  attachCopyButtons(root, labels);
  destroyLightbox = bindPostLightbox(root);
  setupProgressBar();
}

setupPostEnhancements();

// 页面位置由 Astro 路由恢复，锚点和历史位置对应的进度随页面初始化更新。
document.addEventListener("astro:after-swap", setupPostEnhancements);

// 切换前关闭可能打开的灯箱，避免残留
document.addEventListener("astro:before-swap", () => {
  destroyLightbox?.();
  destroyLightbox = undefined;
  enhancedArticle = undefined;
  progressResizeObserver?.disconnect();
  if (progressFrame !== null) {
    cancelAnimationFrame(progressFrame);
    progressFrame = null;
  }
});

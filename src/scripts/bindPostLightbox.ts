import type { openPostLightbox } from "./postLightbox";

export function bindPostLightbox(root: HTMLElement) {
  const article = root.closest<HTMLElement>("[data-post-gallery]");
  if (!article) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  const labels = {
    zoom: root.dataset.zoom ?? "Zoom image",
    preview: (root.dataset.preview ?? "Image preview").replace(/[:：]\s*$/, ""),
    close: root.dataset.close ?? "Close image preview",
    previous: root.dataset.previousImage ?? "Previous image",
    next: root.dataset.nextImage ?? "Next image",
    error: root.dataset.imageError ?? "Image could not be loaded",
  };
  const images = [
    ...article.querySelectorAll<HTMLImageElement>(
      "img[data-post-hero], #article img",
    ),
  ].filter(
    (image) =>
      Boolean(image.getAttribute("src") || image.getAttribute("srcset")) &&
      !image.closest(
        "a, button, [role=button], [data-no-lightbox], video, [data-webcard], .xng-aplayer, .xng-dplayer",
      ),
  );
  const eligible = new Set(images);
  let close: ReturnType<typeof openPostLightbox> | undefined;
  let request = 0;

  for (const image of images) {
    image.dataset.lightboxTrigger = "";
    image.setAttribute("role", "button");
    image.tabIndex = 0;
    image.setAttribute("aria-haspopup", "dialog");
    image.setAttribute(
      "aria-label",
      image.alt ? [labels.zoom, image.alt].join(" · ") : labels.zoom,
    );
  }

  async function activate(event: Event) {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !eligible.has(image)) return;
    event.preventDefault();
    if (document.documentElement.classList.contains("post-lightbox-open"))
      return;
    const current = ++request;
    try {
      const { openPostLightbox } = await import("./postLightbox");
      if (signal.aborted || request !== current || !image.isConnected) return;
      close = openPostLightbox(
        images.filter((item) => !item.closest("[hidden], details:not([open])")),
        image,
        labels,
      );
    } catch (error) {
      console.error("[xingluo] 图片灯箱加载失败", error);
    }
  }

  article.addEventListener("click", (event) => void activate(event), {
    signal,
  });
  article.addEventListener(
    "keydown",
    (event) => {
      if (!event.repeat && (event.key === "Enter" || event.key === " "))
        void activate(event);
    },
    { signal },
  );

  return () => {
    controller.abort();
    close?.();
  };
}

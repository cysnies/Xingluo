import PhotoSwipe from "photoswipe";
import type { SlideData } from "photoswipe";
import "photoswipe/style.css";
import "@/styles/postLightbox.css";

type LightboxLabels = {
  zoom: string;
  preview: string;
  close: string;
  previous: string;
  next: string;
  error: string;
};

function slideFor(image: HTMLImageElement): SlideData {
  const src = image.currentSrc || image.src;
  return {
    src,
    msrc: src,
    width: image.naturalWidth || image.width || 1280,
    height: image.naturalHeight || image.height || 720,
    alt: image.alt,
    element: image,
    thumbCropped: image.hasAttribute("data-lightbox-cropped"),
  };
}

function captionFor(image?: HTMLElement) {
  if (!(image instanceof HTMLImageElement)) return "";
  return (
    image.closest("figure")?.querySelector("figcaption")?.textContent?.trim() ||
    image.alt
  );
}

export function openPostLightbox(
  images: HTMLImageElement[],
  trigger: HTMLImageElement,
  labels: LightboxLabels,
) {
  const slides = images.map(slideFor);
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const lightbox = new PhotoSwipe({
    dataSource: slides,
    index: images.indexOf(trigger),
    returnFocus: false,
    loop: false,
    wheelToZoom: true,
    bgClickAction: "close",
    closeTitle: labels.close,
    zoomTitle: labels.zoom,
    arrowPrevTitle: labels.previous,
    arrowNextTitle: labels.next,
    errorMsg: labels.error,
    paddingFn: (_viewport, item) => ({
      top: 52,
      right: 12,
      bottom: captionFor(item.element) ? 72 : 16,
      left: 12,
    }),
    ...(reducedMotion && {
      showHideAnimationType: "none",
      zoomAnimationDuration: 0,
      showAnimationDuration: 0,
      hideAnimationDuration: 0,
    }),
  });

  lightbox.on("afterInit", () => {
    lightbox.element?.setAttribute("aria-modal", "true");
    lightbox.element?.setAttribute("aria-label", labels.preview);
    document.documentElement.classList.add("post-lightbox-open");
  });

  let ready = false;
  let disposed = false;
  lightbox.on("bindEvents", () => {
    ready = true;
    if (disposed) queueMicrotask(() => lightbox.destroy());
  });

  lightbox.on("destroy", () => {
    document.documentElement.classList.remove("post-lightbox-open");
    if (!disposed && trigger.isConnected)
      trigger.focus({ preventScroll: true });
  });

  lightbox.on("uiRegister", () => {
    lightbox.ui?.registerElement({
      name: "post-caption",
      appendTo: "root",
      onInit(element, gallery) {
        gallery.on("change", () => {
          const caption = captionFor(gallery.currSlide?.data.element);
          element.textContent = caption;
          element.hidden = !caption;
        });
      },
    });
  });

  // 还未滚到的懒加载图片可能没有固有尺寸。实际图片解码后以原图尺寸重新计算缩放。
  lightbox.on("loadComplete", ({ content, slide, isError }) => {
    const image = content.element;
    if (isError || !(image instanceof HTMLImageElement)) return;
    const { naturalWidth: width, naturalHeight: height } = image;
    const data = slides[slide.index];
    if (!width || !height || (data.width === width && data.height === height))
      return;
    Object.assign(data, { width, height });
    queueMicrotask(() => {
      if (lightbox.isOpen && !lightbox.isDestroying) {
        lightbox.refreshSlideContent(slide.index);
      }
    });
  });

  lightbox.init();
  return () => {
    if (disposed || lightbox.isDestroying) return;
    disposed = true;
    // PhotoSwipe 忽略开场动画期间的关闭请求。
    if (ready) lightbox.destroy();
  };
}

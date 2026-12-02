import { cacheGet, cacheSet } from "./cache";
import { detectPlatform } from "./detect";
import { fetchArxiv } from "./adapters/arxiv";
import { fetchBilibili, normalizeBilibiliImage } from "./adapters/bilibili";
import { fetchGeneric, isPlatformChallengeTitle } from "./adapters/generic";
import { fetchGitHub } from "./adapters/github";
import { fetchHuggingFace } from "./adapters/huggingface";
import { fetchTwitter } from "./adapters/twitter";
import { fetchZhihu } from "./adapters/zhihu";
import { isSafeFetchUrl } from "./safeUrl";
import type { WebCardData, WebCardsConfig } from "./types";

const DEFAULTS: WebCardsConfig = {
  enabled: true,
  timeoutMs: 8000,
  cache: true,
};

function withFallbackMetadata(
  data: WebCardData,
  metadata: WebCardsConfig["fallbackMetadata"],
  rawUrl: string,
): WebCardData {
  const fallback = metadata?.[rawUrl] ?? metadata?.[data.url];
  if (!fallback) return data;
  const title = data.degraded && fallback.title?.trim();
  const image = fallback.image?.trim();
  return {
    ...data,
    title: title || data.title,
    description: title
      ? fallback.description?.trim() || undefined
      : data.description,
    image: data.image ?? (image && isSafeFetchUrl(image) ? image : undefined),
  };
}

/** 构建期解析 URL → 统一卡片数据（含缓存与降级） */
export async function resolveWebCard(
  rawUrl: string,
  config: Partial<WebCardsConfig> = {},
): Promise<WebCardData> {
  const cfg = { ...DEFAULTS, ...config };
  const url = rawUrl.trim();
  if (!isSafeFetchUrl(url)) {
    return {
      url,
      platform: "generic",
      kind: "page",
      title: url,
      degraded: true,
    };
  }
  const match = detectPlatform(url);
  const retryDegraded =
    match?.platform === "bilibili" || match?.platform === "zhihu";
  const isBilibiliVideo =
    match?.platform === "bilibili" && match.kind === "video";
  const cached = cacheGet(url, cfg.cache, retryDegraded);
  const cachedImage = isBilibiliVideo
    ? normalizeBilibiliImage(cached?.image)
    : cached?.image;
  if (
    cached &&
    cached.platform === match?.platform &&
    cached.kind === match.kind &&
    !(cached.image && !cachedImage) &&
    !(
      retryDegraded &&
      !cached.description &&
      cached.title === cached.siteName
    ) &&
    !isPlatformChallengeTitle(cached.platform, cached.title)
  ) {
    return withFallbackMetadata(
      { ...cached, image: cachedImage },
      cfg.fallbackMetadata,
      url,
    );
  }
  if (!match) {
    const degraded: WebCardData = {
      url,
      platform: "generic",
      kind: "page",
      title: url,
      degraded: true,
    };
    cacheSet(url, degraded, cfg.cache);
    return degraded;
  }

  let data: WebCardData;
  try {
    switch (match.platform) {
      case "github":
        data = await fetchGitHub(match, cfg.timeoutMs);
        break;
      case "bilibili":
        data = await fetchBilibili(match, cfg.timeoutMs);
        break;
      case "zhihu":
        data = await fetchZhihu(match, cfg.timeoutMs);
        break;
      case "twitter":
        data = await fetchTwitter(match, cfg.timeoutMs);
        break;
      case "arxiv":
        data = await fetchArxiv(match, cfg.timeoutMs);
        break;
      case "huggingface":
        data = await fetchHuggingFace(match, cfg.timeoutMs);
        break;
      default:
        data = await fetchGeneric(match, cfg.timeoutMs);
    }
  } catch {
    data = await fetchGeneric(match, cfg.timeoutMs).catch(() => ({
      url: match.url,
      platform: match.platform,
      kind: match.kind,
      title: match.url,
      degraded: true,
    }));
  }

  if (isBilibiliVideo) {
    data.image = normalizeBilibiliImage(data.image);
  }
  cacheSet(url, data, cfg.cache && !(retryDegraded && data.degraded));
  return withFallbackMetadata(data, cfg.fallbackMetadata, url);
}

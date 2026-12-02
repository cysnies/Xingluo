import { fetchJson } from "../http";
import { fetchGeneric } from "./generic";
import type { PlatformMatch, WebCardData } from "../types";

/** 视频 API 可能返回 HTTP 地址，也可能以透明图片代表无封面。 */
export function normalizeBilibiliImage(image?: string): string | undefined {
  if (!image) return undefined;
  try {
    const url = new URL(image, "https://www.bilibili.com");
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    if (
      url.hostname.endsWith(".hdslb.com") ||
      url.hostname.endsWith(".biliimg.com")
    ) {
      if (/\/transparent\.png(?:@.*)?$/i.test(url.pathname)) return undefined;
      url.protocol = "https:";
    }
    return url.href;
  } catch {
    return undefined;
  }
}

function fmt(n: number | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1)}亿`;
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}万`;
  return String(n);
}

interface BiliVideoResp {
  code?: number;
  data?: {
    title?: string;
    desc?: string;
    pic?: string;
    owner?: { name?: string; mid?: number; face?: string };
    stat?: { view?: number; like?: number; danmaku?: number; reply?: number };
    bvid?: string;
  };
}

interface BiliUserResp {
  code?: number;
  data?: {
    name?: string;
    sign?: string;
    face?: string;
    mid?: number;
    level?: number;
    follower?: number;
  };
}

interface BiliUserCardResp {
  code?: number;
  data?: {
    card?: { name?: string; sign?: string; face?: string };
    follower?: number;
  };
}

interface BiliArticleResp {
  code?: number;
  data?: {
    title?: string;
    summary?: string;
    banner_url?: string;
    image_urls?: string[];
    author_name?: string;
    stats?: { view?: number; like?: number; reply?: number };
  };
}

/** Bilibili：视频 / 用户 / 专栏；动态多走 OG 降级 */
export async function fetchBilibili(
  match: PlatformMatch,
  timeoutMs: number,
): Promise<WebCardData> {
  if (match.kind === "video") {
    const q = match.params.bvid
      ? `bvid=${encodeURIComponent(match.params.bvid)}`
      : `aid=${encodeURIComponent(match.params.aid || "")}`;
    const resp = await fetchJson<BiliVideoResp>(
      `https://api.bilibili.com/x/web-interface/view?${q}`,
      { timeoutMs },
    );
    const d = resp?.data;
    if (resp?.code !== 0 || !d?.title) return fetchGeneric(match, timeoutMs);
    const cover = normalizeBilibiliImage(d?.pic);
    const og = cover ? undefined : await fetchGeneric(match, timeoutMs);
    const image = cover ?? normalizeBilibiliImage(og?.image);
    return {
      url: match.url,
      platform: "bilibili",
      kind: "video",
      title: d.title,
      description: d.desc || undefined,
      siteName: "哔哩哔哩",
      favicon: "https://www.bilibili.com/favicon.ico",
      image,
      author: d.owner?.name,
      authorAvatar: d.owner?.face,
      stats: [
        { key: "views", value: fmt(d.stat?.view) },
        { key: "likes", value: fmt(d.stat?.like) },
        { key: "danmaku", value: fmt(d.stat?.danmaku) },
      ],
    };
  }

  if (match.kind === "user" && match.params.mid) {
    const mid = encodeURIComponent(match.params.mid);
    const cardResp = await fetchJson<BiliUserCardResp>(
      `https://api.bilibili.com/x/web-interface/card?mid=${mid}`,
      { timeoutMs },
    );
    let user: BiliUserResp["data"] =
      cardResp?.code === 0 && cardResp.data?.card?.name
        ? { ...cardResp.data.card, follower: cardResp.data.follower }
        : undefined;
    if (!user) {
      const spaceResp = await fetchJson<BiliUserResp>(
        `https://api.bilibili.com/x/space/acc/info?mid=${mid}`,
        { timeoutMs },
      );
      if (spaceResp?.code === 0 && spaceResp.data?.name) user = spaceResp.data;
    }
    if (!user?.name) return fetchGeneric(match, timeoutMs);
    return {
      url: match.url,
      platform: "bilibili",
      kind: "user",
      title: user.name,
      description: user.sign || undefined,
      siteName: "哔哩哔哩",
      favicon: "https://www.bilibili.com/favicon.ico",
      image: user.face,
      authorAvatar: user.face,
      stats:
        user.follower != null
          ? [{ key: "followers", value: fmt(user.follower) }]
          : undefined,
    };
  }

  if (match.kind === "article" && match.params.id) {
    const resp = await fetchJson<BiliArticleResp>(
      `https://api.bilibili.com/x/article/viewinfo?id=${encodeURIComponent(match.params.id)}`,
      { timeoutMs },
    );
    const d = resp?.data;
    if (resp?.code !== 0 || !d?.title) return fetchGeneric(match, timeoutMs);
    return {
      url: match.url,
      platform: "bilibili",
      kind: "article",
      title: d.title,
      description: d.summary || undefined,
      siteName: "哔哩哔哩专栏",
      favicon: "https://www.bilibili.com/favicon.ico",
      image: d.banner_url || d.image_urls?.[0],
      author: d.author_name,
      stats: [
        { key: "views", value: fmt(d.stats?.view) },
        { key: "likes", value: fmt(d.stats?.like) },
      ],
    };
  }

  // 动态等：公开接口不稳定，OG 降级
  const og = await fetchGeneric({ ...match, platform: "bilibili" }, timeoutMs);
  return {
    ...og,
    platform: "bilibili",
    kind: match.kind,
    siteName: og.siteName || "哔哩哔哩",
  };
}

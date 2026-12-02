import { beforeEach, describe, expect, it, vi } from "vitest";
import { cacheGet, cacheSet } from "./cache";
import { fetchJson, fetchText } from "./http";
import { resolveWebCard } from "./resolve";

vi.mock("./cache", () => ({ cacheGet: vi.fn(), cacheSet: vi.fn() }));
vi.mock("./http", () => ({ fetchJson: vi.fn(), fetchText: vi.fn() }));

beforeEach(() => vi.resetAllMocks());

describe("Bilibili and Zhihu web cards", () => {
  it("refreshes a cached transparent Bilibili cover and uses the page cover over HTTPS", async () => {
    const url = "https://www.bilibili.com/video/BV1xx411c7mD";
    const placeholder = "https://i0.hdslb.com/bfs/archive/transparent.png";
    vi.mocked(cacheGet).mockReturnValueOnce({
      url,
      platform: "bilibili",
      kind: "video",
      title: "视频",
      image: placeholder,
    });
    vi.mocked(fetchJson).mockResolvedValueOnce({
      code: 0,
      data: { title: "接口标题", pic: placeholder },
    });
    vi.mocked(fetchText).mockResolvedValueOnce(
      '<meta property="og:title" content="页面标题"><meta property="og:image" content="http://i0.hdslb.com/bfs/archive/cover.jpg">',
    );

    expect(await resolveWebCard(url)).toMatchObject({
      title: "接口标题",
      image: "https://i0.hdslb.com/bfs/archive/cover.jpg",
    });
  });

  it("fills in a missing cover without overwriting the public video title", async () => {
    const url = "https://www.bilibili.com/video/BV1q5411L7GR";
    const image = "https://i2.hdslb.com/bfs/archive/cover.jpg";
    vi.mocked(fetchJson).mockResolvedValueOnce({
      code: 0,
      data: {
        title: "接口标题",
        pic: "//i0.hdslb.com/bfs/archive/transparent.png",
      },
    });
    vi.mocked(fetchText).mockResolvedValueOnce(
      "<title>安全验证_哔哩哔哩</title>",
    );

    expect(
      await resolveWebCard(url, {
        fallbackMetadata: { [url]: { title: "备用标题", image } },
      }),
    ).toMatchObject({ title: "接口标题", image });
  });

  it("uses the public Bilibili profile card before loading the space page", async () => {
    vi.mocked(fetchJson).mockResolvedValueOnce({
      code: 0,
      data: { card: { name: "公开用户名", sign: "公开签名" }, follower: 120 },
    });

    const data = await resolveWebCard("https://space.bilibili.com/208259");

    expect(fetchJson).toHaveBeenCalledWith(
      "https://api.bilibili.com/x/web-interface/card?mid=208259",
      { timeoutMs: 8000 },
    );
    expect(fetchText).not.toHaveBeenCalled();
    expect(data).toMatchObject({
      platform: "bilibili",
      kind: "user",
      title: "公开用户名",
      description: "公开签名",
      stats: [{ key: "followers", value: "120" }],
    });
  });

  it("discards a cached Bilibili CAPTCHA title and uses the configured fallback", async () => {
    const url = "https://www.bilibili.com/opus/447831987941662339";
    vi.mocked(cacheGet).mockReturnValueOnce({
      url,
      platform: "bilibili",
      kind: "dynamic",
      title: "验证码_哔哩哔哩",
    });
    vi.mocked(fetchText).mockResolvedValueOnce(
      '<title>验证码_哔哩哔哩</title><meta property="og:image" content="/challenge.png">',
    );

    const data = await resolveWebCard(url, {
      fallbackMetadata: {
        [url]: { title: "动态预览", description: "备用摘要" },
      },
    });

    expect(data).toMatchObject({
      url,
      platform: "bilibili",
      kind: "dynamic",
      title: "动态预览",
      description: "备用摘要",
      degraded: true,
    });
    expect(data.image).toBeUndefined();
    expect(cacheSet).toHaveBeenCalledWith(
      url,
      expect.objectContaining({ title: "www.bilibili.com", degraded: true }),
      false,
    );
  });

  it("rejects a Zhihu challenge document even when it contains a page title", async () => {
    const url = "https://www.zhihu.com/question/439768601/answer/1683913941";
    vi.mocked(fetchText).mockResolvedValueOnce(
      '<title>知乎</title><meta name="zh-zse-ck" content="example"><meta name="description" content="登录后继续">',
    );

    const data = await resolveWebCard(url);

    expect(data).toMatchObject({
      url,
      platform: "zhihu",
      kind: "answer",
      title: "www.zhihu.com",
      siteName: "知乎回答",
      degraded: true,
    });
    expect(data.description).toBeUndefined();
  });

  it("retains a public Zhihu article title even when there is no description", async () => {
    const url = "https://zhuanlan.zhihu.com/p/21496568";
    vi.mocked(fetchText).mockResolvedValueOnce(
      '<meta property="og:title" content="如何识别验证码">',
    );

    const data = await resolveWebCard(url, {
      fallbackMetadata: { [url]: { title: "备用标题" } },
    });

    expect(data).toMatchObject({
      title: "如何识别验证码",
      degraded: false,
    });
  });
});

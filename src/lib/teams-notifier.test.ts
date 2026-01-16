import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TrendSummary } from "../types/notification";
import { buildAdaptiveCard, sendToTeams } from "./teams-notifier";

const mockSummary: TrendSummary = {
  title: "今週の技術トレンド",
  body: "TypeScript と React が引き続き人気です。",
  articles: [
    { title: "TypeScript 5.x の新機能", url: "https://zenn.dev/example/ts" },
    { title: "React 19 入門", url: "https://zenn.dev/example/react" },
  ],
};

describe("buildAdaptiveCard", () => {
  it("サマリーから Adaptive Card を生成できる", () => {
    const { card, truncated } = buildAdaptiveCard(mockSummary);

    expect(truncated).toBe(false);
    expect(card.type).toBe("message");
    expect(card.attachments).toHaveLength(1);

    const content = card.attachments[0].content;
    expect(content.type).toBe("AdaptiveCard");
    expect(content.body[0].text).toBe("今週の技術トレンド");
    expect(content.body[1].text).toBe(
      "TypeScript と React が引き続き人気です。",
    );
    expect(content.actions).toHaveLength(2);
    expect(content.actions?.[0].title).toBe("TypeScript 5.x の新機能");
  });

  it("メッセージサイズ超過時は切り詰める", () => {
    const largeSummary: TrendSummary = {
      title: "テスト",
      body: "a".repeat(1000),
      articles: [
        { title: "記事1", url: "https://example.com/1" },
        { title: "記事2", url: "https://example.com/2" },
        { title: "記事3", url: "https://example.com/3" },
      ],
    };

    const { card, truncated } = buildAdaptiveCard(largeSummary, 500);

    expect(truncated).toBe(true);
    const cardJson = JSON.stringify(card);
    expect(cardJson.length).toBeLessThanOrEqual(500);
  });
});

describe("sendToTeams", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("Webhook URL 未設定時はエラーを返す", async () => {
    delete process.env.TEAMS_WEBHOOK_URL;

    const result = await sendToTeams(mockSummary);

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error).toContain("Webhook URL が設定されていません");
  });

  it("正常送信時は成功を返す", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
    });
    vi.stubGlobal("fetch", mockFetch);

    const result = await sendToTeams(mockSummary, "https://webhook.example.com");

    expect(result.success).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      "https://webhook.example.com",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }),
    );
  });

  it("4xx エラー（429以外）はリトライせずエラーを返す", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      statusText: "Bad Request",
    });
    vi.stubGlobal("fetch", mockFetch);

    const result = await sendToTeams(mockSummary, "https://webhook.example.com");

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error).toContain("400");
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("5xx エラーはリトライする", async () => {
    vi.useFakeTimers();

    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
      });
    vi.stubGlobal("fetch", mockFetch);

    const resultPromise = sendToTeams(mockSummary, "https://webhook.example.com");

    // 最初のリトライ待機（1秒）
    await vi.advanceTimersByTimeAsync(1000);

    const result = await resultPromise;

    expect(result.success).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(2);

    vi.useRealTimers();
  });

  it("全リトライ失敗時はエラーを返す", async () => {
    vi.useFakeTimers();

    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });
    vi.stubGlobal("fetch", mockFetch);

    const resultPromise = sendToTeams(mockSummary, "https://webhook.example.com");

    // リトライ待機を進める
    await vi.advanceTimersByTimeAsync(1000); // 1回目のリトライ
    await vi.advanceTimersByTimeAsync(2000); // 2回目のリトライ

    const result = await resultPromise;

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error).toContain("3回リトライ後");
    expect(mockFetch).toHaveBeenCalledTimes(3);

    vi.useRealTimers();
  });
});

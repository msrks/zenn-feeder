import { GET } from "./route";
import { NextRequest } from "next/server";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// feed-fetcher をモック
vi.mock("@/lib/feed-fetcher", () => ({
  fetchZennFeed: vi.fn(),
}));

// summarizer をモック
vi.mock("@/lib/summarizer", () => ({
  createDigest: vi.fn(),
}));

// teams-notifier をモック
vi.mock("@/lib/teams-notifier", () => ({
  sendToTeams: vi.fn(),
}));

import { fetchZennFeed } from "@/lib/feed-fetcher";
import { createDigest } from "@/lib/summarizer";
import { sendToTeams } from "@/lib/teams-notifier";

const mockFetchZennFeed = vi.mocked(fetchZennFeed);
const mockCreateDigest = vi.mocked(createDigest);
const mockSendToTeams = vi.mocked(sendToTeams);

function createRequest(authHeader?: string): NextRequest {
  const headers = new Headers();
  if (authHeader) {
    headers.set("authorization", authHeader);
  }
  return new NextRequest("http://localhost/api/cron", {
    method: "GET",
    headers,
  });
}

describe("GET /api/cron", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv, CRON_SECRET: "test-secret" };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.clearAllMocks();
  });

  describe("認証", () => {
    it("Authorization ヘッダーなしで 401 を返す", async () => {
      const request = createRequest();
      const response = await GET(request);

      expect(response.status).toBe(401);
      const body = await response.json();
      expect(body.error).toBe("Unauthorized");
    });

    it("無効な CRON_SECRET で 401 を返す", async () => {
      const request = createRequest("Bearer invalid-secret");
      const response = await GET(request);

      expect(response.status).toBe(401);
      const body = await response.json();
      expect(body.error).toBe("Unauthorized");
    });

    it("有効な CRON_SECRET で認証成功", async () => {
      mockFetchZennFeed.mockResolvedValue({
        success: true,
        articles: [],
      });
      mockCreateDigest.mockResolvedValue({
        success: true,
        digest: {
          trendSummary: "テストサマリー",
          articleSummaries: [],
          processedCount: 0,
          skippedCount: 0,
        },
      });
      mockSendToTeams.mockResolvedValue({ success: true });

      const request = createRequest("Bearer test-secret");
      const response = await GET(request);

      expect(response.status).toBe(200);
    });

    it("CRON_SECRET が未設定の場合 401 を返す", async () => {
      process.env.CRON_SECRET = undefined;

      const request = createRequest("Bearer any-secret");
      const response = await GET(request);

      expect(response.status).toBe(401);
    });
  });

  describe("パイプライン実行", () => {
    const testArticle = {
      title: "Test Article",
      url: "https://zenn.dev/test",
      publishedAt: new Date("2024-01-01"),
      author: "test",
      summary: "test summary",
    };

    it("フィード取得成功時に 200 を返す", async () => {
      mockFetchZennFeed.mockResolvedValue({
        success: true,
        articles: [testArticle],
      });
      mockCreateDigest.mockResolvedValue({
        success: true,
        digest: {
          trendSummary: "テストトレンド",
          articleSummaries: [{ article: testArticle, summary: "要約テスト" }],
          processedCount: 1,
          skippedCount: 0,
        },
      });
      mockSendToTeams.mockResolvedValue({ success: true });

      const request = createRequest("Bearer test-secret");
      const response = await GET(request);

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.success).toBe(true);
      expect(body.articlesCount).toBe(1);
      expect(body.summaryGenerated).toBe(true);
      expect(body.notificationSent).toBe(true);
      expect(body.startedAt).toBeDefined();
      expect(body.completedAt).toBeDefined();
    });

    it("フィード取得失敗時に 500 を返す", async () => {
      mockFetchZennFeed.mockResolvedValue({
        success: false,
        error: "Network error",
      });

      const request = createRequest("Bearer test-secret");
      const response = await GET(request);

      expect(response.status).toBe(500);
      const body = await response.json();
      expect(body.success).toBe(false);
      expect(body.error).toBe("Network error");
      expect(body.stage).toBe("fetch");
    });

    it("要約生成失敗時に 500 を返す", async () => {
      mockFetchZennFeed.mockResolvedValue({
        success: true,
        articles: [testArticle],
      });
      mockCreateDigest.mockResolvedValue({
        success: false,
        error: "OpenAI API error",
      });

      const request = createRequest("Bearer test-secret");
      const response = await GET(request);

      expect(response.status).toBe(500);
      const body = await response.json();
      expect(body.success).toBe(false);
      expect(body.error).toBe("OpenAI API error");
      expect(body.stage).toBe("summarize");
    });

    it("Teams 通知失敗時に 500 を返す", async () => {
      mockFetchZennFeed.mockResolvedValue({
        success: true,
        articles: [testArticle],
      });
      mockCreateDigest.mockResolvedValue({
        success: true,
        digest: {
          trendSummary: "テストトレンド",
          articleSummaries: [{ article: testArticle, summary: "要約テスト" }],
          processedCount: 1,
          skippedCount: 0,
        },
      });
      mockSendToTeams.mockResolvedValue({
        success: false,
        error: "Webhook URL が設定されていません",
      });

      const request = createRequest("Bearer test-secret");
      const response = await GET(request);

      expect(response.status).toBe(500);
      const body = await response.json();
      expect(body.success).toBe(false);
      expect(body.error).toBe("Webhook URL が設定されていません");
      expect(body.stage).toBe("notify");
    });

    it("記事が0件でも成功として処理する", async () => {
      mockFetchZennFeed.mockResolvedValue({
        success: true,
        articles: [],
      });
      mockCreateDigest.mockResolvedValue({
        success: true,
        digest: {
          trendSummary: "記事がありません。",
          articleSummaries: [],
          processedCount: 0,
          skippedCount: 0,
        },
      });
      mockSendToTeams.mockResolvedValue({ success: true });

      const request = createRequest("Bearer test-secret");
      const response = await GET(request);

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.success).toBe(true);
      expect(body.articlesCount).toBe(0);
    });

    it("一部記事がスキップされた場合は警告を含む", async () => {
      mockFetchZennFeed.mockResolvedValue({
        success: true,
        articles: [testArticle],
      });
      mockCreateDigest.mockResolvedValue({
        success: true,
        digest: {
          trendSummary: "テストトレンド",
          articleSummaries: [],
          processedCount: 0,
          skippedCount: 1,
        },
      });
      mockSendToTeams.mockResolvedValue({ success: true });

      const request = createRequest("Bearer test-secret");
      const response = await GET(request);

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.success).toBe(true);
      expect(body.warnings).toContain(
        "1 articles were skipped during summarization"
      );
    });

    it("メッセージがトランケートされた場合は警告を含む", async () => {
      mockFetchZennFeed.mockResolvedValue({
        success: true,
        articles: [testArticle],
      });
      mockCreateDigest.mockResolvedValue({
        success: true,
        digest: {
          trendSummary: "テストトレンド",
          articleSummaries: [{ article: testArticle, summary: "要約テスト" }],
          processedCount: 1,
          skippedCount: 0,
        },
      });
      mockSendToTeams.mockResolvedValue({ success: true, truncated: true });

      const request = createRequest("Bearer test-secret");
      const response = await GET(request);

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.success).toBe(true);
      expect(body.warnings).toContain(
        "Teams message was truncated due to size limits"
      );
    });
  });
});

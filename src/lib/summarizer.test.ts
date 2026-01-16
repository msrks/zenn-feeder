import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Article } from "@/types/article";
import * as openaiClient from "./openai-client";
import {
  createDigest,
  generateTrendDigest,
  summarizeArticle,
  summarizeArticles,
} from "./summarizer";

// OpenAI クライアントをモック
vi.mock("./openai-client", () => ({
  chatCompletion: vi.fn(),
  getModelName: vi.fn(() => "gpt-4o-mini"),
  resetClient: vi.fn(),
}));

const mockChatCompletion = vi.mocked(openaiClient.chatCompletion);

const createMockArticle = (overrides: Partial<Article> = {}): Article => ({
  title: "TypeScript の新機能について",
  url: "https://zenn.dev/example/articles/typescript",
  publishedAt: new Date("2024-01-01"),
  author: "example_author",
  summary: "TypeScript 5.x の新機能を紹介します。",
  ...overrides,
});

describe("summarizeArticle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("正常に記事を要約できる", async () => {
    mockChatCompletion.mockResolvedValue({
      success: true,
      content: "TypeScriptの最新機能についての解説記事です。",
    });

    const article = createMockArticle();
    const result = await summarizeArticle(article);

    expect(result).not.toBeNull();
    expect(result?.summary).toBe(
      "TypeScriptの最新機能についての解説記事です。",
    );
    expect(result?.article).toBe(article);
  });

  it("概要がない記事も要約できる", async () => {
    mockChatCompletion.mockResolvedValue({
      success: true,
      content: "タイトルから推測される内容の要約です。",
    });

    const article = createMockArticle({ summary: null });
    const result = await summarizeArticle(article);

    expect(result).not.toBeNull();
    expect(result?.summary).toBe("タイトルから推測される内容の要約です。");
  });

  it("API エラー時は null を返す", async () => {
    mockChatCompletion.mockResolvedValue({
      success: false,
      error: "API error",
    });

    const article = createMockArticle();
    const result = await summarizeArticle(article);

    expect(result).toBeNull();
  });
});

describe("summarizeArticles", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("複数記事を一括要約できる", async () => {
    mockChatCompletion.mockResolvedValue({
      success: true,
      content: "要約テキスト",
    });

    const articles = [
      createMockArticle(),
      createMockArticle({ title: "React 19 入門" }),
    ];
    const result = await summarizeArticles(articles);

    expect(result.summaries).toHaveLength(2);
    expect(result.skipped).toBe(0);
  });

  it("一部の要約が失敗してもスキップして続行する", async () => {
    mockChatCompletion
      .mockResolvedValueOnce({ success: true, content: "要約1" })
      .mockResolvedValueOnce({ success: false, error: "API error" })
      .mockResolvedValueOnce({ success: true, content: "要約3" });

    const articles = [
      createMockArticle({ title: "記事1" }),
      createMockArticle({ title: "記事2" }),
      createMockArticle({ title: "記事3" }),
    ];
    const result = await summarizeArticles(articles);

    expect(result.summaries).toHaveLength(2);
    expect(result.skipped).toBe(1);
  });
});

describe("generateTrendDigest", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("トレンドサマリーを生成できる", async () => {
    mockChatCompletion.mockResolvedValue({
      success: true,
      content: "主要トレンド: TypeScript, React",
    });

    const summaries = [
      { article: createMockArticle(), summary: "要約1" },
      { article: createMockArticle({ title: "React" }), summary: "要約2" },
      { article: createMockArticle({ title: "Next.js" }), summary: "要約3" },
    ];
    const result = await generateTrendDigest(summaries);

    expect(result).toBe("主要トレンド: TypeScript, React");
  });

  it("記事数が少ない場合は注記が追加される", async () => {
    mockChatCompletion.mockResolvedValue({
      success: true,
      content: "トレンド分析",
    });

    const summaries = [{ article: createMockArticle(), summary: "要約1" }];
    const result = await generateTrendDigest(summaries);

    expect(result).toContain("トレンド分析");
    expect(result).toContain("記事数が少ないため限定的な分析");
  });

  it("空のサマリーリストでは適切なメッセージを返す", async () => {
    const result = await generateTrendDigest([]);

    expect(result).toBe("記事がありません。");
  });

  it("API エラー時は null を返す", async () => {
    mockChatCompletion.mockResolvedValue({
      success: false,
      error: "API error",
    });

    const summaries = [{ article: createMockArticle(), summary: "要約1" }];
    const result = await generateTrendDigest(summaries);

    expect(result).toBeNull();
  });
});

describe("createDigest", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("完全なダイジェストを生成できる", async () => {
    mockChatCompletion.mockResolvedValue({
      success: true,
      content: "生成されたテキスト",
    });

    const articles = [
      createMockArticle({ publishedAt: new Date("2024-01-01") }),
      createMockArticle({
        title: "記事2",
        publishedAt: new Date("2024-01-02"),
      }),
      createMockArticle({
        title: "記事3",
        publishedAt: new Date("2024-01-03"),
      }),
    ];
    const result = await createDigest(articles);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.digest.articleSummaries).toHaveLength(3);
    expect(result.digest.processedCount).toBe(3);
    expect(result.digest.skippedCount).toBe(0);
    expect(result.digest.trendSummary).toBe("生成されたテキスト");
  });

  it("空の記事リストでは適切な結果を返す", async () => {
    const result = await createDigest([]);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.digest.trendSummary).toBe("記事がありません。");
    expect(result.digest.articleSummaries).toHaveLength(0);
    expect(result.digest.processedCount).toBe(0);
  });

  it("記事数の上限が適用される", async () => {
    mockChatCompletion.mockResolvedValue({
      success: true,
      content: "要約",
    });

    const articles = Array.from({ length: 30 }, (_, i) =>
      createMockArticle({
        title: `記事${i}`,
        publishedAt: new Date(`2024-01-${String(i + 1).padStart(2, "0")}`),
      }),
    );
    const result = await createDigest(articles, 5);

    expect(result.success).toBe(true);
    if (!result.success) return;

    // 上限5件 + トレンドサマリー1回 = 6回の API 呼び出し
    expect(mockChatCompletion).toHaveBeenCalledTimes(6);
    expect(result.digest.processedCount).toBe(5);
  });

  it("全ての要約が失敗した場合はエラーを返す", async () => {
    mockChatCompletion.mockResolvedValue({
      success: false,
      error: "API error",
    });

    const articles = [createMockArticle()];
    const result = await createDigest(articles);

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error).toBe("Failed to summarize any articles");
  });

  it("トレンドサマリー生成が失敗しても部分的な結果を返す", async () => {
    mockChatCompletion
      .mockResolvedValueOnce({ success: true, content: "記事要約" })
      .mockResolvedValueOnce({ success: false, error: "API error" });

    const articles = [createMockArticle()];
    const result = await createDigest(articles);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.digest.articleSummaries).toHaveLength(1);
    expect(result.digest.trendSummary).toBe(
      "トレンドサマリーの生成に失敗しました。",
    );
  });
});

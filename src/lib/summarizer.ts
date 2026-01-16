import type { Article } from "@/types/article";
import type {
  ArticleSummary,
  SummarizeResult,
  TrendDigest,
} from "@/types/summary";
import { chatCompletion } from "./openai-client";

const DEFAULT_MAX_ARTICLES = 20;
const MIN_ARTICLES_FOR_TREND = 3;

const ARTICLE_SUMMARY_SYSTEM_PROMPT = `あなたは技術記事を簡潔に要約するアシスタントです。
与えられた記事のタイトルと概要から、その記事の内容を1-2文の日本語で要約してください。
技術的なポイントを押さえつつ、読者が興味を持てるような要約を心がけてください。`;

const TREND_DIGEST_SYSTEM_PROMPT = `あなたは技術トレンドを分析するアシスタントです。
与えられた複数の技術記事の情報から、以下の観点で日本語のダイジェストを作成してください：

1. 主要な技術トピック（2-3個）
2. 注目すべきトレンドや傾向
3. 開発者へのおすすめポイント

簡潔で読みやすい形式でまとめてください。`;

/**
 * 単一記事を要約する
 */
export async function summarizeArticle(
  article: Article,
): Promise<ArticleSummary | null> {
  const userPrompt = buildArticlePrompt(article);
  const result = await chatCompletion(
    ARTICLE_SUMMARY_SYSTEM_PROMPT,
    userPrompt,
  );

  if (!result.success) {
    return null;
  }

  return {
    article,
    summary: result.content,
  };
}

/**
 * 複数記事を一括要約する
 */
export async function summarizeArticles(
  articles: Article[],
): Promise<{ summaries: ArticleSummary[]; skipped: number }> {
  const summaries: ArticleSummary[] = [];
  let skipped = 0;

  for (const article of articles) {
    const result = await summarizeArticle(article);
    if (result) {
      summaries.push(result);
    } else {
      skipped++;
    }
  }

  return { summaries, skipped };
}

/**
 * トレンドサマリーを生成する
 */
export async function generateTrendDigest(
  summaries: ArticleSummary[],
): Promise<string | null> {
  if (summaries.length === 0) {
    return "記事がありません。";
  }

  const userPrompt = buildTrendPrompt(summaries);
  const result = await chatCompletion(TREND_DIGEST_SYSTEM_PROMPT, userPrompt);

  if (!result.success) {
    return null;
  }

  let content = result.content;

  if (summaries.length < MIN_ARTICLES_FOR_TREND) {
    content += "\n\n※ 記事数が少ないため限定的な分析となっています。";
  }

  return content;
}

/**
 * ダイジェストを生成する（メインエントリーポイント）
 */
export async function createDigest(
  articles: Article[],
  maxArticles: number = DEFAULT_MAX_ARTICLES,
): Promise<SummarizeResult> {
  // 空の記事リストをチェック
  if (articles.length === 0) {
    return {
      success: true,
      digest: {
        trendSummary: "記事がありません。",
        articleSummaries: [],
        processedCount: 0,
        skippedCount: 0,
      },
    };
  }

  // 新しい順にソートして上限数に制限
  const sortedArticles = [...articles]
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
    .slice(0, maxArticles);

  // 個別記事を要約
  const { summaries, skipped } = await summarizeArticles(sortedArticles);

  // 全ての要約が失敗した場合
  if (summaries.length === 0) {
    return {
      success: false,
      error: "Failed to summarize any articles",
    };
  }

  // トレンドサマリーを生成
  const trendSummary = await generateTrendDigest(summaries);

  const digest: TrendDigest = {
    trendSummary: trendSummary ?? "トレンドサマリーの生成に失敗しました。",
    articleSummaries: summaries,
    processedCount: summaries.length,
    skippedCount: skipped,
  };

  return { success: true, digest };
}

/**
 * 記事要約用のプロンプトを構築する
 */
function buildArticlePrompt(article: Article): string {
  const parts = [`タイトル: ${article.title}`];

  if (article.summary) {
    parts.push(`概要: ${article.summary}`);
  }

  if (article.author) {
    parts.push(`著者: ${article.author}`);
  }

  return parts.join("\n");
}

/**
 * トレンド分析用のプロンプトを構築する
 */
function buildTrendPrompt(summaries: ArticleSummary[]): string {
  const articleInfos = summaries.map((s, i) => {
    return `${i + 1}. ${s.article.title}\n   要約: ${s.summary}`;
  });

  return `以下の${summaries.length}件の技術記事を分析してください：\n\n${articleInfos.join("\n\n")}`;
}

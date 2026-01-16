import { fetchZennFeed } from "@/lib/feed-fetcher";
import { createDigest } from "@/lib/summarizer";
import { sendToTeams } from "@/lib/teams-notifier";
import type { CronResult } from "@/types/cron";
import type { TrendSummary } from "@/types/notification";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Vercel Cron からのリクエストを認証する
 */
function isAuthorized(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    return false;
  }

  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    console.error("CRON_SECRET is not configured");
    return false;
  }

  return authHeader === `Bearer ${cronSecret}`;
}

/**
 * Cron エンドポイント
 * GET /api/cron
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const startedAt = new Date().toISOString();

  // 認証チェック
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  console.log(`[Cron] Pipeline started at ${startedAt}`);

  // Step 1: フィード取得
  const feedResult = await fetchZennFeed();
  if (!feedResult.success) {
    const result: CronResult = {
      success: false,
      startedAt,
      completedAt: new Date().toISOString(),
      error: feedResult.error,
      stage: "fetch",
    };
    console.error(`[Cron] Feed fetch failed: ${feedResult.error}`);
    return NextResponse.json(result, { status: 500 });
  }

  const articles = feedResult.articles;
  console.log(`[Cron] Fetched ${articles.length} articles`);

  const warnings: string[] = [];

  // Step 2: 要約生成
  const digestResult = await createDigest(articles);
  if (!digestResult.success) {
    const result: CronResult = {
      success: false,
      startedAt,
      completedAt: new Date().toISOString(),
      error: digestResult.error,
      stage: "summarize",
    };
    console.error(`[Cron] Summarization failed: ${digestResult.error}`);
    return NextResponse.json(result, { status: 500 });
  }

  const { digest } = digestResult;
  console.log(
    `[Cron] Generated digest: ${digest.processedCount} articles processed, ${digest.skippedCount} skipped`,
  );

  // 一部の記事がスキップされた場合は警告を追加
  if (digest.skippedCount > 0) {
    warnings.push(
      `${digest.skippedCount} articles were skipped during summarization`,
    );
  }

  // Step 3: Teams 通知
  const trendSummary: TrendSummary = {
    title: "📰 Zenn トレンドダイジェスト",
    body: digest.trendSummary,
    articles: digest.articleSummaries.map((as) => ({
      title: as.article.title,
      url: as.article.url,
    })),
  };

  const notifyResult = await sendToTeams(trendSummary);
  if (!notifyResult.success) {
    const result: CronResult = {
      success: false,
      startedAt,
      completedAt: new Date().toISOString(),
      error: notifyResult.error,
      stage: "notify",
    };
    console.error(`[Cron] Teams notification failed: ${notifyResult.error}`);
    return NextResponse.json(result, { status: 500 });
  }

  if (notifyResult.truncated) {
    warnings.push("Teams message was truncated due to size limits");
  }

  const completedAt = new Date().toISOString();
  const result: CronResult = {
    success: true,
    startedAt,
    completedAt,
    articlesCount: articles.length,
    summaryGenerated: true,
    notificationSent: true,
    warnings: warnings.length > 0 ? warnings : undefined,
  };

  console.log(
    `[Cron] Pipeline completed at ${completedAt}`,
    JSON.stringify(result, null, 2),
  );

  return NextResponse.json(result);
}

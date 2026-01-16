import { fetchZennFeed } from "../src/lib/feed-fetcher";
import { createDigest } from "../src/lib/summarizer";
import { sendToTeams } from "../src/lib/teams-notifier";
import type { TrendSummary } from "../src/types/notification";

async function main() {
  console.log("=== Zenn Feeder フルパイプラインテスト ===\n");

  // Step 1: Zennフィード取得
  console.log("1. Zennフィードを取得中...");
  const feedResult = await fetchZennFeed();

  if (!feedResult.success) {
    console.error("❌ フィード取得失敗:", feedResult.error);
    process.exit(1);
  }

  console.log(`   ✅ ${feedResult.articles.length}件の記事を取得\n`);

  // Step 2: OpenAIで要約生成（上位5件のみ）
  console.log("2. OpenAIで要約を生成中...");
  const digestResult = await createDigest(feedResult.articles, 5);

  if (!digestResult.success) {
    console.error("❌ 要約生成失敗:", digestResult.error);
    process.exit(1);
  }

  const digest = digestResult.digest;
  console.log(`   ✅ ${digest.processedCount}件を要約（${digest.skippedCount}件スキップ）\n`);
  console.log("--- トレンドサマリー ---");
  console.log(digest.trendSummary);
  console.log("------------------------\n");

  // Step 3: Teams送信用のデータを作成
  const today = new Date().toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const trendSummary: TrendSummary = {
    title: `📰 Zenn Tech Digest - ${today}`,
    body: digest.trendSummary,
    articles: digest.articleSummaries.slice(0, 5).map((s) => ({
      title: s.article.title,
      url: s.article.url,
    })),
  };

  // Step 4: Teamsに送信
  console.log("3. Teamsに送信中...");
  const notifyResult = await sendToTeams(trendSummary);

  if (notifyResult.success) {
    console.log("   ✅ Teams送信成功！");
    if (notifyResult.truncated) {
      console.log("   ⚠️ メッセージが切り詰められました");
    }
  } else {
    console.error("❌ Teams送信失敗:", notifyResult.error);
    process.exit(1);
  }

  console.log("\n=== パイプライン完了 ===");
}

main();

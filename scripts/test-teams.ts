import { sendToTeams } from "../src/lib/teams-notifier";
import type { TrendSummary } from "../src/types/notification";

const testSummary: TrendSummary = {
  title: "🧪 Teams配信テスト",
  body: "これはTeams Webhook配信のテストメッセージです。正常に届いていれば、配信機能は正しく動作しています。",
  articles: [
    {
      title: "サンプル記事1: TypeScriptベストプラクティス",
      url: "https://zenn.dev/example/article1",
    },
    {
      title: "サンプル記事2: Next.js 16の新機能",
      url: "https://zenn.dev/example/article2",
    },
  ],
};

async function main() {
  console.log("Teams配信テストを開始...");
  const result = await sendToTeams(testSummary);
  
  if (result.success) {
    console.log("✅ 配信成功！");
    if (result.truncated) {
      console.log("⚠️ メッセージが切り詰められました");
    }
  } else {
    console.error("❌ 配信失敗:", result.error);
    process.exit(1);
  }
}

main();

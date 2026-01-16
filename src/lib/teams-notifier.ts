import type { NotifyResult, TrendSummary } from "../types/notification";

const MAX_MESSAGE_SIZE = 28 * 1024; // 28KB
const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 1000; // 1 second

interface AdaptiveCard {
  type: "message";
  attachments: Array<{
    contentType: "application/vnd.microsoft.card.adaptive";
    content: {
      $schema: string;
      type: "AdaptiveCard";
      version: string;
      body: Array<{
        type: string;
        text?: string;
        size?: string;
        weight?: string;
        wrap?: boolean;
      }>;
      actions?: Array<{
        type: string;
        title: string;
        url: string;
      }>;
    };
  }>;
}

/**
 * TrendSummary を Adaptive Card 形式に変換する
 */
export function buildAdaptiveCard(
  summary: TrendSummary,
  maxSize: number = MAX_MESSAGE_SIZE,
): { card: AdaptiveCard; truncated: boolean } {
  let truncated = false;
  let body = summary.body;
  let articles = [...summary.articles];

  const buildCard = (): AdaptiveCard => ({
    type: "message",
    attachments: [
      {
        contentType: "application/vnd.microsoft.card.adaptive",
        content: {
          $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
          type: "AdaptiveCard",
          version: "1.4",
          body: [
            {
              type: "TextBlock",
              text: summary.title,
              size: "Large",
              weight: "Bolder",
              wrap: true,
            },
            {
              type: "TextBlock",
              text: body,
              wrap: true,
            },
          ],
          actions: articles.map((article) => ({
            type: "Action.OpenUrl",
            title: article.title,
            url: article.url,
          })),
        },
      },
    ],
  });

  let card = buildCard();
  let cardJson = JSON.stringify(card);

  // サイズ制限を超える場合は切り詰め
  while (
    cardJson.length > maxSize &&
    (body.length > 100 || articles.length > 0)
  ) {
    truncated = true;

    if (articles.length > 1) {
      // まず記事数を減らす
      articles = articles.slice(0, articles.length - 1);
    } else if (body.length > 100) {
      // 本文を短くする
      body = body.slice(0, body.length - 100) + "...";
    } else {
      break;
    }

    card = buildCard();
    cardJson = JSON.stringify(card);
  }

  return { card, truncated };
}

/**
 * 指定ミリ秒待機する
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Teams Webhook にメッセージを送信する
 */
export async function sendToTeams(
  summary: TrendSummary,
  webhookUrl?: string,
): Promise<NotifyResult> {
  const url = webhookUrl ?? process.env.TEAMS_WEBHOOK_URL;

  if (!url) {
    return { success: false, error: "Webhook URL が設定されていません" };
  }

  const { card, truncated } = buildAdaptiveCard(summary);
  const payload = JSON.stringify(card);

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: payload,
      });

      if (response.ok) {
        return truncated
          ? { success: true, truncated: true }
          : { success: true };
      }

      // 4xx エラー（429 以外）はリトライしない
      if (
        response.status >= 400 &&
        response.status < 500 &&
        response.status !== 429
      ) {
        return {
          success: false,
          error: `Webhook request failed: ${response.status} ${response.statusText}`,
        };
      }

      // 429 または 5xx はリトライ
      lastError = new Error(`HTTP ${response.status}: ${response.statusText}`);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
    }

    // リトライ前に待機（指数バックオフ）
    if (attempt < MAX_RETRIES - 1) {
      await sleep(INITIAL_RETRY_DELAY * 2 ** attempt);
    }
  }

  return {
    success: false,
    error: `送信に失敗しました（${MAX_RETRIES}回リトライ後）: ${lastError?.message ?? "Unknown error"}`,
  };
}

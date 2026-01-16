import Parser from "rss-parser";
import type { Article, FetchFeedResult } from "@/types/article";

const ZENN_FEED_URL = "https://zenn.dev/feed";

const parser = new Parser();

/**
 * RSS アイテムから Article 型に変換する
 * 必須フィールドが欠けている場合は null を返す
 */
function parseItem(item: Parser.Item): Article | null {
  const title = item.title;
  const url = item.link;
  const pubDate = item.pubDate;

  if (!title || !url || !pubDate) {
    return null;
  }

  const publishedAt = new Date(pubDate);
  if (Number.isNaN(publishedAt.getTime())) {
    return null;
  }

  return {
    title,
    url,
    publishedAt,
    author: item.creator ?? null,
    summary: item.contentSnippet ?? null,
  };
}

/**
 * Zenn の RSS フィードから記事を取得する
 */
export async function fetchZennFeed(): Promise<FetchFeedResult> {
  try {
    const feed = await parser.parseURL(ZENN_FEED_URL);
    const articles: Article[] = [];

    for (const item of feed.items) {
      const article = parseItem(item);
      if (article) {
        articles.push(article);
      }
    }

    return { success: true, articles };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";
    return { success: false, error: `Failed to fetch feed: ${message}` };
  }
}

/**
 * 任意の RSS フィード URL から記事を取得する（テスト用）
 */
export async function fetchFeedFromUrl(url: string): Promise<FetchFeedResult> {
  try {
    const feed = await parser.parseURL(url);
    const articles: Article[] = [];

    for (const item of feed.items) {
      const article = parseItem(item);
      if (article) {
        articles.push(article);
      }
    }

    return { success: true, articles };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";
    return { success: false, error: `Failed to fetch feed: ${message}` };
  }
}

/**
 * XML 文字列から記事をパースする（テスト用）
 */
export async function parseFeedXml(xml: string): Promise<FetchFeedResult> {
  try {
    const feed = await parser.parseString(xml);
    const articles: Article[] = [];

    for (const item of feed.items) {
      const article = parseItem(item);
      if (article) {
        articles.push(article);
      }
    }

    return { success: true, articles };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";
    return { success: false, error: `Failed to parse feed: ${message}` };
  }
}

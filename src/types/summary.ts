import type { Article } from "./article";

/**
 * 個別記事の要約
 */
export interface ArticleSummary {
  /** 元の記事 */
  article: Article;
  /** 要約テキスト（1-2文） */
  summary: string;
}

/**
 * 技術トレンドダイジェスト
 */
export interface TrendDigest {
  /** 全体のトレンドサマリー */
  trendSummary: string;
  /** 個別記事の要約リスト */
  articleSummaries: ArticleSummary[];
  /** 処理された記事数 */
  processedCount: number;
  /** スキップされた記事数（エラー等） */
  skippedCount: number;
}

/**
 * 要約処理結果
 */
export type SummarizeResult =
  | { success: true; digest: TrendDigest }
  | { success: false; error: string };

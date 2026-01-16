/**
 * Teams 通知送信の結果
 */
export type NotifyResult =
  | { success: true; truncated?: boolean }
  | { success: false; error: string };

/**
 * Teams に送信するサマリーデータ
 */
export interface TrendSummary {
  /** サマリーのタイトル */
  title: string;
  /** サマリー本文 */
  body: string;
  /** 関連記事のリンク */
  articles: Array<{
    title: string;
    url: string;
  }>;
}

/**
 * Zenn の記事を表す型
 */
export interface Article {
  /** 記事タイトル */
  title: string;
  /** 記事 URL */
  url: string;
  /** 公開日時 */
  publishedAt: Date;
  /** 著者名 */
  author: string | null;
  /** 記事の概要 */
  summary: string | null;
}

/**
 * フィード取得結果
 */
export type FetchFeedResult =
  | { success: true; articles: Article[] }
  | { success: false; error: string };

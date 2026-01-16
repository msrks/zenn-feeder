/**
 * Cron 実行結果の型定義
 */

export interface CronSuccessResult {
  success: true;
  startedAt: string;
  completedAt: string;
  articlesCount: number;
  summaryGenerated: boolean;
  notificationSent: boolean;
  warnings?: string[];
}

export interface CronErrorResult {
  success: false;
  startedAt: string;
  completedAt: string;
  error: string;
  stage: "fetch" | "summarize" | "notify";
}

export type CronResult = CronSuccessResult | CronErrorResult;

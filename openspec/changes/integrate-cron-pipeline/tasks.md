# Tasks: integrate-cron-pipeline

## 1. Implementation

- [x] 1.1 `app/api/cron/route.ts` に summarizer と teams-notifier のインポートを追加
- [x] 1.2 Step 2: `createDigest()` を呼び出し、要約を生成
- [x] 1.3 Step 3: `TrendSummary` を構築し、`sendToTeams()` を呼び出し
- [x] 1.4 エラーハンドリング: 要約失敗時は部分成功として警告を返す
- [x] 1.5 エラーハンドリング: Teams 通知失敗時は HTTP 500 を返す
- [x] 1.6 TODO コメントとスキップロジックを削除

## 2. Testing

- [x] 2.1 Cron エンドポイントの単体テストを更新（モック使用）
- [ ] 2.2 ローカルで `scripts/test-full-pipeline.ts` を実行して動作確認（要環境変数設定）

## 3. Verification

- [x] 3.1 `pnpm build` が通ることを確認（TypeScript 型チェック含む）
- [x] 3.2 `pnpm test:run` が通ることを確認
- [x] 3.3 `pnpm lint` が通ることを確認

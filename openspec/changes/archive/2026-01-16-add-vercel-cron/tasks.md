# Implementation Tasks

## 1. 環境設定

- [x] 1.1 `CRON_SECRET` を `.env.example` に追加
- [x] 1.2 `vercel.json` の作成（Cron スケジュール設定）

## 2. Cron エンドポイント

- [x] 2.1 `app/api/cron/route.ts` - Route Handler の作成
- [x] 2.2 認証ミドルウェア（`CRON_SECRET` 検証）
- [x] 2.3 パイプライン実行ロジック（fetch → summarize → notify）
- [x] 2.4 レスポンス型の定義（成功・失敗）

## 3. テスト

- [x] 3.1 認証成功・失敗のテスト
- [x] 3.2 パイプライン実行のモックテスト

## 4. 検証

- [x] 4.1 ローカルでのエンドポイント動作確認
- [ ] 4.2 Vercel デプロイ後の Cron 動作確認

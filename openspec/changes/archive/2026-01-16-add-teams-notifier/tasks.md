## 1. 型定義

- [x] 1.1 `src/types/notification.ts` を作成し、通知結果の型を定義

## 2. Teams Notifier 実装

- [x] 2.1 `src/lib/teams-notifier.ts` を作成
- [x] 2.2 Adaptive Card 形式でメッセージを構築する関数を実装
- [x] 2.3 Webhook への POST 送信を実装
- [x] 2.4 エラーハンドリング（ネットワークエラー、400/429 エラー）を実装
- [x] 2.5 リトライロジック（指数バックオフ）を実装

## 3. テスト

- [x] 3.1 `src/lib/teams-notifier.test.ts` を作成
- [x] 3.2 メッセージ構築のユニットテストを追加
- [x] 3.3 Webhook 送信のモックテストを追加
- [x] 3.4 エラーハンドリングのテストを追加

## 4. 検証

- [x] 4.1 `pnpm test` で全テストがパスすることを確認
- [x] 4.2 `pnpm build` でビルドがパスすることを確認

# Implementation Tasks

## 1. プロジェクトセットアップ

- [x] 1.1 Next.js プロジェクトの初期化（`pnpm create next-app`）
- [x] 1.2 TypeScript 設定の厳格化（strict: true）
- [x] 1.3 Biome のセットアップ
- [x] 1.4 Vitest のセットアップ

## 2. 型定義

- [x] 2.1 `src/types/article.ts` - 記事データの型定義

## 3. フィード取得モジュール

- [x] 3.1 RSS パーサーライブラリの選定・インストール（rss-parser）
- [x] 3.2 `src/lib/feed-fetcher.ts` - フィード取得関数の実装
- [x] 3.3 エラーハンドリングの実装

## 4. テスト

- [x] 4.1 フィード取得関数のユニットテスト
- [x] 4.2 パースエラー時のテスト

## 5. 検証

- [x] 5.1 実際の Zenn フィードで動作確認

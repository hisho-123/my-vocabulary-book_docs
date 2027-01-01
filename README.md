# My Vocabulary Book 仕様管理

My Vocabulary Book（画面名「私の単語帳」）は、自分の単語帳を作り、単語と翻訳をカードで切り替えて学習する Web アプリです。このリポジトリでサービス全体の仕様、受け入れ基準、テスト設計を管理します。

| 文書 | 内容 |
| --- | --- |
| [要件定義](docs/requirements.md) | 対象機能、要件 ID、実装との差分と未決事項 |
| [画面仕様](docs/screens.md) | 画面遷移、カード、作成・削除の操作、エラー表示 |
| [HTML 画面モック](docs/mockup/index.html) | サンプルの単語帳で画面遷移と作成・学習・削除の操作を確認 |
| [構成・データ設計](docs/architecture.md) | リポジトリの責務、データモデル、配備の構成 |
| [バックエンド設計](docs/backend.md) | API、入力制約、認可、データの更新範囲 |
| [受け入れ基準](docs/acceptance-criteria.md) | 機能ごとの入力・操作・期待結果 |
| [フロントエンドのテスト設計](test-design/frontend.md) | 単体・画面結合・Playwright E2E のケース |
| [バックエンドのテスト設計](test-design/backend.md) | API・MySQL の結合と業務ロジックのテストケース |
| [テストの実行・集計方針](test-design/README.md) | 検証環境、カバレッジ、Flaky 判定 |

## 関連リポジトリ

| リポジトリ | 役割 | 初版で確認した実装 |
| --- | --- | --- |
| `my-vocabulary-book_docs` | 仕様・設計の参照元 | 本リポジトリ |
| [my-vocabulary-book_frontend](https://github.com/hisho-123/my-vocabulary-book_frontend) | Vue・TypeScript によるブラウザーアプリ | [c699844](https://github.com/hisho-123/my-vocabulary-book_frontend/tree/c699844db8141e23497b4beaff3510f82823a429) |
| [my-vocabulary-book_backend](https://github.com/hisho-123/my-vocabulary-book_backend) | Go・Gin による API と MySQL への永続化 | [a4b8d26](https://github.com/hisho-123/my-vocabulary-book_backend/tree/a4b8d260479337590c81463e24db46bd5cb24694) |

## 更新手順

1. 要件と関連する画面・API・データへの影響を確認する。
2. 仕様、受け入れ基準、テスト設計を実装前に更新する。
3. 実装と検証結果を要件 ID・受け入れ基準 ID・テスト ID で対応付ける。
4. 矛盾や追加判断が必要な箇所は、[実装差分と未決事項](docs/requirements.md#実装差分と未決事項)に記録する。

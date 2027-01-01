# 構成・データ設計

## 責務

| 領域 | 責務 |
| --- | --- |
| フロントエンド | Vue 3・TypeScript・Vue Router・Pinia・Vuetify。画面遷移、カード表示、作成時の下書き、ブラウザーの認証情報を管理する |
| バックエンド | Go・Gin。認証、所有者判定、入力検証、データの作成・取得・削除を担当する |
| データベース | MySQL。利用者と単語帳、単語帳と単語の参照関係を保持する |

フロントエンドは `VITE_API_BASE_URL` を基点に API を呼び出す。バックエンドのルーターは `/api` 以下を担当する。ローカルの CORS 設定は `http://localhost:5173` を許可する。

## データモデル

```mermaid
erDiagram
    USERS ||--o{ BOOKS : owns
    BOOKS ||--o{ WORDS : contains
    USERS {
        int user_id PK
        varchar user_name UK
        varchar password
        timestamp create_at
    }
    BOOKS {
        int book_id PK
        int user_id FK
        varchar book_name
        varchar first_review
        timestamp create_at
    }
    WORDS {
        int word_id PK
        int book_id FK
        varchar word
        varchar translated_word
        timestamp create_at
    }
```

正式な列定義は[実装のスキーマ](https://github.com/hisho-123/my-vocabulary-book_backend/blob/a4b8d260479337590c81463e24db46bd5cb24694/src/infra/db/migrations/schema.sql)を参照する。パスワード列にはハッシュを保存する。利用者または単語帳を削除した場合は、外部キーの ON DELETE CASCADE で、その配下のデータを削除する。単語帳の作成は、単語帳行と全単語行を同一トランザクションで保存する。

## 配備

実装リポジトリの `main` 向けワークフローでは、フロントエンドは Vite の成果物を S3 に同期し、バックエンドは Go のバイナリと配備資材を S3 に置いて CodeDeploy で配備する。確認したのはワークフローの定義。実環境での稼働と配備結果は初版の受け入れ確認の対象外とする。

## 確認資料

- [フロントエンドの旧画面・エラー仕様とセットアップ](https://github.com/hisho-123/my-vocabulary-book_frontend/blob/c699844db8141e23497b4beaff3510f82823a429/README.md)
- [バックエンドのユーザーストーリー図](https://github.com/hisho-123/my-vocabulary-book_backend/tree/a4b8d260479337590c81463e24db46bd5cb24694/diagram)
- [バックエンドの旧サービス構想とセットアップ](https://github.com/hisho-123/my-vocabulary-book_backend/blob/a4b8d260479337590c81463e24db46bd5cb24694/README.md)

初版は既存の説明と上記の版の実装を照合して作成した。両者の食い違いは[要件定義](requirements.md#実装差分と未決事項)で管理する。

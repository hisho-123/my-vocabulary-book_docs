# テスト設計と実行方針

状態は草案。仕様初版の [AC-01〜AC-10](../docs/acceptance-criteria.md) を対象とする。各ケースの期待結果は受け入れ基準に従い、[未決事項](../docs/requirements.md#実装差分と未決事項)に触れる範囲は確定まで合格扱いにしない。実装の参照版は[ルート README](../README.md#関連リポジトリ)に示す。無効化中の機能、実環境への配備、組み合わせが確定していないブラウザーへの対応は初版の検証対象外。

- [フロントエンド](frontend.md)では画面状態、通知と遷移、ブラウザーから API・MySQL までを通す導線を扱う。
- [バックエンド](backend.md)では認証、入力境界、所有者判定と永続化を扱う。
- P0 は主要導線の停止、第三者のデータへのアクセス、データ損失の検出。P1 は通常の画面操作や重要な入力・状態の切り替えの検出。

## 実行環境

以下の配置・コマンド・ブラウザー構成はテスト導入時の計画。実装側の依存バージョンとテスト設定は導入時に固定する。画面モック反映時に導入したテストの実行方法と結果を以下に記載する。

| レベル | リポジトリ・起動 | 実行と証跡 |
| --- | --- | --- |
| フロントエンド単体・画面結合 | フロントエンド。既存の npm 依存とテスト用 DOM、独立した Pinia・Router を用意する | Vitest で `npx vitest run --coverage`。単体と結合のレポートを `coverage/unit/` と `coverage/integration/` に保存。合算用に両レベルを同一設定で実行し `coverage/combined/` に保存 |
| バックエンド単体 | バックエンドの `src/`。Go 1.23.3 を基準とする | `go test ./domain -covermode=atomic -coverprofile=coverage-unit.out` |
| バックエンド API 結合 | バックエンドの `src/`。テスト専用 MySQL を本番と同じスキーマで初期化し、Gin ルーターを httptest で実行する | `go test -tags=integration ./... -coverpkg=./domain,./usecase,./interface/...,./infra/... -covermode=atomic -coverprofile=coverage-integration.out`。合算用は単体と結合を同一の対象とプロファイル設定で実行する |
| Playwright E2E | フロントエンドルート。Vite を `http://localhost:5173` で起動し、`VITE_API_BASE_URL=http://localhost/api` でローカル Go API とテスト用 MySQL に接続。ブラウザーは暫定でデスクトップ Chromium。CI も同一の Playwright バージョン・構成を使う | `npx playwright test --project=chromium`。HTML・JSON レポートを `playwright-report/`・`test-results/` に、初回失敗 trace と画面を `test-results/` に保存 |

結合・E2E は本番データと分離し、ユニークな利用者名をテストごとに発行する。別ロールは別アカウントとし、E2E では別のブラウザーコンテキストに分離する。終了時はデータベースをテスト環境ごと破棄する。E2E は実 API と実 DB を使用し、画面ラベル、ロール、対象名で要素を特定し、遷移や表示を自動待機する。初期タイムアウトはケース 30 秒、CI は 2 ワーカーとし、失敗を時間延長だけで処理しない。

## 画面モック反映時の再実行

フロントエンドリポジトリで `npm ci` と `npx playwright install chromium` を実行する。次のコマンドで単体と画面結合を実行できる。Playwright が Vite を `http://localhost:5173` で起動する。

```sh
npm run test:unit
npm run test:integration
npm run test:e2e -- --repeat-each=10
```

E2E では本番と分離した MySQL を同じスキーマで初期化し、その DB に接続する Go API を `http://localhost/api` で起動する。ポートを変える場合は `VOCABULARY_TEST_API_URL` に検証用 API の URL を指定する。テストはケースごとに利用者を作り、終了後はテスト DB を環境ごと破棄する。単体の計測対象は `src/stores/user.ts` で、レポートは `coverage/unit/` に出力する。

## 測定と達成条件

| 指標 | 分母と判定方法 | 目標・初版の状態 |
| --- | --- | --- |
| フロントエンド C0・C1 | 対象ソース全体の命令・分岐結果。Vitest の statements・branches を使用し、未ロードの対象も計測対象に含める。対象は `src/api`、`src/stores`、`src/router`、対象のページ・ナビゲーション・共通コンポーネント・エラー画面。Storybook、画像・CSS、FR 対象外の試作画面は除外 | 単体・結合別と合算を各 100% 目標。未計測 |
| バックエンド C0・C1 | C0 は Go の statement coverage。対象は `domain`、`usecase`、`interface`、`infra` のアプリコード。未実行の対象ファイルも含める。起動の `main.go` と SQL スキーマは Go の業務コードの計測から除外。C1 は各対象関数の分岐結果を台帳に登録し、テスト入力と観測結果の対応で数える。Go 標準の statement coverage を C1 に流用しない | 単体・結合別と合算を各 100% 目標。分岐台帳の確定と実測は未実施 |
| E2E P0・P1 | P0 は 4 件、P1 は 3 件をそれぞれ分母とする。実装率と成功率を別々に、必須構成の初回結果で集計する | 各 100% 目標。初版設計時は未実装。画面モック反映時の実測は下表を参照 |
| 要件 | FR 6 件・NFR 2 件の計 8 件。対応する全受け入れ基準について必要なテストが揃い成功した要件を、レベル間の重複を除いて数える | 対応付けは 10 基準すべてに実施。未決の期待値・不足分岐の確定と実測は未実施 |
| Flaky | CI 相当の Chromium・2 ワーカーで P0・P1 を各 10 回、retry なしで反復。JSON のケース ID・初回結果を突合し、診断で retry を使った場合はその成否も別記する | 観測 0 件が目標。未観測 |

合算は同一ソース・版・計測器の命令・分岐単位で統合する。未実装、skip、隔離、未実行、retry でのみ成功したケースは達成に数えない。実装後にケース ID をテスト名と結果に結び付け、命令・分岐の未計測や割り当て漏れを追記する。

## 画面モック反映時の検証結果

| 対象 | 結果 |
| --- | --- |
| FU-01 | 4 ケース成功。Vitest V8 の `src/stores/user.ts` は C0 39/39、C1 8/8 |
| FI-01〜10、FI-12〜13 | 画面結合 31 ケース、反復 310/310 回成功 |
| FI-11 | Chromium 1280×900・390×844で6画面、翻訳面、追加・削除の3ダイアログを同じデータで比較。プレビュー専用のナビとログイン案内を除いた表示を確認 |
| E-01〜07 | 実 Go API・MySQL 8.4 で P0 4/4、P1 3/3 を実装し、全ケース成功。反復 P0 40/40、P1 30/30 |
| BI-追加-01 | 実ルーター・実 MySQL で単語帳一覧の単語数と所有者を検証。バックエンド結合の C0 は 52/721（7.2%） |

Playwright は Chromium・2 ワーカーで各10回、retry・skipなし。観測された Flaky は0件。サービス全体のフロントエンド C0/C1、バックエンド結合 C1、バックエンド単体・合算、全8要件の達成率は未計測。既存のバックエンド単体・結合の残りと、仕様未決の期待結果は未検証。

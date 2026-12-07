<div align=center>

# Web Develop TEMPLATE

</div>

## セットアップ手順

### ツール群

- mise(`v2026.7.0`): https://mise.jdx.dev/getting-started.html

### 実行コマンド

#### セットアップ時

> [!NOTE]
> 初回のみ実行する

```sh
mise install　
```

<details>

<summary>初期化 (初回のみ)</summary>

- GitHubリポジトリの設定

```sh
mise init
# GitHub認証あり
```

</details>

#### ローカルサーバ起動

```sh
mise run dev
```

#### コンテナの対話型シェル起動

```sh
mise run shell
```

#### DBマイグレーション

- マイグレーション用ファイル生成

```sh
mise run migration-ready
```

- マイグレーション実施

```sh
mise run migration-run
```

#### テスト時

- 全体実行

```sh
mise run test
```

- 個別実行

```sh
mise run test:arg <target-directory>

# ex: `mise run test:arg 10-common`
```

<details>

<summary>その他ツール</summary>

#### ドキュメントのPDF出力

指定した Markdown と同じ場所に PDF として出力

- ページ形式出力

```sh
mise run doc:pdf <markdown-file>...

# ex: `mise run doc:pdf 00-doc/doc/business-proposal.md`
```

- スライド形式出力

```sh
mise run doc:slide <markdown-file>...

# ex: `mise run doc:slide 00-doc/doc/business-proposal.md`
```

</details>

## ローカルURL

|      画面名称      | URL                           |
| :----------------: | :---------------------------- |
| DBテーブル管理画面 | https://local.drizzle.studio/ |

## リリース手順

- リポジトリのGitHubActionsから `Release` ワークフローを実行してリリース
  - `./actions/workflows/release.yml`
  - バージョンは `vX.X.X` 形式
    - 先頭 `v?.x.x`: メジャーアップデート / 互換性のない大幅な変更(APIの変更、既存機能が動かなくなる修正など)
    - 中間 `vx.?.x`: マイナーアップデート / 後方互換性がある機能追加(新しい機能の追加、非推奨機能の追加など)
    - 末尾 `vx.x.?`: パッチアップデート / 後方互換性があるバグ修正(不具合の修正、軽微なパフォーマンス改善など)

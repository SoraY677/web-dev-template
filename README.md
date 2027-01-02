---
title: プロジェクトルート
description: プロジェクト開発全体に関する基本情報。詳細な情報は各機能別ディレクトリ直下の `README.md` を参照
tag: 開発
---

## 機能別ディレクトリ構成

| ディレクトリ | 内容                                     |
| ------------ | ---------------------------------------- |
| `00-doc`     | [ドキュメント関連](./00-doc/)            |
| `01-scripts` | [開発用スクリプト](./01-scripts/)        |
| `02-config`  | [設定](./02-config/)                     |
| `10-common`  | [クライアント・サーバ共通](./10-common/) |
| `20-client`  | [クライアント](./20-client/)             |
| `30-server`  | [サーバ](./30-server/)                   |
| `40-infra`   | [インフラ](./40-infra/)                  |
| `90-db`      | [DB](./90-db/)                           |

領域ごとの詳細なドキュメントは各ディレクトリ配下を確認

## セットアップ手順

- Issue・ブランチ・PR などの開発ルールは [CONTRIBUTING.md](./CONTRIBUTING.md) を確認

### ツール群

- mise(`v2026.7.0`): https://mise.jdx.dev/getting-started.html
- OrbStack(`v2.2.5`): https://docs.orbstack.dev/install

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

#### ローカル開発時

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

- [ドキュメントのPDF出力](./01-scripts/doc-pdf/README.md)

</details>

## ローカルURL

|      画面名称      | URL                           |
| :----------------: | :---------------------------- |
| DBテーブル管理画面 | https://local.drizzle.studio/ |

## リリース手順

- リポジトリのGitHubActionsから `Release` ワークフローを実行してリリース
  - `./actions/workflows/release.yml`
  - タグを空欄にすると、Latest のリリースのタグから自動で上げる
    - 通常: マイナーバージョン（例: `v2.0.0` → `v2.1.0`）
    - hotfix: パッチバージョン（例: `v2.1.0` → `v2.1.1`）
  - 自動・指定どちらも、既存のタグより大きいバージョンのみ作成できる
  - hotfix: コミット ID を指定すると、Latest のリリースのタグにそのコミットだけを cherry-pick してリリースする
    - 複数指定する場合は空白（全角・半角どちらも可）で区切る。指定順に適用する
    - 適用前に全コミットを確認し、コンフリクト・存在しないコミット・Latest に含まれ済みのコミットがあればリリースせずに中断する
    - コンフリクトで中断した場合は [hotfix リリースのコンフリクト対応](./00-doc/doc/develop/release-hotfix.md) の手順で対応する
  - バージョンは `vX.X.X` 形式
    - 先頭 `v?.x.x`: メジャーアップデート / 互換性のない大幅な変更(APIの変更、既存機能が動かなくなる修正など)
    - 中間 `vx.?.x`: マイナーアップデート / 後方互換性がある機能追加(新しい機能の追加、非推奨機能の追加など)
    - 末尾 `vx.x.?`: パッチアップデート / 後方互換性があるバグ修正(不具合の修正、軽微なパフォーマンス改善など)

<details>

<summary>AIエージェント・スキルについて</summary>

- エージェント向けの入口は [AGENTS.md](./AGENTS.md)（`CLAUDE.md` はシンボリックリンク）
- スキルは `.agents/skills/<スキル名>/SKILL.md` に置き、中身はドキュメントへのシンボリックリンクとし、内容は直接記載しない
  - 人間と AI が同じドキュメントを読むため、スキル自体には情報を書かない
  - リンク先ドキュメントのプレフィックスに `description`（いつ読む資料か）を書く

</details>

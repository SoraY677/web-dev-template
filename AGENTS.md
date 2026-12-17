# AGENTS.md

AI エージェント向けの入口
エージェント専用のルール以外の情報はここに書かず、人間と同じドキュメントへのリンクで示す

## 基本ルール

- 個人情報や重要な情報（パスワード・トークン・API キーなど）をコードに書かない
  - 必要な値は `.env` に置き、`.env.template` にはキー名とダミー値のみ書く
- 調査や計画の際は、推測と事実を分けて考え、記載する情報がどちらかを明記する
  - 事実: コード・ドキュメント・コマンド結果などで確認したこと（確認元を添える）
  - 推測: 確認していない仮定や予想

## スキル

- [.agents/skills/](./.agents/skills/) に置く（`.claude/skills` はここへのシンボリックリンク）
- 各スキルの `SKILL.md` は、対応するドキュメントへのシンボリックリンクにする
  - ドキュメントのプレフィックスに `description`（いつ読む資料か）を書く

## エージェント向けコマンド

### GitHubへの操作

`gh` は mise 経由で実行する（`mise exec -- gh ...`）

- Issue 作成: 本文・ラベル・種類は [Issue テンプレート](./.github/ISSUE_TEMPLATE/) に従う

```sh
mise exec -- gh issue create --title <title> --body-file <file> --label <label> --type <type> --assignee @me --project "[KANBAN] <リポジトリ名>"
```

- PR 作成: 本文は [PR テンプレート](./.github/pull_request_template.md) に従う

```sh
mise exec -- gh pr create --title <title> --body-file <file> --assignee @me
```

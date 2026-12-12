# AGENTS.md

AI エージェント向けの入口
情報はここに書かず、人間と同じドキュメントへのリンクで示す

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

---
title: hotfix リリースのコンフリクト対応
description: Release ワークフローの hotfix（コミット ID 指定）が cherry-pick のコンフリクトで中断したときに、手作業でリリースするための手順を確認・作成するときに読む資料
tag: 開発
---

<div align=center>

# hotfix リリースのコンフリクト対応

</div>

## 概要

Release ワークフローの hotfix は、Latest のリリースのタグに指定コミットを cherry-pick してリリースする
コンフリクトが起きた場合はタグ・リリースを作らずに中断するため、本手順で手作業で対応する

> [!NOTE]
> AI エージェントは、ワークフローのエラー内容と本手順を元に、プレースホルダーを埋めた具体的なコマンドを提示する

## 必要な情報

ワークフローの実行ログから以下を控える

| 項目               | 確認箇所                                                      | 例                     |
| ------------------ | ------------------------------------------------------------- | ---------------------- |
| Latest のタグ      | `Decide tag` の `Latest: <タグ>`                              | `v2.1.0`               |
| リリースするタグ   | `Decide tag` の `リリースタグ: <タグ>`                        | `v2.1.1`               |
| 指定したコミット   | ワークフローの入力 `commits`                                  | `a1b2c3d e4f5a6b`      |
| コンフリクトの箇所 | `Cherry-pick hotfix commits` のエラー（コミットとファイル名） | `e4f5a6b` / `src/a.ts` |

## 手順

### 1. 原因を確認する

コンフリクトの多くは、指定コミットが Latest に含まれていない別のコミットに依存していることが原因

```sh
git fetch origin --tags

# Latest からコンフリクトしたコミットまでの間に、同じファイルを変更したコミットを確認する
git log --oneline <Latestのタグ>..<コンフリクトしたコミット> -- <コンフリクトしたファイル>
```

- 依存しているコミットもリリースに含めてよい場合は、手順 2 へ
- 依存しているコミットを含めたくない場合は、手順 3 へ

### 2. 依存コミットを追加してワークフローを再実行する（推奨）

手順 1 で見つけたコミットを、依存先が先になるように `commits` に追加して Release ワークフローを再実行する
コンフリクトしなければ、以降の手作業は不要

```text
commits: <依存コミット> <指定したコミット...>
```

### 3. 手作業で cherry-pick する

Latest のタグから hotfix 用のブランチを作成し、コンフリクトを解消しながら cherry-pick する

```sh
git fetch origin --tags
git switch -c hotfix/<リリースするタグ> <Latestのタグ>

# 指定したコミットを、ワークフローの入力と同じ順に適用する
git cherry-pick -x <コミット1> <コミット2> ...
```

コンフリクトで止まった場合は、解消してから続行する

```sh
# コンフリクトしたファイルを確認する
git status

# 修正後、解消したファイルを追加して続行する
git add <解消したファイル>
git cherry-pick --continue
```

> [!WARNING]
> 解消するときは、Latest の時点のコードに合わせる。Latest に含まれていない変更（依存コミットの内容など）を持ち込まない

### 4. 動作を確認する

```sh
mise run dev
mise run test
docker compose exec app npm run check
```

- 指定コミットの変更だけが入っていることを確認する

```sh
git log --oneline <Latestのタグ>..HEAD
git diff <Latestのタグ>..HEAD --stat
```

### 5. リリースする

cherry-pick した HEAD にタグを付けて push し、リリースを作成する（Release ワークフローと同じ内容を手で行う）

- リリースするタグが、既存のタグより大きいことを確認する

```sh
git fetch origin --tags

# vX.X.X 形式で最も大きいタグ。<リリースするタグ> がこれより大きいこと
git tag --list 'v*' | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -n 1
```

- タグを作成して push する（hotfix 用のブランチは push しない）

```sh
git tag <リリースするタグ> HEAD
git push origin refs/tags/<リリースするタグ>
```

- push したタグからリリースを作成する

```sh
mise exec -- gh release create <リリースするタグ> \
  --verify-tag \
  --title <リリースするタグ> \
  --generate-notes \
  --latest
```

### 6. 後片付け

- リリースを確認したら、手元の hotfix 用のブランチを削除する

```sh
git switch <元のブランチ>
git branch -D hotfix/<リリースするタグ>
```

- 修正が `release/vX.X.X`（次のリリース）にも入っていることを確認する。入っていない場合は通常の手順（[CONTRIBUTING.md](../../../CONTRIBUTING.md)）で PR を作成する

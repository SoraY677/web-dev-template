---
title: リポジトリ設定
description: GitHub リポジトリの設定（ラベル・マージ方式・デフォルトブランチなど）を確認・変更するときに読む資料
tag: 設定
---

<div align=center>

# リポジトリ設定

</div>

## 概要

Terraform（[GitHub Provider](https://registry.terraform.io/providers/integrations/github/latest/docs)）で GitHub リポジトリの設定をコードで管理する

## 管理している設定

[main.tf](./main.tf) で定義

| 項目               | 内容                                                         |
| ------------------ | ------------------------------------------------------------ |
| リポジトリ機能     | Issues・Discussions・Projects を有効 / Wiki を無効           |
| マージ方式         | スカッシュマージのみ（タイトルは PR タイトル、本文は空）     |
| マージ後の挙動     | 自動マージ許可・ブランチ更新許可・マージ後にブランチ自動削除 |
| デフォルトブランチ | `develop`                                                    |
| Issue ラベル       | 📊ビジネス / 🎨デザイン / ⚙️開発 / 📝その他                  |
| 脆弱性アラート     | 依存パッケージの脆弱性アラートを有効                         |
| セキュリティ更新   | 脆弱性を修正する Dependabot の PR 自動作成を有効             |

> [!NOTE]
> Projects と Issue Type の作成は Terraform 外（[01-scripts/init](../../01-scripts/init/)）で対応

## 変数

[variables.tf](./variables.tf) で定義。`.env` の値が `mise` 経由で `TF_VAR_*` として渡される

| 変数                | `.env` のキー       | 内容                                            |
| ------------------- | ------------------- | ----------------------------------------------- |
| `github_owner`      | `GITHUB_OWNER`      | GitHub のオーナー名（ユーザー or Organization） |
| `github_repository` | `GITHUB_REPOSITORY` | リポジトリ名                                    |

## コマンド

> [!WARNING]
> 実行本体はmise上で管理

### 初期化

```sh
terraform init
```

### 適用

```sh
terraform apply
```

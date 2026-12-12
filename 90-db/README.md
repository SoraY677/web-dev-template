---
title: DB
description: DB管理に関する基本資料。概要や基本コマンド等を記載。より詳細な資料は同ディレクトリの`doc/`配下の資料参照。
tag: 開発
---

<div align=center>

# DB

</div>

## 概要

DBの設定・マイグレーションに関するドキュメント
サーバー側から参照されることが前提

## コマンド

> [!WARNING]
> 実行本体はmise上で管理

### マイグレーション

```sh
npm run migrate
```

### 管理画面の展開

```sh
npm run dev
```

### テスト

```sh
npm run test
```

## 配下ドキュメント

- [マイグレーションに関して](./doc/migraiton.md)

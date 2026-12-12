---
title: ドキュメントのPDF出力
description: Markdown を PDF（ページ形式 or スライド形式）に変換するときに読む資料
tag: ツール
---

<div align=center>

# ドキュメントのPDF出力

</div>

指定した Markdown と同じ場所に PDF として出力

- ページ形式出力

```sh
mise run doc:pdf <markdown-file>...

# ex: `mise run doc:pdf 00-doc/doc/business/business-proposal.md`
```

- スライド形式出力

```sh
mise run doc:slide <markdown-file>...

# ex: `mise run doc:slide 00-doc/doc/business/business-proposal.md`
```

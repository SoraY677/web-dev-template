#!/bin/bash
# pre-push フック: 保護ブランチへの直接pushを禁止する
# stdin: <local ref> <local sha> <remote ref> <remote sha>

# 保護対象ブランチ(globパターン可)
PROTECTED_BRANCHES=(
  "chore/lefthook-main-branch-push-ban"
  "release/*"
)

while read -r _ _ remote_ref _; do
  branch="${remote_ref#refs/heads/}"
  [[ "$remote_ref" == refs/heads/* ]] || continue

  for pattern in "${PROTECTED_BRANCHES[@]}"; do
    # 右辺をクォートしないことでglobとして比較する
    # shellcheck disable=SC2053
    if [[ "$branch" == $pattern ]]; then
      echo "ERROR: ${branch} への直接pushは禁止です。PRを使ってください。" >&2
      exit 1
    fi
  done
done
exit 0

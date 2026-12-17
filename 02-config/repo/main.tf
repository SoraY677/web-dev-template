terraform {
  required_providers {
    github = {
      source  = "integrations/github"
      version = "~> 6.0"
    }
  }
}

provider "github" {
  owner = var.github_owner
}

resource "github_issue_labels" "this" {
  repository = var.github_repository

  label {
    name  = "📊ビジネス"
    color = "0094c8"
  }

  label {
    name  = "🎨デザイン"
    color = "9d5b8b"
  }

  label {
    name  = "⚙️開発"
    color = "00a381"
  }

  label {
    name  = "📝その他"
    color = "fef4f4"
  }
}

resource "github_branch_default" "this" {
  repository = github_repository.this.name
  branch     = "develop"
}

# テンプレートから作成済みのリポジトリを管理対象に取り込む（新規作成はしない）
import {
  to = github_repository.this
  id = var.github_repository
}

resource "github_repository" "this" {
  name = var.github_repository

  has_wiki        = false
  has_issues      = true
  has_discussions = true
  has_projects    = true

  allow_merge_commit          = false
  allow_squash_merge          = true
  allow_rebase_merge          = false
  squash_merge_commit_title   = "PR_TITLE"
  squash_merge_commit_message = "BLANK"

  allow_auto_merge       = true
  allow_update_branch    = true
  delete_branch_on_merge = true

  lifecycle {
    prevent_destroy = true
    # テンプレートリポジトリかどうかは手動で設定する（テンプレート本体のみ有効にするため）
    ignore_changes = [is_template]
  }
}

# 依存パッケージの脆弱性アラート
resource "github_repository_vulnerability_alerts" "this" {
  repository = github_repository.this.name
  enabled    = true
}

# 脆弱性のある依存パッケージを更新する PR を Dependabot が自動作成する
resource "github_repository_dependabot_security_updates" "this" {
  repository = github_repository.this.name
  enabled    = true

  depends_on = [github_repository_vulnerability_alerts.this]
}

# 以下は別対応
# - Projectsの作成
# - issue-typeの作成

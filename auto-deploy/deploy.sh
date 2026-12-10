#!/bin/bash
set -euo pipefail

BLOG_PATH=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
SOURCE_PATH=${BLOG_SOURCE_DIR:-'/Users/xrz/Library/Mobile Documents/com~apple~CloudDocs/KnowledgeRepository'}
SYNC_DIRS=("00-TechnicalFile" "01-Essay" "02-Other" "Image")
BRANCH=production
COMMIT_MESSAGE=${*:-auto commit}

cd "$BLOG_PATH"
if [[ $(git branch --show-current) != "$BRANCH" ]]; then
  printf '请切换到 %s 分支后再发布。\n' "$BRANCH" >&2
  exit 1
fi

# 先确认所有源目录都可用，避免 iCloud 未挂载时只同步一部分。
DOC_PATHS=()
for dir in "${SYNC_DIRS[@]}"; do
  if [[ ! -d "$SOURCE_PATH/$dir" ]]; then
    printf '找不到同步源目录：%s\n' "$SOURCE_PATH/$dir" >&2
    exit 1
  fi
  DOC_PATHS+=("docs/$dir")
done

for dir in "${SYNC_DIRS[@]}"; do
  printf '同步 %s\n' "$dir"
  mkdir -p "docs/$dir"
  # 先删除旧文件名，确保大小写改名在 Mac 上也能正确同步。
  rsync -a --delete-before --itemize-changes "$SOURCE_PATH/$dir/" "docs/$dir/"
done

# Mac 上工作区可能已改名，Git 索引却仍记录旧的大小写。
if [[ $(git config --bool --get core.ignorecase || true) == true ]]; then
  node - "${DOC_PATHS[@]}" <<'JS'
const { execFileSync } = require('node:child_process');
const { existsSync, readdirSync } = require('node:fs');
const { join } = require('node:path');

const tracked = execFileSync('git', ['ls-files', '-z', '--', ...process.argv.slice(2)], { encoding: 'utf8' });
const directoryEntries = new Map();
const renamed = tracked.split('\0').filter(path => {
  if (!path || !existsSync(path)) return false;

  let directory = '.';
  for (const part of path.split('/')) {
    if (!directoryEntries.has(directory)) {
      directoryEntries.set(directory, new Set(readdirSync(directory).map(name => name.normalize('NFC'))));
    }
    if (!directoryEntries.get(directory).has(part.normalize('NFC'))) return true;
    directory = join(directory, part);
  }
  return false;
});

if (renamed.length > 0) {
  execFileSync('git', ['update-index', '--force-remove', '-z', '--stdin'], {
    input: renamed.join('\0') + '\0',
    stdio: ['pipe', 'inherit', 'inherit'],
  });
}
JS
fi

# 提交整个项目的改动，跳过已被 Git 跟踪的 VitePress 本地缓存。
git add -A -- . ':(top,exclude)docs/.vitepress/cache'
if git diff --cached --quiet; then
  printf '没有新的改动需要提交。\n'
else
  git commit -m "$COMMIT_MESSAGE"
fi

printf '正在推送到 origin/%s...\n' "$BRANCH"
git push origin "$BRANCH"

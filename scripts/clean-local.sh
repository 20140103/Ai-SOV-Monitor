#!/usr/bin/env bash
# 清除 Ai-SOV-Monitor 本地缓存与构建产物，释放磁盘空间
# 用法:
#   npm run clean       # 缓存 + 构建产物（保留 node_modules）
#   npm run clean:all   # 上述 + 全部 node_modules（需重新 npm install）

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

MODE="${1:-cache}"

TOTAL_KB=0

remove_path() {
  local path="$1"
  if [[ -e "$path" ]]; then
    local sz
    sz=$(du -sk "$path" 2>/dev/null | cut -f1 || echo 0)
    TOTAL_KB=$((TOTAL_KB + sz))
    rm -rf "$path"
    echo "  ✓ 已删除: $path"
  fi
}

echo "🧹 Ai-SOV-Monitor 本地清理 (模式: $MODE)"
echo "   项目目录: $ROOT"
echo ""

echo "▸ Wrangler 本地状态与临时文件（含本地 D1 数据）"
remove_path ".wrangler"
remove_path "worker/.wrangler"

echo "▸ 前端构建产物"
remove_path "ai-sov-monitor/dist"

echo "▸ 工具链缓存"
remove_path "ai-sov-monitor/node_modules/.vite"
remove_path "ai-sov-monitor/node_modules/.cache"
remove_path "worker/node_modules/.cache"
remove_path "node_modules/.cache"

echo "▸ TypeScript / 日志 / 系统文件"
while IFS= read -r -d '' f; do
  if [[ -f "$f" ]]; then
    local_sz=$(du -sk "$f" 2>/dev/null | cut -f1 || echo 0)
    TOTAL_KB=$((TOTAL_KB + local_sz))
    rm -f "$f"
    echo "  ✓ 已删除: $f"
  fi
done < <(find "$ROOT" -maxdepth 4 \( \
  -name "*.tsbuildinfo" -o \
  -name "*.log" -o \
  -name ".DS_Store" \
  \) -not -path "*/node_modules/*" -print0 2>/dev/null || true)

if [[ "$MODE" == "all" ]]; then
  echo "▸ 依赖目录 (node_modules)"
  remove_path "node_modules"
  remove_path "worker/node_modules"
  remove_path "ai-sov-monitor/node_modules"
fi

FREED_MB=$((TOTAL_KB / 1024))
echo ""
echo "✅ 清理完成，约释放 ${FREED_MB} MB"
echo ""
echo "未删除（保留本地配置与密钥）:"
echo "  • worker/.dev.vars"
echo "  • ai-sov-monitor/.env"
echo ""

if [[ "$MODE" == "all" ]]; then
  echo "下一步: 重新安装依赖并初始化数据库"
  echo "  cd worker && npm install && cd ../ai-sov-monitor && npm install && cd .. && npm install"
  echo "  npm run db:migrate"
else
  echo "提示: 若需释放更多空间，运行 npm run clean:all"
fi

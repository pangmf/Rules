#!/usr/bin/env python3
"""把 Plugins/loon/*.lpx 里所有第三方脚本 URL 重写为本仓库的 raw 地址。

适配自 harmonizr/loon-plugins 的 rewrite.py，目标地址改为
https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/scripts/...

幂等：已改过的插件再跑一次不会产生任何变化（不会自我嵌套）。

用法: python3 Plugins/sync/rewrite.py --dry      # 只看会改什么
      python3 Plugins/sync/rewrite.py            # 实际改写
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))          # .../Loon
PLUGIN_DIR = os.path.join(os.path.dirname(HERE), "loon")
RAW = "https://raw.githubusercontent.com/pangmf/Rules/master/"

mapping_path = os.path.join(HERE, "scripts-mapping.json")
mapping = json.load(open(mapping_path)) if os.path.exists(mapping_path) else {}

# 只匹配「看起来是脚本文件」的 URL，避免 https://域名/ 这类首页地址被误替换
SCRIPT_RE = re.compile(r"\.(js|mjs|jq|json|css|bundle|sgmodule|conf|txt|html)(?=$|[?#\s\"'`,)])", re.I)
url_map = {}
for u, v in mapping.items():
    if not SCRIPT_RE.search(u):
        continue
    if u.endswith("/"):
        continue
    url_map[u] = RAW + v["path"]

keys = sorted(url_map, key=len, reverse=True)
DRY = "--dry" in sys.argv


def rewrite_text(text, stats):
    # 逐行改写，注释行（出处/禁用规则）保留原文；
    # 先把已有的自家链接还原成源地址，保证幂等（防止二次改写自我嵌套）
    out = []
    for line in text.splitlines(keepends=True):
        # tag 格式归一化（2026-12-22 统一为 '#!tag = 分类'，同步上游后自动套用）
        line = re.sub(r"^#!tag\s*=\s*", "#!tag = ", line)
        if not line.lstrip().startswith("#"):
            # Loon 新语法脚本行不支持 img_url，同步时剥掉避免警告
            line = re.sub(r',\s*img_url="[^"]*"', "", line)
            # StartUpAds 本地化：版本注释误转规则删除、百词斩正则补转义
            if "2026.08.29/c415" in line:
                continue
            line = line.replace(r"/^https?:\//advertise", r"/^https?:\/\/advertise")
            for u, new in url_map.items():
                if new in line:
                    line = line.replace(new, u)
            for u in keys:
                if u in line:
                    line = line.replace(u, url_map[u])
                    stats[u] = stats.get(u, 0) + 1
        out.append(line)
    return "".join(out)


def main():
    total = changed = 0
    stats = {}
    for fn in sorted(os.listdir(PLUGIN_DIR)):
        if not fn.endswith(".lpx"):
            continue
        path = os.path.join(PLUGIN_DIR, fn)
        original = open(path, encoding="utf-8", errors="surrogateescape").read()
        new = rewrite_text(original, stats)
        total += 1
        if new != original:
            changed += 1
            if not DRY:
                open(path, "w", encoding="utf-8", errors="surrogateescape").write(new)
    # 脚本内部的嵌套依赖地址（如 ppmt 的 CryptoJS、WeatherKit 城市网格）
    nested_changed = 0
    for u, v in mapping.items():
        for rel in v.get("rewrite_in", []):
            path = os.path.join(os.path.dirname(os.path.dirname(HERE)), rel) if rel.startswith("Plugins/") else os.path.join(os.path.dirname(HERE), rel)
            if not os.path.exists(path):
                continue
            original = open(path, encoding="utf-8", errors="surrogateescape").read()
            new = original.replace(RAW + v["path"], u).replace(u, RAW + v["path"])
            if new != original:
                nested_changed += 1
                if not DRY:
                    open(path, "w", encoding="utf-8", errors="surrogateescape").write(new)
    print(f"共 {total} 个插件，改动 {changed} 个，引用 {len(url_map)} 个上游 URL，嵌套改写 {nested_changed} 个脚本")


if __name__ == "__main__":
    main()

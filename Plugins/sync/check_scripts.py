#!/usr/bin/env python3
"""已本地化脚本的真漂移检查（只读，不写文件）。

背景：sync.py / sync_external.py / sync_qx.py 都不复查已本地化脚本，
上游脚本更新会长期查不到（2026-12-14 paperclip 42 个脚本分叉即因此）。
本脚本按 scripts-mapping.json 逐条拉取上游 URL，与清单记录的
sha256/bytes 比对，分类报告：未变 / 漂移 / 失联 / 拦截页 / 无基线。

注意：ddgksf2013.top、kelee.one 等源站按 UA 放行，普通 UA 返回
首页 HTML，必须带 Quantumult X / Loon UA 探测，本脚本已带。

用法:
    python3 Plugins/sync/check_scripts.py           # 全量检查
    python3 Plugins/sync/check_scripts.py <关键词>   # 只查 URL 含关键词的条目
退出码: 0=无漂移且无失联, 1=有漂移或失联
"""
import hashlib
import json
import os
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
MAPPING_PATH = os.path.join(HERE, "scripts-mapping.json")
UA = "Quantumult X/1.5.3 (iPhone; iOS 18.0; Scale/3.00)"


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=45) as r:
        return r.read()


def main():
    keyword = sys.argv[1] if len(sys.argv) > 1 else ""
    mapping = json.load(open(MAPPING_PATH, encoding="utf-8"))
    same, drift, gone, blocked, nobase = [], [], [], [], []
    for url, rec in sorted(mapping.items()):
        if keyword and keyword not in url:
            continue
        if not rec.get("sha256"):
            nobase.append(url)
            continue
        try:
            data = fetch(url)
        except Exception as e:  # noqa: BLE001
            gone.append((url, repr(e)))
            continue
        if url.split("#")[0].endswith((".js", ".mjs")) and (
            data[:15].lower().startswith(b"<!doctype html")
            or data[:6].lower() == b"<html>"
        ):
            blocked.append(url)
            continue
        sha = hashlib.sha256(data).hexdigest()
        if sha == rec["sha256"]:
            same.append(url)
        else:
            drift.append((url, rec.get("bytes"), len(data)))
    print(f"未变 {len(same)} / 漂移 {len(drift)} / 失联 {len(gone)} / "
          f"拦截页 {len(blocked)} / 无基线 {len(nobase)}")
    for url, old, new in drift:
        print(f"[漂移] {url}  {old} -> {new} 字节")
    for url, err in gone:
        print(f"[失联] {url}  {err}")
    for url in blocked:
        print(f"[拦截页] {url}（疑似 UA 拦截，勿判失效）")
    for url in nobase:
        print(f"[无基线] {url}")
    sys.exit(1 if (drift or gone) else 0)


if __name__ == "__main__":
    main()

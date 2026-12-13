#!/usr/bin/env python3
"""同步 Loon.conf 引用的外部插件（非 loonlab 上游）到本仓库 Plugins/loon/。

清单在同目录 external-plugins.json，与 loonlab 的 manifest.json 分开维护，
互不干扰。本脚本只同步插件本体：下载后校验是有效插件（#!name 元信息），
与清单记录的 upstream_sha256 比对，未变跳过、变化才写入；写入前按
scripts-mapping.json 把插件内脚本/依赖地址改写为本仓库 raw 地址
（注释行出处保留原文）。脚本与功能依赖的镜像更新由 localize.py --update
负责，地址改写由 rewrite.py 负责。

安全约定：
- 默认启用 TLS 证书校验；下载失败保留本地旧文件并汇总报错，绝不清空。
- 上游删除/404 只报告，不自动删除本地文件。
- 目标文件已存在但不在清单内时停下报告，不覆盖。
- releases/latest 类地址记录实际解析到的版本地址，版本变化时提示。

用法:
    python3 Plugins/sync/sync_external.py           # 检查并写入有变化的插件
    python3 Plugins/sync/sync_external.py --check   # 只检查，不写入
之后依次运行:
    python3 Plugins/sync/localize.py --update       # 镜像/更新引用脚本与依赖
    python3 Plugins/sync/rewrite.py                 # 改写插件内引用地址
"""
import hashlib
import json
import os
import re
import sys
import time
import urllib.request
from datetime import datetime, timezone
from urllib.parse import urlparse

HERE = os.path.dirname(os.path.abspath(__file__))          # .../Loon
ROOT = os.path.dirname(os.path.dirname(HERE))                               # 仓库根目录
MANIFEST_PATH = os.path.join(HERE, "external-plugins.json")
MAPPING_PATH = os.path.join(HERE, "scripts-mapping.json")
RAW = "https://raw.githubusercontent.com/pangmf/Rules/master/"
LOON_UA = "Loon/3.5.2(1005) CFNetwork/3826 Darwin/24.0.0"
CHECK = "--check" in sys.argv

# 插件内需要镜像的引用后缀（脚本与功能依赖；图标不镜像）
REF_EXT = (".js", ".mjs", ".css", ".json", ".html")


class RedirectRecorder(urllib.request.HTTPRedirectHandler):
    """记录重定向链，用于解析 releases/latest 的实际版本地址。"""

    def __init__(self):
        self.chain = []

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        self.chain.append(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(url, retries=3):
    """下载 URL，返回 (data, resolved_url)。TLS 证书校验默认开启。

    raw.githubusercontent.com 直连不通时，退到 github.com/<owner>/<repo>/raw/
    等效地址下载同一文件；清单里 source_url 仍记录原始地址。
    """
    candidates = [url]
    p = urlparse(url)
    if p.netloc == "raw.githubusercontent.com":
        parts = p.path.strip("/").split("/")
        if len(parts) >= 6 and parts[2] == "refs":
            # owner/repo/refs/heads/<branch>/<path...>
            owner, repo, branch, rest = parts[0], parts[1], parts[4], "/".join(parts[5:])
        elif len(parts) >= 4:
            owner, repo, branch, rest = parts[0], parts[1], parts[2], "/".join(parts[3:])
        else:
            owner = None
        if owner:
            candidates.insert(0, f"https://github.com/{owner}/{repo}/raw/{branch}/{rest}")
    last = None
    for cand in candidates:
        for i in range(retries):
            recorder = RedirectRecorder()
            opener = urllib.request.build_opener(recorder)
            req = urllib.request.Request(
                cand, headers={"User-Agent": LOON_UA, "Accept": "*/*",
                               "Accept-Encoding": "identity"})
            try:
                with opener.open(req, timeout=45) as r:
                    data = r.read()
                    status = r.status
                if status == 200 and data:
                    # resolved 取重定向链中最后一个 github.com 地址
                    # （releases/latest -> releases/download/<版本>/...），
                    # 不记录带签名的临时下载地址。
                    resolved = url
                    for hop in recorder.chain:
                        if urlparse(hop).netloc == "github.com":
                            resolved = hop
                    return data, resolved
                last = f"HTTP {status}"
            except Exception as e:  # noqa: BLE001
                last = repr(e)
            time.sleep(1.2 * (i + 1))
    raise RuntimeError(f"{url}: {last}")


def parse_meta(text):
    meta = {}
    for line in text.splitlines():
        m = re.match(r"#!(\w+)\s*=\s*(.*)$", line.strip())
        if m:
            meta.setdefault(m.group(1).lower(), m.group(2).strip())
    return meta


def extract_refs(text):
    """非注释行中引用的脚本/功能依赖 URL（不含本仓库地址与图标）。"""
    refs = set()
    for line in text.splitlines():
        if line.lstrip().startswith("#"):
            continue
        for m in re.finditer(r"https?://[^\s\"'`,()]+", line):
            u = m.group(0).rstrip(".,;")
            if "pangmf/Rules" in u:
                continue
            if urlparse(u).path.lower().endswith(REF_EXT):
                refs.add(u)
    return sorted(refs)


def rewrite_plugin_text(text, mapping):
    """按映射改写非注释行中的引用地址；注释行出处保留原文。幂等。"""
    pairs = sorted(
        ((u, RAW + v["path"]) for u, v in mapping.items()),
        key=lambda kv: len(kv[0]), reverse=True)
    out = []
    for line in text.splitlines(keepends=True):
        if not line.lstrip().startswith("#"):
            for u, new in pairs:
                if new in line:
                    line = line.replace(new, u)
            for u, new in pairs:
                if u in line:
                    line = line.replace(u, new)
        out.append(line)
    return "".join(out)


def main():
    manifest = json.load(open(MANIFEST_PATH, encoding="utf-8"))
    entries = manifest["plugins"]
    mapping = {}
    if os.path.exists(MAPPING_PATH):
        mapping = json.load(open(MAPPING_PATH, encoding="utf-8"))

    # 冲突检查：清单条目尚无上游校验记录、但目标文件已存在，
    # 说明该文件不是本脚本同步来的 -> 停下报告，不覆盖。
    for e in entries:
        dest = os.path.join(ROOT, e["local_path"])
        if os.path.exists(dest) and not e.get("upstream_sha256"):
            print(f"冲突：{e['local_path']} 已存在但清单无同步记录，停止。")
            return 1

    changed, failed, unchanged = [], [], 0
    for e in entries:
        try:
            data, resolved = fetch(e["source_url"])
        except Exception as ex:  # noqa: BLE001
            print(f"FAIL {e['name']}: {ex}（保留本地旧文件）")
            failed.append(e["name"])
            continue
        text = data.decode("utf-8", errors="replace")
        meta = parse_meta(text)
        if "name" not in meta:
            print(f"FAIL {e['name']}: 下载内容不是有效插件（无 #!name），保留本地旧文件")
            failed.append(e["name"])
            continue
        sha = hashlib.sha256(data).hexdigest()
        version = meta.get("version")
        if resolved != e.get("resolved_url"):
            print(f"版本地址变化 {e['name']}: {e.get('resolved_url')} -> {resolved}")
        if sha == e.get("upstream_sha256"):
            unchanged += 1
            continue
        refs = extract_refs(text)
        new_refs = [u for u in refs if u not in mapping]
        print(f"{'待更新' if CHECK else '更新'} {e['name']}"
              f"（{e.get('bytes')} -> {len(data)} 字节"
              f"{'，版本 ' + version if version else ''}）")
        if new_refs:
            print(f"  新增引用 {len(new_refs)} 个，需运行 localize.py --update 镜像")
        changed.append(e["name"])
        if not CHECK:
            dest = os.path.join(ROOT, e["local_path"])
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            rewritten = rewrite_plugin_text(text, mapping)
            with open(dest, "w", encoding="utf-8") as f:
                f.write(rewritten)
            e.update({
                "resolved_url": resolved,
                "version": version,
                "upstream_sha256": sha,
                "bytes": len(data),
                "fetched_at": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"),
                "refs": refs,
            })

    if changed and not CHECK:
        manifest["updated_at"] = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
        with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
            json.dump(manifest, f, ensure_ascii=False, indent=1)
            f.write("\n")
    print(f"完成：未变 {unchanged}，{'待更新' if CHECK else '已更新'} {len(changed)}，失败 {len(failed)}")
    if failed:
        print("失败（本地旧文件保留）:", ", ".join(failed))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())

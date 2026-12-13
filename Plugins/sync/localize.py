#!/usr/bin/env python3
"""把插件引用的第三方脚本镜像到本仓库 Plugins/scripts/shared/ 下，并维护 URL -> 本地路径映射。

适配自 harmonizr/loon-plugins 的 localize.py。相对上游的修正：
无参数时自动扫描 Plugins/loon/*.lpx 提取引用（上游需外部先生成 refs.json）；
映射表与已有 scripts-mapping.json 合并而非覆盖清空（上游每轮覆盖，
导致 rewrite.py 失效）。

用法:
    python3 Plugins/sync/localize.py              # 扫描插件引用并镜像缺失的脚本
    python3 Plugins/sync/localize.py --update     # 强制重下载比对 sha256，更新已变化的脚本
    python3 Plugins/sync/localize.py refs.json    # 从指定的 refs.json 读取引用
"""
import glob
import hashlib
import json
import os
import re
import ssl
import sys
import time
import urllib.request
from urllib.parse import urlparse

HERE = os.path.dirname(os.path.abspath(__file__))          # .../Loon
ROOT = os.path.dirname(os.path.dirname(HERE))                               # 仓库根目录
PLUGIN_DIR = os.path.join(os.path.dirname(HERE), "loon")
SCRIPT_DIR = os.path.join(os.path.dirname(HERE), "scripts", "shared")
MAPPING_PATH = os.path.join(HERE, "scripts-mapping.json")
LOON_UA = "Loon/3.5.2(1005) CFNetwork/3826 Darwin/24.0.0"

# 需要镜像的托管域名
MIRROR_HOSTS = {
    "raw.githubusercontent.com", "loon.103516.xyz", "rucu6.pages.dev",
    "kelee.one", "ddgksf2013.top", "reven.jsforbaby.workers.dev",
    "github.com", "devchristian1337.github.io", "biliverse.github.io",
    "cdn.jsdelivr.net",
}
OWN_REPO = "pangmf/Rules"

# 默认启用 TLS 证书校验；个别源站证书异常时才降级并打印警告
ctx = ssl.create_default_context()
ctx_insecure = ssl.create_default_context()
ctx_insecure.check_hostname = False
ctx_insecure.verify_mode = ssl.CERT_NONE


def is_mirrorable(u):
    p = urlparse(u)
    # 绝不镜像本仓库自己的地址（否则每次同步都会自我复制一份）
    if OWN_REPO in p.path:
        return False
    if p.netloc not in MIRROR_HOSTS:
        return False
    if "${" in u or "$1" in u:
        return False
    path = p.path.lower()
    if re.search(r"\.(png|jpe?g|gif|webp|ico|svg)$", path):
        return False
    # github.com 只镜像 release 里的 bundle 之类
    if p.netloc == "github.com" and "/releases/" not in path:
        return False
    return True


def local_name(u):
    """上游 URL -> 仓库根相对路径 Plugins/scripts/shared/<域名>/<路径>。"""
    p = urlparse(u)
    host = p.netloc
    if host == "raw.githubusercontent.com":
        parts = [x for x in p.path.strip("/").split("/") if x]
        if len(parts) >= 4 and parts[2] == "refs":
            repo = f"{parts[0]}__{parts[1]}"
            rest = parts[4:]
        elif len(parts) >= 2:
            repo = f"{parts[0]}__{parts[1]}"
            rest = parts[2:]
        else:
            repo, rest = host, parts
        sub = "/".join(rest[:-1]) if len(rest) > 1 else ""
        name = rest[-1] if rest else "index"
        rel = f"{host}/{repo}/{sub}".rstrip("/") + "/" + name
    elif host == "github.com":
        rel = host + p.path.strip("/")
    else:
        rel = host + p.path.rstrip("/")
    rel = re.sub(r"[^\w./\-@]", "_", rel)
    if not os.path.splitext(rel)[1] and not rel.endswith(".js"):
        rel += ".js"
    return "Plugins/scripts/shared/" + rel


def scan_refs():
    refs = {}
    for f in glob.glob(os.path.join(PLUGIN_DIR, "*.lpx")):
        for line in open(f, encoding="utf-8", errors="replace"):
            if line.lstrip().startswith("#"):
                continue
            for m in re.finditer(r"https?://[^\s\"'`,()]+", line):
                refs.setdefault(m.group(0).rstrip(".,;"), set()).add(os.path.basename(f))
    return refs


def fetch(u, retries=4):
    # raw.githubusercontent.com 直连不通时退到 github.com 等效 raw 地址
    candidates = [u]
    p = urlparse(u)
    if p.netloc == "raw.githubusercontent.com":
        parts = p.path.strip("/").split("/")
        if len(parts) >= 6 and parts[2] == "refs":
            candidates.insert(0,
                f"https://github.com/{parts[0]}/{parts[1]}/raw/{parts[4]}/"
                + "/".join(parts[5:]))
        elif len(parts) >= 4:
            candidates.insert(0,
                f"https://github.com/{parts[0]}/{parts[1]}/raw/{parts[2]}/"
                + "/".join(parts[3:]))
    last = None
    for cand in candidates:
        for i in range(retries):
            req = urllib.request.Request(cand, headers={"User-Agent": LOON_UA, "Accept": "*/*",
                                                         "Accept-Encoding": "identity"})
            try:
                with urllib.request.urlopen(req, timeout=45, context=ctx) as r:
                    data = r.read()
                    if r.status == 200 and data:
                        return data
                    last = f"HTTP {r.status}"
            except ssl.SSLCertVerificationError:
                print(f"  警告：{cand} 证书校验失败，降级为不校验重试")
                try:
                    with urllib.request.urlopen(req, timeout=45, context=ctx_insecure) as r:
                        data = r.read()
                        if r.status == 200 and data:
                            return data
                        last = f"HTTP {r.status}"
                except Exception as e:  # noqa: BLE001
                    last = repr(e)
            except Exception as e:  # noqa: BLE001
                last = repr(e)
            time.sleep(1.2 * (i + 1))
    raise RuntimeError(f"{u}: {last}")


def main():
    update = "--update" in sys.argv
    args = [a for a in sys.argv[1:] if a != "--update"]
    if args:
        refs = json.load(open(args[0]))
    else:
        refs = scan_refs()
    targets = sorted(u for u in refs if is_mirrorable(u))
    print(f"待镜像 {len(targets)} 个 URL")
    os.makedirs(SCRIPT_DIR, exist_ok=True)

    # 与已有映射合并，保留历史条目
    mapping = {}
    if os.path.exists(MAPPING_PATH):
        try:
            mapping = json.load(open(MAPPING_PATH))
        except Exception:  # noqa: BLE001
            mapping = {}

    failed = []
    for i, u in enumerate(targets, 1):
        rel = mapping.get(u, {}).get("path") or local_name(u)
        dest = os.path.join(ROOT, rel)
        if os.path.isdir(dest):
            rel += ".index.js"
            dest = os.path.join(ROOT, rel)
        try:
            if os.path.exists(dest) and os.path.getsize(dest) > 0 and not update:
                data = open(dest, "rb").read()
            else:
                data = fetch(u)
                old = open(dest, "rb").read() if os.path.exists(dest) else None
                if old is None or hashlib.sha256(old).hexdigest() != hashlib.sha256(data).hexdigest():
                    os.makedirs(os.path.dirname(dest), exist_ok=True)
                    open(dest, "wb").write(data)
                    print(f"  {'更新' if old is not None else '新增'} {rel}")
            entry = {"path": rel, "bytes": len(data),
                     "sha256": hashlib.sha256(data).hexdigest()}
            if mapping.get(u, {}).get("rewrite_in"):
                entry["rewrite_in"] = mapping[u]["rewrite_in"]
            mapping[u] = entry
        except Exception as e:  # noqa: BLE001
            print("  FAIL", u[:90], e)
            failed.append(u)
        if i % 25 == 0 or i == len(targets):
            print(f"  [{i}/{len(targets)}] 映射共 {len(mapping)} 条，失败 {len(failed)}", flush=True)
        time.sleep(0.2)

    json.dump(mapping, open(MAPPING_PATH, "w"), ensure_ascii=False, indent=1)
    print(f"完成：映射共 {len(mapping)} 条，失败 {len(failed)}")
    if failed:
        print("失败列表:")
        for f in failed:
            print("  ", f)


if __name__ == "__main__":
    main()

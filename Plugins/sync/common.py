#!/usr/bin/env python3
"""同步脚本公共模块：抓取(带 app UA)、哈希、作者目录落位、清单读写。

sync_all.py 与旧脚本共用。*.shared.js 是本地适配版(汇总登记等)，
永不被同步覆盖，见 is_protected()。
"""
import hashlib, json, os, re, ssl, time, urllib.request
from urllib.parse import urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
RAW = "https://raw.githubusercontent.com/pangmf/Rules/master/"
LOON_UA = "Loon/1014 CFNetwork/3826 Darwin/24.0.0"
QX_UA = "Quantumult%20X/1.5.5 (iPhone; iOS 27.1)"
_ctx = ssl.create_default_context()

def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def fetch(url, ua=LOON_UA, retries=3, timeout=45):
    """带 app UA 抓取；raw.githubusercontent 直连失败退 github.com 等效地址。"""
    candidates = [url]
    p = urlparse(url)
    if p.netloc == "raw.githubusercontent.com":
        parts = p.path.strip("/").split("/")
        if len(parts) >= 6 and parts[2] == "refs":
            candidates.insert(0, f"https://github.com/{parts[0]}/{parts[1]}/raw/{parts[4]}/" + "/".join(parts[5:]))
        elif len(parts) >= 4:
            candidates.insert(0, f"https://github.com/{parts[0]}/{parts[1]}/raw/{parts[2]}/" + "/".join(parts[3:]))
    last = None
    for cand in candidates:
        for i in range(retries):
            req = urllib.request.Request(cand, headers={"User-Agent": ua, "Accept": "*/*", "Accept-Encoding": "identity"})
            try:
                with urllib.request.urlopen(req, timeout=timeout, context=_ctx) as r:
                    data = r.read()
                    if r.status == 200 and data:
                        return data
                    last = f"HTTP {r.status}"
            except Exception as e:  # noqa: BLE001
                last = repr(e)
            time.sleep(1.2 * (i + 1))
    raise RuntimeError(f"{url}: {last}")

_AUTHOR_HOSTS = {"ddgksf2013.top": "ddgksf2013", "kelee.one": "kelee",
                 "loon.103516.xyz": "loonlab", "loonlab.103516.xyz": "loonlab",
                 "rucu6.pages.dev": "RuCu6"}

def author_of(url):
    p = urlparse(url)
    parts = [x for x in p.path.strip("/").split("/") if x]
    if p.netloc in ("raw.githubusercontent.com", "github.com") and parts:
        return parts[0]
    if "jsforbaby" in p.netloc:
        return "jsforbaby"
    return _AUTHOR_HOSTS.get(p.netloc, p.netloc.split(".")[0])

def local_script_path(url, scope="shared"):
    """上游 URL -> Plugins/scripts/<scope>/<作者>/<文件名>（统一两级标准）。"""
    parts = [x for x in urlparse(url).path.strip("/").split("/") if x]
    name = parts[-1] if parts else "index"
    rel = re.sub(r"[^\w./\-@]", "_", f"{author_of(url)}/{name}")
    if not os.path.splitext(rel)[1]:
        rel += ".js"
    return f"Plugins/scripts/{scope}/" + rel

def is_protected(path):
    """本地适配版永不被同步覆盖。"""
    return path.endswith(".shared.js")

def load_manifest(name):
    with open(os.path.join(HERE, name), encoding="utf-8") as f:
        return json.load(f)

def save_manifest(name, data):
    with open(os.path.join(HERE, name), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")

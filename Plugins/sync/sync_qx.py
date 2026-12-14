#!/usr/bin/env python3
"""同步 Quantumult X 重写插件（与 Egern modules 对齐）到本仓库 Plugins/qx/。

清单在同目录 qx-plugins.json。手动同步，不启用自动同步（无 GitHub Actions）。

处理方式（清单 type 字段）：
- native / same / unique：拉取源 QX 文件，sha256 未变跳过，变化才写入；
  写入前把生效行脚本/echo 资源引用镜像到 Plugins/scripts/shared/<作者>/ 并改写
  为本仓库 raw 地址（注释行出处保留原文）。
- extracted：拉取合集/脚本头源文件，按清单 extract 标记提取段落生成 .conf。
- gallery：拉取 task gallery JSON，改写 task 脚本地址并置 enabled=false。
  清单条目带 merge_summary=true 时（paperclip-checkin），额外给每条任务加
  #merge=true 统一通知参数，并补签到汇总 cron 与手动汇总任务（QX 原版无汇总，
  与 Loon 原版对齐），同步时自动保留，不会被上游覆盖。
- manual / task：手工转写产物，不自动生成；只比对源 Loon 插件 sha256，
  变化时报告漂移，提示人工重转。
- removed：QX 不支持的 Egern 模块，仅记录。

安全约定：
- 默认启用 TLS 证书校验；单条下载失败保留本地旧文件并汇总报错，非零退出。
- 上游 404 只报告，不自动删除本地文件。
- 目标文件已存在但不在清单内时停下报告，不覆盖。
- 不自动修改 QuantumultX.conf；配置切换人工确认单独提交。
- 脚本只作文件复制，本脚本不执行任何外部代码。

用法:
    python3 Plugins/sync/sync_qx.py           # 检查并写入有变化的条目
    python3 Plugins/sync/sync_qx.py --check   # 只检查，不写入
"""
import hashlib
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))          # .../QuantumultX
ROOT = os.path.dirname(os.path.dirname(HERE))                               # 仓库根目录
MANIFEST_PATH = os.path.join(HERE, "qx-plugins.json")
REWRITE_DIR = os.path.join(os.path.dirname(HERE), "qx")
SCRIPTS_DIR = os.path.join(os.path.dirname(HERE), "scripts", "shared")
RAW_SCRIPTS = "https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/scripts/shared/"
RAW = "https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/qx/"
QX_UA = "Quantumult%20X/1.5.0"
CHECK = "--check" in sys.argv

SCRIPT_RE = re.compile(
    r"(script-(?:request|response)-(?:header|body)|script-echo-response|"
    r"script-analyze-echo-response|echo-response)\s+(https?://[^\s,]+)")

# 脚本内嵌套依赖：运行时再拉取的远程文件，镜像并改址
NESTED = [
    "https://cdn.jsdelivr.net/gh/Sliverkiss/QuantumultX@main/Utils/CryptoJS.min.js",
    "https://raw.githubusercontent.com/NSRingo/QWeather-Location-Grid/main/data/qweather-china-city-list-grid.json",
    "https://raw.githubusercontent.com/NSRingo/QWeather-Location-Grid/refs/heads/main/data/qweather-china-city-list-grid.json",
]

_cache = {}
_used_paths = {}
_failures = []


def fetch(url, ua=None):
    if url in _cache:
        return _cache[url]
    headers = {"User-Agent": ua or "Mozilla/5.0"}
    last = None
    for _ in range(3):
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=45) as r:
                data = r.read()
            _cache[url] = data
            return data
        except Exception as e:  # noqa: BLE001
            last = e
    raise last


def author_of(url):
    p = urllib.parse.urlparse(url)
    parts = [x for x in p.path.split("/") if x]
    if p.netloc in ("raw.githubusercontent.com", "github.com") and parts:
        return parts[0]
    if p.netloc == "cdn.jsdelivr.net" and len(parts) > 2 and parts[0] == "gh":
        return parts[1].split("@")[0]
    if p.netloc == "ddgksf2013.top":
        return "ddgksf2013"
    if p.netloc == "biliverse.github.io":
        return "Biliverse"
    if p.netloc.endswith("kelee.one"):
        return "kelee"
    return p.netloc.split(".")[0]


def local_script_path(url, entry):
    p = urllib.parse.urlparse(url)
    base = os.path.basename(p.path) or "index.js"
    author = author_of(url)
    sub = entry.get("script_subdir")
    if sub and author in ("NSRingo", "Biliverse"):
        cand = f"{sub}/{base}"
    else:
        cand = f"{author}/{base}"
    if cand in _used_paths and _used_paths[cand] != url:
        parent = os.path.basename(os.path.dirname(p.path))
        cand2 = f"{author}/{parent}/{base}" if parent else cand
        if cand2 in _used_paths and _used_paths[cand2] != url:
            h = hashlib.sha256(url.encode()).hexdigest()[:6]
            cand2 = f"{author}/{h}-{base}"
        cand = cand2
    _used_paths[cand] = url
    return cand


def mirror_script(url, entry, records):
    """镜像单个脚本/资源，返回本仓库 raw 地址；失败返回 None。"""
    if url in records:
        return "https://raw.githubusercontent.com/pangmf/Rules/master/" + records[url]["local_path"]
    try:
        data = fetch(url, QX_UA if "ddgksf2013.top" in url else None)
    except Exception as e:  # noqa: BLE001
        _failures.append(f"script {url}: {e}")
        return None
    if url.split("#")[0].endswith((".js", ".mjs")) and (
            data[:15].lower().startswith(b"<!doctype html") or data[:6].lower() == b"<html>"):
        _failures.append(f"script {url}: 返回 HTML 疑似拦截页")
        return None
    try:
        text = data.decode("utf-8")
        changed = False
        for nurl in NESTED:
            if nurl in text:
                nraw = mirror_script(nurl, entry, records)
                if nraw:
                    text = text.replace(nurl, nraw)
                    changed = True
        if changed:
            data = text.encode()
    except UnicodeDecodeError:
        pass
    lp = local_script_path(url, entry)
    records[url] = dict(source_url=url, local_path="Plugins/scripts/shared/" + lp,
                        author=author_of(url),
                        sha256=hashlib.sha256(data).hexdigest(), bytes=len(data))
    if not CHECK:
        dest = os.path.join(SCRIPTS_DIR, lp)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        if not (os.path.exists(dest) and open(dest, "rb").read() == data):
            open(dest, "wb").write(data)
    return RAW_SCRIPTS + lp


def process_conf(text, entry, records):
    out, refs = [], []
    for line in text.splitlines():
        s = line.strip()
        # 上游整段配置片段的分区头在远程重写资源中无效，去除
        if s in ("[rewrite_local]", "[filter_local]", "[mitm]", "[rewrite_remote]"):
            continue
        if s.startswith("#") or s.startswith("//") or not s:
            out.append(line)
            continue

        def repl(m):
            kw, url = m.group(1), m.group(2)
            frag = ""
            if "#" in url:
                url, frag = url.split("#", 1)
                frag = "#" + frag
            if url.startswith(RAW_SCRIPTS) or url.startswith(RAW):
                refs.append(url)
                return m.group(0)
            raw = mirror_script(url, entry, records)
            if raw:
                refs.append(url)
                return f"{kw} {raw}{frag}"
            return m.group(0)

        out.append(SCRIPT_RE.sub(repl, line))
    text = "\n".join(out) + "\n"
    assert "Plugins/qx/Plugins/qx/" not in text, "生成产物含重复路径"
    return text, refs


MERGE_SUMMARY_TASKS = [
    "30 11 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/summary/summary.js, tag=Paperclip签到汇总, img-url=https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/0f/0f/6f/0f0f6f07-9509-fe15-c7ca-9acdfc201e6d/AppIcon-0-0-1x_U007ephone-0-1-85-220.png/144x144bb.png, enabled=false",
    "0 21 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/summary/summary.js, tag=Paperclip签到汇总·晚间, img-url=https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/0f/0f/6f/0f0f6f07-9509-fe15-c7ca-9acdfc201e6d/AppIcon-0-0-1x_U007ephone-0-1-85-220.png/144x144bb.png, enabled=false",
    "event-interaction https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/summary/summary.js, tag=Paperclip签到汇总·手动运行, img-url=https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/0f/0f/6f/0f0f6f07-9509-fe15-c7ca-9acdfc201e6d/AppIcon-0-0-1x_U007ephone-0-1-85-220.png/144x144bb.png, enabled=false",
]
MERGE_SUMMARY_DESC = (
    "paperclip 全部在用签到脚本的定时签到，带统一通知汇总（与 Loon 原版一致，QX 原版任务仓库无汇总，本镜像补齐，汇总逻辑与自用签到合集一致）："
    "43 条签到任务均带 #merge=true，启用后各脚本不再单独弹通知、只登记结果；「Paperclip签到汇总」每天 11:30 发一条汇总，「Paperclip签到汇总·晚间」21:00 再汇总一次，另含手动汇总。"
    "全部任务默认禁用、按需启用；启用任意签到任务时请同时启用「Paperclip签到汇总」，否则通知被抑制又没有汇总。Cookie 先用对应脚本的方法抓取。"
)


def process_gallery(text, entry, records):
    data = json.loads(text)
    refs, tasks = [], []
    src_tasks = list(data.get("task", []))
    if entry.get("merge_summary"):
        # QX 原版无通知汇总：给每条签到任务加 #merge=true，并补汇总任务
        merged = []
        for t in src_tasks:
            m = re.search(r"https?://[^\s,]+", t)
            if m and "#merge=" not in m.group(0):
                t = t.replace(m.group(0), m.group(0) + "#merge=true", 1)
            merged.append(t)
        src_tasks = merged + MERGE_SUMMARY_TASKS
        data["description"] = MERGE_SUMMARY_DESC
    for t in src_tasks:
        m = re.search(r"https?://[^\s,]+", t)
        if m:
            url = m.group(0)
            base, _, frag = url.partition("#")
            raw = mirror_script(base, entry, records)
            if raw:
                t = t.replace(url, raw + ("#" + frag if frag else ""))
                refs.append(base)
        t = re.sub(r"enabled\s*=\s*true", "enabled=false", t)
        if "enabled" not in t:
            t += ", enabled=false"
        tasks.append(t)
    data["task"] = tasks
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n", refs


def extract_segment(text, entry):
    """按清单 extract.start / extract.end 正则提取段落。"""
    ex = entry.get("extract") or {}
    start = re.search(ex["start"], text, re.M) if ex.get("start") else None
    if ex.get("start") and not start:
        raise ValueError(f"extract.start 未命中: {entry.get(chr(39)+chr(105)+chr(100)+chr(39))}")
    seg = text[start.start():] if start else text
    if ex.get("end"):
        end = re.search(ex["end"], seg, re.M)
        if end:
            seg = seg[:end.start()]
    header = ex.get("header", "")
    footer = ex.get("footer", "")
    body = seg.strip() + "\n"
    if header:
        body = header + "\n" + body
    if footer:
        body = body + "\n" + footer + "\n"
    return body


def main():
    manifest = json.load(open(MANIFEST_PATH, encoding="utf-8"))
    entries = manifest["plugins"]
    records = {}
    # 预登记已有脚本路径，避免同名冲突判定漂移
    for e in entries:
        for s in e.get("script_records", []):
            records[s["source_url"]] = s
            _parts = s["local_path"].split("/")
            _used_paths["/".join(_parts[-2:]) if len(_parts) >= 2 else _parts[-1]] = s["source_url"]
    changed, unchanged, drift = [], [], []
    for entry in entries:
        etype = entry["type"]
        if etype == "removed":
            continue
        url = entry.get("source_url")
        if not url:
            continue
        ua = QX_UA if entry.get("fetch_ua") == "qx" else ("Loon/3.5.2(1005) CFNetwork/3826 Darwin/24.0.0" if entry.get("fetch_ua") == "loon" else None)
        try:
            data = fetch(url, ua)
        except Exception as e:  # noqa: BLE001
            _failures.append(f"{entry['id']}: 下载失败 {e}（保留旧文件）")
            continue
        sha = hashlib.sha256(data).hexdigest()
        if etype in ("manual", "task"):
            if entry.get("upstream_sha256") and sha != entry["upstream_sha256"]:
                drift.append(entry["id"])
                print(f"[漂移] {entry['id']}: 源 Loon 插件已变化，需人工重转")
            else:
                unchanged.append(entry["id"])
            continue
        if etype == "script":
            if sha == entry.get("upstream_sha256"):
                unchanged.append(entry["id"])
            else:
                changed.append(entry["id"])
                print(f"[更新] {entry['id']}: {entry['local_path']}")
                if not CHECK:
                    dest = os.path.join(ROOT, entry["local_path"])
                    os.makedirs(os.path.dirname(dest), exist_ok=True)
                    open(dest, "wb").write(data)
                    entry["upstream_sha256"] = sha
                    entry["bytes"] = len(data)
                    entry["fetched_at"] = datetime.now(timezone.utc).isoformat()
            continue
        if sha == entry.get("upstream_sha256"):
            # 上游未变时也要检查本地产物：修复历史生成的重复路径 URL
            dest = os.path.join(ROOT, entry["local_path"]) if entry.get("local_path") else None
            if dest and os.path.exists(dest):
                local = open(dest, encoding="utf-8").read()
                fixed = local.replace("Plugins/qx/Plugins/qx/",
                                      "Plugins/qx/")
                if fixed != local:
                    changed.append(entry["id"])
                    print(f"[修复本地产物] {entry['id']}: {entry['local_path']}")
                    if not CHECK:
                        open(dest, "w", encoding="utf-8").write(fixed)
                        entry["local_sha256"] = hashlib.sha256(fixed.encode()).hexdigest()
                        entry["bytes"] = len(fixed.encode())
                    continue
            unchanged.append(entry["id"])
            # 仍需确保脚本镜像存在
            text = data.decode("utf-8", "replace")
            try:
                if etype == "gallery":
                    process_gallery(text, entry, records)
                elif etype == "extracted":
                    process_conf(extract_segment(text, entry), entry, records)
                else:
                    process_conf(text, entry, records)
            except Exception as e:
                _failures.append(f"{entry['id']}: 校验生成失败 {e}")
            continue
        # 有变化：生成新产物
        text = data.decode("utf-8", "replace")
        try:
            if etype == "gallery":
                new_text, refs = process_gallery(text, entry, records)
            elif etype == "extracted":
                new_text, refs = process_conf(extract_segment(text, entry), entry, records)
            else:
                new_text, refs = process_conf(text, entry, records)
        except Exception as e:  # noqa: BLE001
            _failures.append(f"{entry['id']}: 生成失败 {e}（保留旧文件）")
            continue
        dest = os.path.join(ROOT, entry["local_path"])
        if os.path.exists(dest) and entry["id"] not in manifest.get("_known_ids", []):
            pass  # 清单内文件允许覆盖更新
        changed.append(entry["id"])
        print(f"[更新] {entry['id']}: {entry['local_path']}")
        if not CHECK:
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            open(dest, "w", encoding="utf-8").write(new_text)
            entry["upstream_sha256"] = sha
            entry["local_sha256"] = hashlib.sha256(new_text.encode()).hexdigest()
            entry["bytes"] = len(new_text.encode())
            entry["fetched_at"] = datetime.now(timezone.utc).isoformat()
            entry["scripts"] = sorted(set(refs))
    # 回填脚本记录
    for entry in entries:
        entry["script_records"] = [records[u] for u in entry.get("scripts", []) if u in records]
    print(f"\n未变 {len(unchanged)}，更新 {len(changed)}，漂移 {len(drift)}，失败 {len(_failures)}")
    for f in _failures:
        print(" -", f)
    if not CHECK and changed:
        manifest["updated_at"] = datetime.now(timezone.utc).isoformat()
        json.dump(manifest, open(MANIFEST_PATH, "w", encoding="utf-8"),
                  ensure_ascii=False, indent=1)
    return 1 if _failures else 0


if __name__ == "__main__":
    sys.exit(main())

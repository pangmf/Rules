#!/usr/bin/env python3
"""
同步 loonlab.103516.xyz 的 Loon 插件到本仓库 Plugins/loon/。

适配自 harmonizr/loon-plugins 的 sync.py，目录结构改为 pangmf/Rules 的
Loon/Plugin + Plugins/scripts。相对上游的修正：每轮都下载上游插件并比对
sha256，只在上游确有变化时才写入（上游版只下载本地不存在的文件，
上游更新拉不下来）；本地已改写脚本引用的文件在上游未变时不会被覆盖。
首次运行基线：旧 manifest 里的 sha256 是 harmonizr 改写后版本的校验值，
不是上游原始插件的，不能拿来比对。没有 upstream_sha256 记录时，
只登记基线、不覆盖本地文件，除非索引里的插件日期比清单记录更新
（说明上游确实发布了新版）或使用 --force。

用法（仓库根目录或任意目录均可）:
    python3 Plugins/sync/sync.py            # 同步（默认）
    python3 Plugins/sync/sync.py --force    # 全量写入上游版本（之后需跑 localize + rewrite）
    python3 Plugins/sync/sync.py --check    # 只检查上游是否有更新，不写入

要点:
    源站 loon.103516.xyz 对普通浏览器/curl 会把请求 302 跳到 Telegram，
    只认 Loon 客户端的 UA（Loon/x.x.x CFNetwork/...），脚本已带上。
    同步后依次运行 localize.py、rewrite.py，把脚本引用改指本仓库。
"""
import hashlib
import json
import os
import random
import ssl
import sys
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))          # .../Loon
PLUGIN_DIR = os.path.join(os.path.dirname(HERE), "loon")
INDEX_URLS = {
    "plugins.all.json": "https://loonlab.103516.xyz/Plugin/plugins.all.json",
    "plugins.json": "https://loonlab.103516.xyz/Plugin/plugins.json",
}
PLUGIN_URL = "https://loon.103516.xyz/Plugin/{}"
# 已删除插件墓碑：上游索引仍含时也不复活（Pan 已决定删除）
DELETED = {"Loopback.lpx", "WeiBo_ddgksf2013.lpx"}
REFERER = "https://loonlab.103516.xyz/Plugin/"
UA = "Loon/3.5.2(1005) CFNetwork/3826 Darwin/24.0.0"

_ctx = ssl.create_default_context()
_ctx.check_hostname = False
_ctx.verify_mode = ssl.CERT_NONE


def http_get(url, retries=4, referer=REFERER):
    """带重试的 GET，返回 bytes。"""
    last = None
    for i in range(retries):
        headers = {"User-Agent": UA, "Accept": "*/*", "Accept-Encoding": "identity"}
        if referer:
            headers["Referer"] = referer
        try:
            with urllib.request.urlopen(
                urllib.request.Request(url, headers=headers), timeout=40, context=_ctx
            ) as r:
                data = r.read()
                if r.status == 200 and data:
                    return data
                last = "HTTP %s" % r.status
        except Exception as e:  # noqa: BLE001
            last = repr(e)
        time.sleep(1.5 * (i + 1) + random.random())
    raise RuntimeError("%s: %s" % (url, last))


def sha256(b):
    return hashlib.sha256(b).hexdigest()


def main():
    force = "--force" in sys.argv
    check_only = "--check" in sys.argv

    # 1. 拿上游索引
    indexes = {}
    for name, url in INDEX_URLS.items():
        raw = http_get(url)
        indexes[name] = raw
        if not check_only:
            open(os.path.join(HERE, name), "wb").write(raw)
    all_meta = json.loads(indexes["plugins.all.json"])
    plugins = all_meta.get("plugins", [])

    # 2. 本地清单里记录的上游 sha256 与插件日期。
    # 注意：旧 manifest 的 sha256 字段是 harmonizr 改写后版本的校验值，
    # 不是上游原始插件的，绝不能用作比对基线，故只认 upstream_sha256。
    manifest_path = os.path.join(HERE, "manifest.json")
    old = {}
    if os.path.exists(manifest_path):
        try:
            for p in json.load(open(manifest_path))["plugins"]:
                old[p.get("filename")] = {
                    "upstream_sha256": p.get("upstream_sha256"),
                    "date": p.get("date"),
                }
        except Exception:  # noqa: BLE001
            pass

    os.makedirs(PLUGIN_DIR, exist_ok=True)
    print("上游索引更新于 %s，共 %d 个插件" % (all_meta.get("last_updated"), len(plugins)))

    added, updated, same, baseline, failed, manifest = [], [], [], [], [], []
    for i, p in enumerate(plugins, 1):
        fn = p.get("filename") or os.path.basename(p["url"])
        if fn in DELETED:
            print("  跳过已删除插件（墓碑）: %s" % fn)
            continue
        dest = os.path.join(PLUGIN_DIR, fn)
        entry = dict(p)
        entry["local_path"] = "Plugins/loon/" + fn
        try:
            body = http_get(p.get("url") or PLUGIN_URL.format(fn))
            digest = sha256(body)
            prev = old.get(fn) or {}
            prev_sha = prev.get("upstream_sha256")
            if not os.path.exists(dest):
                state = "added"
            elif force:
                state = "updated"
            elif prev_sha:
                state = "same" if prev_sha == digest else "updated"
            elif (p.get("date") or "") > (prev.get("date") or ""):
                # 无上游校验基线，但索引日期比清单记录新：上游确有新版
                state = "updated"
            else:
                # 首次运行登记基线：不覆盖本地已改写引用的文件
                state = "baseline"
            if state in ("added", "updated") and not check_only:
                open(dest, "wb").write(body)
            {"added": added, "updated": updated, "same": same,
             "baseline": baseline}[state].append(fn)
            if not body.startswith(b"#!name"):
                print("  ! %s 不是 Loon 插件格式（可能被反爬页替换）" % fn)
            entry["bytes"] = len(body)
            entry["upstream_sha256"] = digest
        except Exception as e:  # noqa: BLE001
            print("  FAIL %s: %s" % (fn, e))
            entry["error"] = str(e)
            if (old.get(fn) or {}).get("upstream_sha256"):
                entry["upstream_sha256"] = old[fn]["upstream_sha256"]
            failed.append(fn)
        manifest.append(entry)
        if i % 20 == 0 or i == len(plugins):
            print("  [%d/%d] 新增 %d / 更新 %d / 未变 %d / 登记基线 %d / 失败 %d"
                  % (i, len(plugins), len(added), len(updated), len(same),
                     len(baseline), len(failed)), flush=True)
        time.sleep(0.25)

    if check_only:
        print("check 模式：上游有变化 -> %s（待登记基线 %d 个）"
              % (bool(added or updated or failed), len(baseline)))
        return

    manifest.sort(key=lambda x: x.get("filename", "").lower())
    json.dump(
        {
            "source": "https://loonlab.103516.xyz/Plugin/",
            "last_updated": all_meta.get("last_updated"),
            "synced_at": time.strftime("%Y-%m-%d %H:%M:%S"),
            "count": len(manifest),
            "plugins": manifest,
        },
        open(manifest_path, "w"),
        ensure_ascii=False,
        indent=2,
    )
    print("完成：新增 %s，更新 %s，未变 %d，登记基线 %d，失败 %d"
          % (added or "无", updated or "无", len(same), len(baseline), len(failed)))
    if added or updated:
        print("插件有变化，接着运行: python3 Plugins/sync/localize.py && python3 Plugins/sync/rewrite.py")
    if failed:
        print("失败列表:", failed)
        sys.exit(1)


if __name__ == "__main__":
    main()

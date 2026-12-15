#!/usr/bin/env python3
"""同步 Valiumlove/MultiClientProxyCore 分流规则镜像（与插件同步脚本分离）。

用法: python3 Rules/sync_rules.py
原则: 拉取失败/404/空文件保留旧镜像不覆盖，上游删库或归档不影响本仓库使用；
      内容变化才更新文件与 manifest 校验值。退出码 0 成功（含部分失败保留旧版）。
"""
import hashlib, json, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "Rules" / "manifest.json"

def main() -> int:
    d = json.loads(MANIFEST.read_text())
    updated = kept = failed = 0
    for e in d["rules"]:
        req = urllib.request.Request(e["source_url"], headers={"User-Agent": "Loon/3.5.3"})
        try:
            data = urllib.request.urlopen(req, timeout=30).read()
        except Exception as ex:
            print(f"FAIL {e['local_path']}: {ex}（保留旧镜像）"); failed += 1; continue
        if len(data) < 10:
            print(f"EMPTY {e['local_path']}（保留旧镜像）"); failed += 1; continue
        sha = hashlib.sha256(data).hexdigest()
        if sha == e["sha256"]:
            kept += 1; continue
        p = ROOT / e["local_path"]; p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data); e["sha256"] = sha; e["bytes"] = len(data); updated += 1
        print(f"UPDATE {e['local_path']}")
    MANIFEST.write_text(json.dumps(d, ensure_ascii=False, indent=1))
    print(f"done: updated={updated} unchanged={kept} failed-kept-old={failed}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())

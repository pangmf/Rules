#!/usr/bin/env python3
"""Generate Plugins/README.md grouped by each client's native modules.

Data source: Plugins/registry/plugins.json (kind == native; Egern
exclusive counts as Egern native) cross-checked against the actual
files in Plugins/{loon,qx,egern/module,surge,reka,scripting}.
Descriptions are taken from the previous README rows when available,
else from the plugin file header (#!desc / yaml description).
Run from repo root: python3 Plugins/sync/gen_readme_by_client.py
"""
import json
import re
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
README = ROOT / "Plugins" / "README.md"
RAW = "https://raw.githubusercontent.com/pangmf/Rules/master/"
sys.path.insert(0, str(Path(__file__).parent))
from sort_readme import app_name, pinyin_key  # noqa: E402


def old_descriptions():
    """name -> 用途简述 from the current README table rows."""
    desc = {}
    if README.exists():
        for line in README.read_text(encoding="utf-8").splitlines():
            if line.startswith("| ") and "导入" in line:
                cells = [c.strip() for c in line.strip().strip("|").split("|")]
                if len(cells) >= 2 and cells[0] not in ("名称",):
                    desc.setdefault(cells[0], cells[1])
    return desc


def header_desc(path):
    p = ROOT / path
    if not p.exists():
        return ""
    text = p.read_text(encoding="utf-8", errors="ignore")[:4000]
    m = re.search(r"^#!desc\s*=\s*(.+)$", text, re.M)
    if m:
        return m.group(1).strip()
    m = re.search(r"^description:\s*\|?\s*\n?\s*(.+)$", text, re.M)
    if m:
        return m.group(1).strip().lstrip("•· ").strip()
    m = re.search(r"^\s+description:\s*(.+)$", text, re.M)
    if m:
        return m.group(1).strip()
    return ""


def clean(s, limit=90):
    s = re.sub(r"\s+", " ", (s or "")).replace("|", "｜").strip()
    return s if len(s) <= limit else s[:limit] + "…"


def sort_key(row):
    name = row[0]
    app = app_name(name)
    key = pinyin_key(app)
    rank = 0 if key[:1].isdigit() else 1
    return (rank, key, name)


def import_link(client, name, path):
    raw = RAW + path
    if client == "loon":
        return f"[导入](https://www.nsloon.com/openloon/import?plugin={raw})"
    if client == "qx" and path.endswith(".json"):
        # QX 任务 gallery 订阅
        content = quote(json.dumps([raw], ensure_ascii=False), safe='')
        return ("[导入](https://quantumult.app/x/open-app/ui"
                f"?module=gallery&action=add&content={content})")
    if client == "qx":
        payload = json.dumps(
            {"rewrite_remote": [f"{raw}, tag={name}, enabled=false"]},
            ensure_ascii=False)
        return ("[导入](https://quantumult.app/x/open-app/add-resource"
                f"?remote-resource={quote(payload, safe='')})")
    if client == "egern":
        return (f"[导入](https://egernapp.com/modules/new"
                f"?name={quote(name, safe='')}&url={raw})")
    return f"[raw]({raw})"


def main():
    registry = json.loads(
        (ROOT / "Plugins/registry/plugins.json").read_text(encoding="utf-8"))
    items = registry["plugins"]
    desc_old = old_descriptions()

    def rows_for(client, kinds=("native",)):
        rows = []
        for it in items:
            entry = it.get(client) or {}
            if entry.get("kind") in kinds and entry.get("path"):
                name = it["name"]
                desc = desc_old.get(name) or header_desc(entry["path"])
                source = entry.get("source_url") or "—"
                rows.append((name, clean(desc),
                             import_link(client, name, entry["path"]),
                             source))
        return sorted(rows, key=sort_key)

    loon = rows_for("loon")
    qx = rows_for("qx")
    # QX 旧版中国移动（原生格式、Pan 明确保留，未登记在 registry 路径里）
    qx.append(("中国移动（旧版）",
               clean(header_desc("Plugins/qx/ChinaMobile.conf")
                     + "；与 cmcc-ad-clean 并存，勿同时启用"),
               import_link("qx", "中国移动（旧版）",
                           "Plugins/qx/ChinaMobile.conf"), "—"))
    qx = sorted(qx, key=sort_key)
    egern = rows_for("egern", kinds=("native", "exclusive"))
    # Egern 独占项 registry 名称是文件名，换成模块内名称
    egern = [({"Almanac.yaml": "岁时黄历", "ChinaMobile.yaml": "中国移动",
               "Oil_Widget.yaml": "油价"}.get(n, n), d, i, s)
             for n, d, i, s in egern]
    egern = sorted(egern, key=sort_key)
    surge = rows_for("surge")

    reka = []
    for f in sorted((ROOT / "Plugins/reka").glob("*.rkmod")):
        path = f"Plugins/reka/{f.name}"
        text = f.read_text(encoding="utf-8", errors="ignore")
        name = (re.search(r"^\s+name:\s*(.+)$", text, re.M) or [None, f.stem])[1].strip()
        reka.append((name, clean(header_desc(path)),
                     import_link("reka", name, path), "—（自制）"))
    scripting = []
    for d in sorted((ROOT / "Plugins/scripting").iterdir()):
        meta_file = d / "script.json"
        if d.is_dir() and meta_file.exists():
            meta = json.loads(meta_file.read_text(encoding="utf-8"))
            link = (f"[目录](https://github.com/pangmf/Rules/tree/master"
                    f"/Plugins/scripting/{d.name})")
            scripting.append((meta.get("name", d.name),
                              clean(meta.get("description", "")), link,
                              "—（自制）"))

    counts = {"loon": len(loon), "qx": len(qx), "egern": len(egern),
              "surge": len(surge), "reka": len(reka),
              "scripting": len(scripting)}
    # 与实际文件数对齐核对
    file_counts = {
        "loon": len(list((ROOT / "Plugins/loon").glob("*"))),
        "qx": len(list((ROOT / "Plugins/qx").glob("*"))),
        "egern": len(list((ROOT / "Plugins/egern/module").glob("*"))),
        "surge": len(list((ROOT / "Plugins/surge").glob("*"))),
        "reka": len(list((ROOT / "Plugins/reka").glob("*"))),
    }
    print("rows", counts, "files", file_counts)

    def table(rows):
        out = ["| 名称 | 用途简述 | 导入 | 源地址 |", "|---|---|---|---|"]
        out += [f"| {n} | {d} | {i} | {s} |" for n, d, i, s in rows]
        return "\n".join(out)

    md = f"""# 插件列表（Plugins/）

仅个人自用，禁止一切网络分发。

按各端原生模块分组，只列该端原生版（registry `kind: native`，Egern 独占项算 Egern 原生）。注册表见 `registry/plugins.json`，同步工具见 `sync/README.md`。本文件由 `python3 Plugins/sync/gen_readme_by_client.py` 生成，增删插件后重跑。

## 导入说明

- Loon / Quantumult X / Egern 为一键导入链接（在 iOS 设备上点开）；Surge / Reka 为 raw 地址，复制到对应 App 添加模块
- QX 重写导入后默认禁用，按需启用；QX 只保留原生版，转写版已删除
- 同 App 多版本二选一，不要同时开启

## 总览

注册表共 {len(items)} 条。各端原生：Loon {counts['loon']} / Quantumult X {counts['qx']} / Egern {counts['egern']} / Surge {counts['surge']} / Reka {counts['reka']} / Scripting {counts['scripting']}。

## Loon 原生（{counts['loon']}）

`Plugins/loon/` 共 {file_counts['loon']} 个文件，另有 2 个转写版（拼多多打卡、蔚来）不在本节。

{table(loon)}

## Quantumult X 原生（{counts['qx']}）

`Plugins/qx/` 共 {file_counts['qx']} 个文件：本节 {counts['qx']} 个原生重写（含旧版中国移动，Pan 明确保留），另有 YouTube 任务 gallery `YouTube_CN.json` 1 个。

{table(qx)}

## Egern 原生（{counts['egern']}）

只列 Egern 原生 module；其余插件 Egern 引用 Loon .lpx 版，见 Loon 节。`Plugins/egern/module/` 共 {file_counts['egern']} 个文件（BiliBili ADBlock Workers/非 Workers 两版并存，计 1 条）；widget 脚本在 `Plugins/egern/widget/`（Almanac、ChinaMobile、NetWork、Oil_Widget）。

{table(egern)}

## Surge 原生（{counts['surge']}）

{table(surge)}

## Reka 原生（{counts['reka']}）

Reka 其余模块引用 Surge/Loon 版，清单见 `Reka/Modules.json`。

{table(reka)}

## Scripting（{counts['scripting']}）

下载 `.scripting` 包用 Scripting 打开导入，或建项目放入目录内文件，详见各目录 README。

{table(scripting)}

## 维护说明

- 新增上游先登记 `registry/sync-queue.md`，审计后同步入库，默认不进主配置
- 同步纯手动，命令见 `sync/README.md`
- 同 App 多版本以作者名后缀区分，两版并存、勿同时启用
- 本文件按端原生分组、节内按 App 首字母（拼音）A–Z 排序，由 `Plugins/sync/gen_readme_by_client.py` 生成，不要手改表格
"""
    README.write_text(md, encoding="utf-8")
    print("written", README, len(md.splitlines()), "lines")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Generate Plugins/README.md grouped by each client's native modules.

Data source: Plugins/registry/plugins.json (kind == native; Egern
exclusive counts as Egern native) cross-checked against the actual
files in Plugins/{loon,qx,egern/module,surge}.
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
    if p.is_dir():
        sj = p / "script.json"
        if sj.exists():
            return json.loads(sj.read_text(encoding="utf-8")).get(
                "localizedDescriptions", {}).get("zh", "")
        return ""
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
    if client == "scripting":
        pkg = path.rstrip("/").rsplit("/", 1)[-1]
        zip_url = ("https://www.imarkr.com/api/github/download/"
                   f"pangmf/Rules/Plugins/scripting/{pkg}.zip?branch=master")
        return (f"[导入](scripting://import_scripts"
                f"?urls={quote(json.dumps([zip_url]), safe='')})")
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
                display = {"Almanac.yaml": "岁时黄历", "Oil_Widget.yaml": "今日油价",
                           "ChinaMobile.yaml": "中国移动"}.get(name, name)
                desc = (header_desc(entry["path"]) if name == "ChinaMobile.yaml"
                        else desc_old.get(display) or header_desc(entry["path"]))
                source = entry.get("source_url") or "—"
                rows.append((name, clean(desc),
                             import_link(client, name, entry["path"]),
                             source))
        return sorted(rows, key=sort_key)

    loon = rows_for("loon")
    qx = rows_for("qx")
    qx = sorted(qx, key=sort_key)
    egern = rows_for("egern", kinds=("native", "exclusive"))
    # Egern 独占项 registry 名称是文件名，换成模块内名称
    egern = [({"Almanac.yaml": "岁时黄历", "ChinaMobile.yaml": "中国移动",
               "Oil_Widget.yaml": "油价"}.get(n, n), d, i, s)
             for n, d, i, s in egern]
    egern = sorted(egern, key=sort_key)
    surge = rows_for("surge")
    scripting = rows_for("scripting")
    scripting = [({"Almanac.yaml": "岁时黄历", "Oil_Widget.yaml": "今日油价"}.get(n, n), d, i, s) for n, d, i, s in scripting]
    scripting = sorted(scripting, key=sort_key)
    reka = rows_for("reka")
    reka = [({"Almanac.yaml": "岁时黄历", "Oil_Widget.yaml": "今日油价"}.get(n, n), d, i, s) for n, d, i, s in reka]
    reka = sorted(reka, key=sort_key)

    counts = {"loon": len(loon), "qx": len(qx), "egern": len(egern),
              "surge": len(surge), "scripting": len(scripting), "reka": len(reka)}
    # 与实际文件数对齐核对
    file_counts = {
        "loon": len(list((ROOT / "Plugins/loon").glob("*"))),
        "qx": len(list((ROOT / "Plugins/qx").glob("*"))),
        "egern": len(list((ROOT / "Plugins/egern/module").glob("*"))),
        "surge": len(list((ROOT / "Plugins/surge").glob("*"))),
        "scripting": len([d for d in (ROOT / "Plugins/scripting").glob("*")
                          if d.is_dir()]) if (ROOT / "Plugins/scripting").exists() else 0,
        "reka": len(list((ROOT / "Plugins/reka").glob("*.rkmod"))) if (ROOT / "Plugins/reka").exists() else 0,
    }
    loon_converted = [it["name"] for it in items
                      if (it.get("loon") or {}).get("kind") == "converted"]
    print("rows", counts, "files", file_counts)

    def table(rows):
        out = ["| 名称 | 用途简述 | 导入 | 源地址 |", "|---|---|---|---|"]
        out += [f"| {n} | {d} | {i} | {s} |" for n, d, i, s in rows]
        return "\n".join(out)

    md = f"""# 插件列表（Plugins/）

仅个人自用，禁止一切网络分发。

按各端原生模块分组，只列该端原生版（registry `kind: native`，Egern 独占项算 Egern 原生）。注册表见 `registry/plugins.json`，同步工具见 `sync/README.md`。本文件由 `python3 Plugins/sync/gen_readme_by_client.py` 生成，增删插件后重跑。

## 导入说明

- Loon / Quantumult X / Egern / Scripting 为一键导入链接（在 iOS 设备上点开）；Surge 为 raw 地址，复制到对应 App 添加模块
- QX 重写导入后默认禁用，按需启用；QX 只保留原生版，转写版已删除
- 同 App 多版本二选一，不要同时开启

## 总览

注册表共 {len(items)} 条。各端原生：Loon {counts['loon']} / Quantumult X {counts['qx']} / Egern {counts['egern']} / Surge {counts['surge']} / Scripting {counts['scripting']} / Reka {counts['reka']}。

## Loon 原生（{counts['loon']}）

`Plugins/loon/` 共 {file_counts['loon']} 个文件，另有 {len(loon_converted)} 个转写版（{'、'.join(loon_converted)}）不在本节。

{table(loon)}

## Quantumult X 原生（{counts['qx']}）

`Plugins/qx/` 共 {file_counts['qx']} 个文件，均为原生重写（同 App 去重后只留选定版）。

{table(qx)}

## Egern 原生（{counts['egern']}）

只列 Egern 原生 module；其余插件 Egern 引用 Loon .lpx 版，见 Loon 节。`Plugins/egern/module/` 共 {file_counts['egern']} 个文件；widget 脚本在 `Plugins/egern/widget/`（Almanac、ChinaMobile、NetWork、Oil_Widget）。

{table(egern)}

## Surge 原生（{counts['surge']}）

{table(surge)}

## Scripting 原生（{counts['scripting']}）

Scripting 组件包在 `Plugins/scripting/<组件>/`，导入链接经 imarkr 把本仓库子目录打包成 zip；更新在 Scripting 里重新加载，不要重新导入。
`Plugins/scripting/` 共 {file_counts['scripting']} 个组件。

{table(scripting)}

## Reka 原生（{counts['reka']}）

Reka 原生模块（.rkmod）在 `Plugins/reka/`，Home 面板液态玻璃（系统 frost/well 材质）；导入为 raw 地址，复制到 Reka 添加模块。`Plugins/reka/` 共 {file_counts['reka']} 个文件。

{table(reka)}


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

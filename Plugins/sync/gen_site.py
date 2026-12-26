#!/usr/bin/env python3
"""Generate site-data.json for the GitHub Pages module site (index.html).

Data source: Plugins/registry/plugins.json (kind == native; Egern
exclusive counts as Egern native) plus Plugins/reka/*.rkmod and
Plugins/scripting/*/script.json, cross-checked against actual files.
Descriptions/icons come from the plugin file headers, falling back to
Plugins/README.md rows. Import URLs match gen_readme_by_client.py.
Run from repo root after any plugin add/remove/sync:
    python3 Plugins/sync/gen_site.py
"""
import json
import re
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
RAW = "https://raw.githubusercontent.com/pangmf/Rules/master/"
sys.path.insert(0, str(Path(__file__).parent))
from gen_readme_by_client import clean, header_desc, old_descriptions, sort_key  # noqa: E402

CLIENTS = ["loon", "qx", "egern", "surge", "reka", "scripting"]
CATEGORY_MAP = {
    "去广告": "去广告", "签到": "签到", "Cookie": "签到",
    "解锁会员": "解锁会员", "功能增强": "功能增强", "工具": "工具",
    "开发工具": "工具", "定时任务": "签到", "节点": "工具",
    "检测": "工具", "IP": "工具",
}


def header_field(path, field):
    p = ROOT / path
    if not p.is_file():
        return ""
    text = p.read_text(encoding="utf-8", errors="ignore")[:4000]
    m = re.search(rf"^#!{field}\s*=\s*(\S+)", text, re.M)
    if m:
        return m.group(1).strip()
    m = re.search(rf"^\s*{field}:\s*\"?([^\"\s]+)\"?\s*$", text, re.M)
    return m.group(1).strip() if m else ""


def import_url(client, name, path):
    raw = RAW + path
    if client == "loon":
        return f"https://www.nsloon.com/openloon/import?plugin={raw}"
    if client == "qx" and path.endswith(".json"):
        content = quote(json.dumps([raw], ensure_ascii=False), safe="")
        return ("https://quantumult.app/x/open-app/ui"
                f"?module=gallery&action=add&content={content}")
    if client == "qx":
        payload = json.dumps(
            {"rewrite_remote": [f"{raw}, tag={name}, enabled=false"]},
            ensure_ascii=False)
        return ("https://quantumult.app/x/open-app/add-resource"
                f"?remote-resource={quote(payload, safe='')}")
    if client == "egern":
        return (f"https://egernapp.com/modules/new"
                f"?name={quote(name, safe='')}&url={raw}")
    if client == "scripting":
        return f"https://github.com/pangmf/Rules/tree/master/{path}"
    return raw


def category_of(item, path):
    for cat in item.get("category") or []:
        if cat in CATEGORY_MAP:
            return CATEGORY_MAP[cat]
    tag = ""
    p = ROOT / path
    if p.exists():
        m = re.search(r"^#!(?:tag|category)\s*=\s*(.+)$",
                      p.read_text(encoding="utf-8", errors="ignore")[:2000],
                      re.M)
        tag = m.group(1) if m else ""
    for part in re.split(r"[,，/]", tag):
        if part.strip() in CATEGORY_MAP:
            return CATEGORY_MAP[part.strip()]
    return "其他"


def author_of(item, path):
    author = re.sub(r"\[https?://[^\]]*\]", "", item.get("author") or "")
    author = author.strip(" ,")
    return author or header_field(path, "author")


def main():
    registry = json.loads(
        (ROOT / "Plugins/registry/plugins.json").read_text(encoding="utf-8"))
    items = registry["plugins"]
    desc_old = old_descriptions()
    modules = []

    def add(client, name, desc, author, category, path, source):
        modules.append({
            "client": client, "name": name, "desc": clean(desc, 140),
            "author": author, "category": category,
            "icon": (lambda v: v if v.startswith("http") else "")(header_field(path, "icon")),
            "path": path, "raw": RAW + path if not path.endswith("/") else "",
            "import": import_url(client, name, path.rstrip("/")),
            "source": source if source and source != "—" else "",
            "_sort": sort_key((name,))[1],
        })

    for client in ["loon", "qx", "egern", "surge"]:
        kinds = ("native", "exclusive") if client == "egern" else ("native",)
        for it in items:
            entry = it.get(client) or {}
            if entry.get("kind") in kinds and entry.get("path"):
                name = it["name"]
                if client == "egern":
                    name = {"Almanac.yaml": "岁时黄历",
                            "ChinaMobile.yaml": "中国移动",
                            "Oil_Widget.yaml": "油价"}.get(name, name)
                add(client, name,
                    desc_old.get(it["name"]) or header_desc(entry["path"]),
                    author_of(it, entry["path"]),
                    category_of(it, entry["path"]),
                    entry["path"], entry.get("source_url"))

    # QX 旧版中国移动（Pan 明确保留，未登记 registry 路径）
    add("qx", "中国移动（旧版）",
        header_desc("Plugins/qx/ChinaMobile.conf")
        + "；与 cmcc-ad-clean 并存，勿同时启用",
        "", "去广告", "Plugins/qx/ChinaMobile.conf", "")

    for f in sorted((ROOT / "Plugins/reka").glob("*.rkmod")):
        path = f"Plugins/reka/{f.name}"
        text = f.read_text(encoding="utf-8", errors="ignore")
        m = re.search(r"^\s+name:\s*(.+)$", text, re.M)
        add("reka", m.group(1).strip() if m else f.stem,
            header_desc(path), "pangmf", "功能增强", path, "")

    for d in sorted((ROOT / "Plugins/scripting").iterdir()):
        meta_file = d / "script.json"
        if d.is_dir() and meta_file.exists():
            meta = json.loads(meta_file.read_text(encoding="utf-8"))
            add("scripting", meta.get("name", d.name),
                meta.get("description", ""), "pangmf", "功能增强",
                f"Plugins/scripting/{d.name}", "")

    missing = [m["path"] for m in modules
               if m["client"] != "scripting" and not (ROOT / m["path"]).exists()]
    if missing:
        sys.exit(f"missing files: {missing}")

    order = {c: i for i, c in enumerate(CLIENTS)}
    modules.sort(key=lambda m: (order[m["client"]], m["_sort"], m["name"]))
    for m in modules:
        del m["_sort"]

    counts = {c: sum(1 for m in modules if m["client"] == c) for c in CLIENTS}
    data = {"total": len(modules), "registry": len(items),
            "counts": counts, "modules": modules}
    out = ROOT / "site-data.json"
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n",
                   encoding="utf-8")
    print("written", out, "total", len(modules), counts)


if __name__ == "__main__":
    main()

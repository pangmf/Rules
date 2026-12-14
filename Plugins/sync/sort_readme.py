#!/usr/bin/env python3
"""Sort Plugins/README.md plugin tables in place.

Rule (Pan, 2026-12-14): keep the tag groups; inside each group sort by
App name, and plugins for the same App sit next to each other ordered by
upstream update time, newest first.

- App name: the README display name with the parenthetical filename
  disambiguation removed, then trailing descriptor suffixes stripped
  (去广告 / 净化 / 会员解锁 / 会员 / VIP / Pro / 功能增强 / 助手功能增强 /
  App <version>), plus the explicit alias table below for variants whose
  display name does not contain the App name. Prefix containment alone
  does NOT merge Apps (京东外卖 != 京东, 爱奇艺体育 != 爱奇艺,
  百度地图/文库/网盘/贴吧 are separate Apps).
- Name order: Unicode codepoint order of the App name, case-insensitive
  (the order the list already used: digits/English first, then Chinese).
- Upstream update time: the `#!date` header of the plugin file the row
  links to (Loon .lpx preferred, else QX .conf). Rows without a date
  sort after dated rows of the same App; ties keep the previous order.
- New plugins: add the row anywhere inside its tag group, then run
  `python3 Plugins/sync/sort_readme.py` from the repo root.
"""
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
README = ROOT / "Plugins" / "README.md"

# Display-name variants that belong to an App whose name they do not start with.
ALIASES = {
    "Hey京东！": "京东",
    "XCameraAD": "今日水印相机",
    "微博助手功能增强": "微博",
    "Google区域搜索重定向": "Google",
    "美团App 12.67.403": "美团",
    " iRingo: 🌤 WeatherKit": "iRingo:WeatherKit",
}

SUFFIXES = ["助手功能增强", "会员解锁", "去广告", "功能增强", "净化", "会员", "VIP", "Pro"]


def app_name(display: str) -> str:
    name = re.sub(r"（[^）]*\.lpx）$", "", display).strip()
    if name in ALIASES:
        return ALIASES[name]
    changed = True
    while changed:
        changed = False
        for suf in SUFFIXES:
            if name.endswith(suf) and len(name) > len(suf):
                name = name[: -len(suf)].strip()
                changed = True
    return ALIASES.get(name, name)


def parse_date(raw: str):
    raw = raw.strip()
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y-%m-%d", "%Y.%m.%d"):
        try:
            return datetime.strptime(raw, fmt)
        except ValueError:
            continue
    return None


def row_date(row: str):
    # Prefer the Loon plugin file, fall back to QX conf / Egern module.
    for pat in (r"Plugins/loon/([^)\s]+\.lpx)", r"Plugins/qx/([^)\s]+\.conf)",
                r"Plugins/egern/module/([^)\s]+\.ya?ml)"):
        m = re.search(pat, row)
        if not m:
            continue
        sub = {"lpx": "loon", "conf": "qx"}.get(m.group(1).rsplit(".", 1)[-1], "egern/module")
        path = ROOT / "Plugins" / sub / m.group(1)
        if not path.exists():
            continue
        for line in path.read_text(errors="ignore").splitlines()[:40]:
            dm = re.match(r"#!\s*date\s*=\s*(.*)", line, re.I)
            if dm:
                return parse_date(dm.group(1))
        return None
    return None


def sort_key(item):
    idx, row = item
    display = row.strip().strip("|").split("|")[0].strip()
    app = app_name(display)
    date = row_date(row)
    # App name asc (codepoint, case-insensitive); same App: date desc,
    # undated last; stable for ties.
    return (app.casefold(), date is None, -(date.timestamp()) if date else 0, idx)


def main() -> int:
    lines = README.read_text().splitlines()
    out, i, moved = [], 0, 0
    while i < len(lines):
        if lines[i].startswith("| 名称 |"):
            header, sep = lines[i], lines[i + 1]
            rows, j = [], i + 2
            while j < len(lines) and lines[j].startswith("| "):
                rows.append(lines[j])
                j += 1
            ordered = [r for _, r in sorted(enumerate(rows), key=sort_key)]
            moved += sum(1 for a, b in zip(rows, ordered) if a != b)
            out += [header, sep] + ordered
            i = j
        else:
            out.append(lines[i])
            i += 1
    README.write_text("\n".join(out) + "\n")
    print(f"sorted {README}: {moved} row positions changed")
    return 0


if __name__ == "__main__":
    sys.exit(main())

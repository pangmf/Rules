#!/usr/bin/env python3
"""推送前静态校验：拦住 2026-12-14 下午在设备端才暴露的几类解析错误。

用法: python3 validate_plugins.py <仓库根目录>
退出码: 0 无 error（warning 不拦），1 有 error。

检查项（每项对应一次真实故障）:
  E1 QX 转写规则漏 `url` 关键字（淘宝杏九版、V2EX，QX 整份解析失败）
  E2 QX 远程重写文件含 [rewrite_local]/[filter_local]/[mitm] 分区头（网易云/芒果）
  E3 QX 重写文件只有 host 拒绝规则、无 url 规则（QQ音乐，QX 判内容无效）
  E4 Loon/Egern jq 过滤器为空 response.json.jq("")（爱奇艺，Loon 拒绝整行）
  E5 QX gallery 一键导入链接 content 不是 URL 编码的 JSON 数组（根 README 签到合集）
  W1 jq 里对可能为 null 的字段直接 test()、无 // "" 守卫（酷安，Egern 跳过整条）
  W2 QX url-and-header 旧格式（amap/goofish/taobao 上游原版，QX 是否还认未定）
  E6 本地化修改被同步覆盖（zeekr merge 登记、pingme merge、paperclip 汇总注入）
  E7 Loon 新 Rewrite 裸 then reject 无括号参数（美团 aoomee 版，Loon 拒绝整行）
  E8 #!loon_version 高于 3.5.3（Pan 主力 Loon 3.5.3 保回环，淘宝杏九版标 3.5.4 致插件受限）
  W3 裸 raw URL 后紧跟右括号，自动链接可能吞括号（README 导入链接）
  E11 scripts-mapping 指向已删文件（CryptoJS/城市网格被当孤儿删，脚本运行时 fetch 404）
  E12 Loon #!tag 格式不统一 / Surge #!category 不是功能分类（2026-12-22 手工统一，同步覆盖会回退）
  E13 registry 未登记 Surge/Egern 原生文件，或登记路径不存在（原生版入仓后 registry/校验双盲区）
  E14 Reka Modules.json 引用不存在的文件/id 重复，或 Surge/Egern 原生脚本指上游未本地化
  E15 Egern 导入的 .lpx 含 | 串联动作（美团/淘宝，Egern 整条拒绝）
"""
import json
import re
import sys
import urllib.parse
from pathlib import Path

QX_ACTIONS = ("reject", "reject-200", "reject-img", "reject-dict",
              "reject-array", "request-header", "response-header",
              "request-body", "response-body", "echo-response", "302", "307")
SECTION_RE = re.compile(r"^\[(rewrite_local|filter_local|mitm|task_local)\]\s*$", re.I)
LOON_VER_RE = re.compile(r"#!loon_version\s*=\s*(\d+)\.(\d+)\.(\d+)")
BARE_REJECT_RE = re.compile(r"\bthen\s+reject\s*$")
EMPTY_JQ_RE = re.compile(r'response\.json\.jq\(\s*""\s*\)')
NULL_TEST_RE = re.compile(r'\.(\w+)\s*\|\s*test\(')
GALLERY_RE = re.compile(r'quantumult\.app/x/open-app/ui\?[^)\s\"\']*')
BARE_RAW_RE = re.compile(r'(?<![(<=>])https://raw\.githubusercontent\.com/[^\s|)]+\)')


def check_qx_conf(path: Path, rel: str, out: list) -> None:
    has_url_rule = has_host_rule = False
    for n, raw in enumerate(path.read_text(errors="replace").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith(("#", ";", "//")):
            continue
        if SECTION_RE.match(line):
            out.append(("E2", rel, n, f"远程重写文件含分区头 {line}，QX 无法解析"))
            continue
        if line.startswith("hostname"):
            continue
        if re.match(r"^host(-suffix|-keyword)?[\s,]", line):
            has_host_rule = True
            continue
        if " url script-" in line or " url jsonjq-" in line:
            has_url_rule = True
            continue
        if not line.startswith("^"):
            continue
        parts = line.rsplit(None, 2)
        # 形如: 正则 reject-dict  /  正则 url reject-dict
        if len(parts) >= 2 and parts[-1] in QX_ACTIONS:
            if parts[-2] == "url":
                has_url_rule = True
            elif parts[-2] == "url-and-header":
                has_url_rule = True
                out.append(("W2", rel, n, "url-and-header 旧格式，QX 是否还认未定"))
            else:
                out.append(("E1", rel, n, f"规则漏 url 关键字: ...{line[-60:]}"))
    if has_host_rule and not has_url_rule:
        out.append(("E3", rel, 0, "只有 host 拒绝规则、无 url 规则，QX 远程重写判内容无效"))


def check_lpx(path: Path, rel: str, out: list) -> None:
    for n, raw in enumerate(path.read_text(errors="replace").splitlines(), 1):
        m = LOON_VER_RE.search(raw)
        if m and tuple(map(int, m.groups())) > (3, 5, 3) and "Taobao" not in rel:
            out.append(("E8", rel, n, f"loon_version {'.'.join(m.groups())} 高于主力 3.5.3，插件在设备端受限"))
        if BARE_REJECT_RE.search(raw.strip()):
            out.append(("E7", rel, n, "裸 then reject 无括号参数，Loon 拒绝整行，应写 reject(404)"))
        if EMPTY_JQ_RE.search(raw):
            out.append(("E4", rel, n, 'response.json.jq("") 空过滤器，Loon 拒绝整行'))
        m = NULL_TEST_RE.search(raw)
        if m and '// ""' not in raw and "// ''" not in raw:
            out.append(("W1", rel, n,
                        f"jq .{m.group(1)} | test(...) 无 null 守卫，字段为 null 时 Egern 跳过整条"))


def check_readme(path: Path, rel: str, out: list) -> None:
    for n, raw in enumerate(path.read_text(errors="replace").splitlines(), 1):
        for link in GALLERY_RE.findall(raw):
            qs = urllib.parse.parse_qs(urllib.parse.urlparse(link).query)
            content = qs.get("content", [""])[0]
            try:
                parsed = json.loads(content)
                ok = isinstance(parsed, list) and all(
                    isinstance(x, str) and x.startswith("http") for x in parsed)
            except (ValueError, TypeError):
                ok = False
            if not ok:
                out.append(("E5", rel, n,
                            "gallery 导入链接 content 不是 URL 编码的 JSON 数组，QX 解析不了"))
        if BARE_RAW_RE.search(raw):
            out.append(("W3", rel, n, "裸 raw URL 后紧跟右括号，可能被自动链接吞入，建议尖括号包裹"))


def check_regex_flags(root: Path, out: list) -> None:
    """E9: Loon 正则字面量标志只许 i/m/s，未转义斜杠会提前结束正则。"""
    import re as _re
    for f in sorted((root / "Plugins/loon").glob("*.lpx")):
        for n, line in enumerate(f.read_text(errors="replace").splitlines(), 1):
            if "~= /" not in line:
                continue
            pat = line.split("~= /", 1)[1]
            i = 0
            while i < len(pat):
                if pat[i] == "\\":
                    i += 2; continue
                if pat[i] == "/":
                    flags = _re.match(r"[a-z]*", pat[i+1:]).group(0)
                    if any(c not in "ims" for c in flags):
                        out.append(("E9", str(f.relative_to(root)), n, f"正则标志 {flags} 不支持，疑未转义斜杠"))
                    break
                i += 1


def check_localization(root: Path, out: list) -> None:
    """E6: 自动同步覆盖本地化修改时拦下提交。"""
    required = [
        ("Plugins/scripts/shared/m20104600/zeekr.shared.js", "zeekrMergeEnabled"),
        ("Plugins/scripts/shared/ZenmoFeiShi/pingme.shared.js", "pingme_status"),
        ("Plugins/scripts/shared/ZenmoFeiShi/wetalk.shared.js", "wetalk_status"),
        ("Plugins/scripts/shared/ZenmoFeiShi/pingme.shared.js", "accept-encoding"),
        ("Plugins/scripts/shared/ZenmoFeiShi/wetalk.shared.js", "accept-encoding"),
        ("Plugins/scripts/shared/ZenmoFeiShi/pdddk.shared.js", "pdddk_status"),
        ("Plugins/scripts/shared/ZenmoFeiShi/alittle_sign.shared.js", "alittle_status"),
        ("Plugins/scripts/shared/ZenmoFeiShi/alittle_sign.shared.js", "accept-encoding"),
        ("Plugins/scripts/shared/pangmf/mysummary.js", "my_checkin_summary"),
        ("Plugins/scripts/shared/Xiang-0925/taobao-coin-sign.js", "taobao_status"),
        ("Plugins/scripts/shared/Xiang-0925/taobao-coin-sign.js", "accept-encoding"),
        ("Plugins/loon/paperclip-checkin.lpx", "agentrouter_username"),
        ("Plugins/loon/paperclip-checkin.lpx", "sgcc_phone"),
        ("Plugins/scripts/shared/MaYIHEI/agentrouter.2.js", "PLUGIN.agentrouter_username"),
        ("Plugins/scripts/shared/MaYIHEI/sgcc.2.js", "ARG.sgcc_phone"),
        ("Plugins/loon/Google-Redirect.lpx", "gws_rd=cr"),
    ]
    for rel, marker in required:
        f = root / rel
        if f.exists() and marker not in f.read_text(errors="replace"):
            out.append(("E6", rel, 0, f"本地化标记 {marker} 丢失，疑被上游同步覆盖"))


def check_scripts_mapping(root: Path, out: list) -> None:
    """E11: 映射表本地路径必须存在；脚本运行时 fetch 的依赖不在插件引用里。"""
    f = root / "Plugins/sync/scripts-mapping.json"
    if not f.exists():
        return
    for url, rec in json.loads(f.read_text(encoding="utf-8")).items():
        rel = rec.get("path", "")
        if rel and not (root / rel).exists():
            out.append(("E11", "Plugins/sync/scripts-mapping.json", 0,
                        f"映射指向不存在的文件 {rel}（{url}）"))


SURGE_CATEGORIES = {"去广告", "签到", "工具", "功能增强"}

def check_tag_category(root: Path, out: list) -> None:
    """E12: 守住 2026-12-22 的 tag/category 统一，同步上游冲掉时报错。"""
    for f in sorted((root / "Plugins/loon").glob("*.lpx")):
        for n, line in enumerate(f.read_text(errors="replace").splitlines(), 1):
            if line.startswith("#!tag") and not re.match(r"^#!tag = \S", line):
                out.append(("E12", str(f.relative_to(root)), n,
                            f"Loon tag 格式应为 '#!tag = 分类': {line.strip()}"))
    for f in sorted((root / "Plugins/surge").glob("*.sgmodule")):
        cats = [l for l in f.read_text(errors="replace").splitlines() if l.startswith("#!category")]
        if not cats:
            out.append(("E12", str(f.relative_to(root)), 0, "Surge 模块缺 #!category 功能分类"))
        for line in cats:
            m = re.match(r"^#!category = (.+)$", line.strip())
            if not m or m.group(1).strip() not in SURGE_CATEGORIES:
                out.append(("E12", str(f.relative_to(root)), 0,
                            f"Surge category 应为功能分类 {sorted(SURGE_CATEGORIES)}: {line.strip()}"))
def check_registry_coverage(root: Path, out: list) -> None:
    """E13: Surge/Egern 原生文件必须在 registry 登记，登记路径必须存在。

    2026-12-21 Surge 21 个、Egern 原生 6 个入仓时 registry 无 surge 字段、
    egern 只登记 1 个，校验器零覆盖，同步上游时这批文件没有护栏。
    """
    f = root / "Plugins/registry/plugins.json"
    if not f.exists():
        return
    plugins = json.loads(f.read_text(encoding="utf-8")).get("plugins", [])
    registered = {"surge": {}, "egern": {}}
    for entry in plugins:
        for client in ("surge", "egern"):
            rec = entry.get(client) or {}
            paths = [rec.get("path")] + list(rec.get("variants") or [])
            for rel in paths:
                if not rel:
                    continue
                if rel in registered[client]:
                    out.append(("E13", "Plugins/registry/plugins.json", 0,
                                f"{rel} 被 {registered[client][rel]} 与 {entry.get('id')} 重复登记"))
                registered[client][rel] = entry.get("id")
                if not (root / rel).exists():
                    out.append(("E13", "Plugins/registry/plugins.json", 0,
                                f"{entry.get('id')} 登记的 {client} 路径不存在 {rel}"))
    on_disk = {
        "surge": {str(x.relative_to(root)) for x in (root / "Plugins/surge").glob("*.sgmodule")},
        "egern": {str(x.relative_to(root)) for x in (root / "Plugins/egern/module").glob("*.yaml")},
    }
    for client, files in on_disk.items():
        for rel in sorted(files - set(registered[client])):
            out.append(("E13", rel, 0, f"{client} 原生文件未在 registry 登记"))


def check_reka_modules_and_localization(root: Path, out: list) -> None:
    """E14: Modules.json 引用闭合；Surge/Egern 原生脚本一律指本仓库镜像。"""
    f = root / "Reka/Modules.json"
    if f.exists():
        try:
            modules = json.loads(f.read_text(encoding="utf-8"))
        except ValueError as e:
            out.append(("E14", "Reka/Modules.json", 0, f"JSON 解析失败 {e}"))
            modules = []
        seen = set()
        for m in modules if isinstance(modules, list) else []:
            mid, url = m.get("id"), m.get("url", "")
            if mid in seen:
                out.append(("E14", "Reka/Modules.json", 0, f"模块 id 重复 {mid}"))
            seen.add(mid)
            marker = "raw.githubusercontent.com/pangmf/Rules/master/"
            if marker in url:
                rel = url.split(marker, 1)[1]
                if not (root / rel).exists():
                    out.append(("E14", "Reka/Modules.json", 0,
                                f"模块 {m.get('name')} 引用不存在的文件 {rel}"))
    for pattern in ("Plugins/surge/*.sgmodule", "Plugins/egern/module/*.yaml"):
        for path in sorted(root.glob(pattern)):
            rel = str(path.relative_to(root))
            for n, line in enumerate(path.read_text(errors="replace").splitlines(), 1):
                if "script-path" not in line:
                    continue
                for url in re.findall(r"https?://[^\s,]+", line):
                    if "raw.githubusercontent.com/pangmf/Rules/" not in url:
                        out.append(("E14", rel, n,
                                    f"脚本未本地化，仍指上游 {url[:80]}"))


def check_egern_pipe(root: Path, out: list) -> None:
    """E15: Egern 不认 | 串联动作，导入的 .lpx 出现即整条拒绝。"""
    cfg = root / "Egern/Egern.yaml"
    if not cfg.exists():
        return
    for rel in sorted(set(re.findall(r"Plugins/loon/[\w.-]+\.lpx", cfg.read_text(errors="replace")))):
        f = root / rel
        if not f.exists():
            continue
        for n, line in enumerate(f.read_text(errors="replace").splitlines(), 1):
            if " then " in line and re.search(r"\)\s*\|\s*(request|response)\.", line):
                out.append(("E15", rel, n, "含 | 串联动作，Egern 整条拒绝，拆成每行一个动作"))


def main(root: Path) -> int:
    findings: list = []
    for p in sorted(root.rglob("*")):
        if p.is_dir() or ".git" in p.parts:
            continue
        rel = str(p.relative_to(root))
        if p.suffix == ".conf" and "qx" in rel.lower():
            check_qx_conf(p, rel, findings)
        elif p.suffix in (".lpx", ".conf"):
            check_lpx(p, rel, findings)
        if p.name == "README.md":
            check_readme(p, rel, findings)
    check_localization(root, findings)
    check_scripts_mapping(root, findings)
    check_regex_flags(root, findings)
    check_tag_category(root, findings)
    check_registry_coverage(root, findings)
    check_reka_modules_and_localization(root, findings)
    check_egern_pipe(root, findings)
    errors = [f for f in findings if f[0].startswith("E")]
    for code, rel, n, msg in findings:
        print(f"{code} {rel}:{n} {msg}")
    print(f"\n{len(errors)} error, {len(findings) - len(errors)} warning")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(Path(sys.argv[1] if len(sys.argv) > 1 else ".")))

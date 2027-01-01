#!/usr/bin/env python3
"""同步秋风 AWAvenue 纯广告规则（Only.Ads）到六端镜像。

上游: https://github.com/TG-Twilight/AWAvenue-Ads-Rule (GPL-3.0)
源文件: Filters/AWAvenue-Ads-Rule-Surge-RULE-SET-Only.Ads.list
生成: Loon/QuantumultX/Shadowrocket 的 .list、Egern 的 .yaml
      (Reka 共用 Egern 格式)、Clash classical .yaml。
用法: python3 Plugins/sync/sync_awavenue.py
同步后需更新 Reka/Reka.yaml 与 Reka/pools/rules.yaml 中
awavenueads 的 hash（Egern 镜像文件的 sha256，脚本会打印）。
"""
import hashlib
import pathlib
import urllib.request

SRC = ("https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule"
       "/main/Filters/AWAvenue-Ads-Rule-Surge-RULE-SET-Only.Ads.list")
ROOT = pathlib.Path(__file__).resolve().parents[2]
TYPES = ("DOMAIN", "DOMAIN-SUFFIX", "DOMAIN-KEYWORD", "IP-CIDR")


def fetch():
    req = urllib.request.Request(SRC, headers={"User-Agent": "Loon/3.5.3"})
    text = urllib.request.urlopen(req, timeout=60).read().decode()
    meta, rules = [], []
    for line in text.splitlines():
        line = line.strip()
        if line.startswith("#"):
            meta.append(line)
        elif line:
            parts = line.split(",")
            assert parts[0] in TYPES, line
            rules.append((parts[0], parts[1]))
    assert len(rules) > 500, len(rules)
    return meta, rules


def header(meta, fmt):
    keep = [m for m in meta if m.startswith(
        ("#Title", "#Total", "#Version", "#Update", "#Homepage", "#License"))]
    return "\n".join(
        ["# AWAvenue Ads Rule (Only.Ads) 秋风纯广告规则镜像",
         "# 上游: https://github.com/TG-Twilight/AWAvenue-Ads-Rule (GPL-3.0)",
         f"# 源文件: Filters/AWAvenue-Ads-Rule-Surge-RULE-SET-Only.Ads.list，{fmt}",
         "# 同步: python3 Plugins/sync/sync_awavenue.py"] + keep) + "\n\n"


def main():
    meta, rules = fetch()
    counts = {t: sum(1 for r in rules if r[0] == t) for t in TYPES}
    print("rules", len(rules), counts)

    def write(rel, content):
        p = ROOT / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content)
        print(rel, len(content.encode()))

    plain = [f"{t},{v}" + (",no-resolve" if t == "IP-CIDR" else "")
             for t, v in rules]
    write("Loon/rules/AWAvenueAds.list",
          header(meta, "Loon 远程规则格式") + "\n".join(plain) + "\n")
    write("Shadowrocket/rules/AWAvenueAds.list",
          header(meta, "Shadowrocket RULE-SET 格式") + "\n".join(plain) + "\n")

    qx_map = {"DOMAIN": "HOST", "DOMAIN-SUFFIX": "HOST-SUFFIX",
              "DOMAIN-KEYWORD": "HOST-KEYWORD", "IP-CIDR": "IP-CIDR"}
    qx = [f"{qx_map[t]},{v},AWAvenueAds" for t, v in rules]
    write("QuantumultX/rules/AWAvenueAds.list",
          header(meta, "Quantumult X filter 格式，策略由主配置 force-policy 指定")
          + "\n".join(qx) + "\n")

    sections = [("domain_set", "DOMAIN"), ("domain_suffix_set", "DOMAIN-SUFFIX"),
                ("domain_keyword_set", "DOMAIN-KEYWORD"), ("ip_cidr_set", "IP-CIDR")]
    out = [header(meta, "Egern/Reka 规则集格式"), "no_resolve: true"]
    for sec, t in sections:
        vals = [v for tt, v in rules if tt == t]
        if vals:
            out.append(f"{sec}:")
            out += [f"  - {v}" for v in vals]
    egern = "\n".join(out) + "\n"
    write("Egern/rules/AWAvenueAds.yaml", egern)
    print("egern sha256", hashlib.sha256(egern.encode()).hexdigest())

    # Clash classical: IP-CIDR 带 no-resolve
    payload = "\n".join(
        f"  - '{t},{v},no-resolve'" if t == "IP-CIDR" else f"  - '{t},{v}'"
        for t, v in rules)
    write("Clash/rules/AWAvenueAds.yaml",
          header(meta, "Clash/Mihomo classical 规则集格式")
          + "payload:\n" + payload + "\n")


if __name__ == "__main__":
    main()

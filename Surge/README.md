# Surge 使用手册

本目录是 pangmf/Rules 的 Surge 配置片段与旧版规则存档：没有可直接一键导入的完整主配置文件，内容以配置模板、策略组/MITM 片段和 Surge 3 时期的规则集为主，适用于 Surge 客户端（iOS / macOS）按需取用、拼装。

## 快速导入

本目录不提供完整配置文件订阅地址。使用方式：打开下方文件，复制需要的片段到自己的 Surge 配置中，并把占位内容（如 `Prototype.conf`、`Groups.conf` 中的 `Proxys` 占位行）替换为自己的节点与策略。

- 配置模板：https://raw.githubusercontent.com/pangmf/Rules/master/Surge/Prototype.conf
- 策略组片段：https://raw.githubusercontent.com/pangmf/Rules/master/Surge/Groups.conf
- MITM 片段：https://raw.githubusercontent.com/pangmf/Rules/master/Surge/MITM.conf

## GeoIP 与 ASN 数据源

本目录的配置未指定 GeoIP/ASN 数据库地址：`Prototype.conf` 中仅有一条 `GEOIP, CN` 分流规则，依赖 Surge 客户端内置的 GeoIP 数据。如需自定义数据库，请在 Surge 设置中自行指定，本目录不做规定；ASN 数据库未涉及。

## 目录结构

```
Surge/
├── Prototype.conf   # Surge 配置模板（通用设置、策略组与规则骨架，含占位内容）
├── Groups.conf      # 策略组配置片段
├── MITM.conf        # MITM 配置片段（自用证书配置，他人勿直接使用）
└── Surge 3/         # Surge 3 时期存档：配置片段与 Provider 规则集
    ├── Head.conf / Head_v6.conf   # 通用设置片段
    ├── MitM.conf                  # MITM 片段
    ├── Rule.conf                  # 规则引用片段
    ├── Script.conf                # 脚本引用片段
    └── Provider/                  # 规则集文件（含 Media/ 媒体规则集）
```

## 引用说明

`Surge 3/Rule.conf` 中的规则集引用指向第三方仓库（lhie1/Rules 的 CDN 地址），并非本仓库 `Surge 3/Provider/` 下的同名文件；如需改用本仓库版本，请把引用地址换成本仓库 raw 地址。本目录内容为存档性质，不保证与新版 Surge 完全兼容，使用前请按当前 Surge 版本核对语法。

## 同步维护

本目录无同步脚本，为手动维护存档：直接编辑对应文件后提交推送即可。

## 说明

- `MITM.conf` 为自用证书配置片段，含个人证书信息，他人不要直接使用；使用 MITM 功能请在 Surge 中生成并信任自己的证书。
- 本手册只说明目录内容与取用方式，不展开规则集的逐项内容。

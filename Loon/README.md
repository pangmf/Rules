# Loon 使用手册

本目录是 pangmf/Rules 的 Loon 配置与插件仓库：配置文件 `Loon.conf`、161 个插件（138 个 LoonLab 镜像 + 13 个本仓库原有 + 10 个外部插件）和 344 个镜像脚本/功能依赖。插件内生效的脚本引用已全部改指向本仓库；`Loon.conf` 中除 QQMusic 外的外部插件仍引用原始源地址（本仓库保留镜像副本），上游源站删库或关站不影响插件本体使用。

## 快速导入

**参考配置文件**：[一键导入](https://www.nsloon.com/openloon/import?sub=https://raw.githubusercontent.com/pangmf/Rules/refs/heads/master/Loon/Loon.conf)，按文件内注释说明调整后使用。分流规则使用 [blackmatrix7 分流规则](https://github.com/blackmatrix7/ios_rule_script)，更多规则列表可自行添加。

**单个插件**：在 Loon 中添加插件地址，格式为

```
https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/<文件名>
```

例如 `.../Plugin/BlockAds.lpx`。全部插件见下方列表，按来源分组、按 App 名称首字母排列。

**图标库**：恩秀图标库 [一键导入](https://www.nsloon.com/openloon/import?iconset=https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/App-Icon.json)

## GeoIP 与 ASN 数据源

配置文件 `Loon.conf` 已内置以下数据源，导入配置后自动生效：

- GeoIP：https://raw.githubusercontent.com/Loyalsoldier/geoip/release/Country.mmdb
- ASN：https://raw.githubusercontent.com/Loyalsoldier/geoip/release/GeoLite2-ASN.mmdb

如需手动设置：点击右下角【更多】→【GEOIP】→【使用自定义数据库】，粘贴上方 GeoIP 链接，自动更新策略选择【每隔 7 天更新】；ASN 数据库同理在对应设置中粘贴 ASN 链接。

感谢 Loyalsoldier 的 [geoip](https://github.com/Loyalsoldier/geoip) 项目。

## 目录结构

```
Loon/
├── Loon.conf              # Loon 参考配置文件（QQMusic 引用本仓库，其余外部插件引用原始源地址）
├── Plugin/                # 161 个 .lpx 插件（138 镜像 + 13 原有 + 10 外部）
├── Script/                # 344 个镜像的第三方脚本/功能依赖，按 域名/仓库/路径 存放
├── rules/                 # 规则文件
├── manifest.json          # loonlab 插件清单（sha256、原地址、作者、标签）
├── external-plugins.json  # 外部插件清单（源地址、版本、sha256、引用依赖）
├── scripts-mapping.json   # 上游原始 URL -> 本仓库路径 的映射表
├── plugins.all.json       # 源站全量索引
├── plugins.json           # 源站默认（展示）索引
├── index.md               # 纯表格索引
├── sync.py                # 从 loonlab 上游站同步插件本体
├── sync_external.py       # 同步 Loon.conf 引用的外部插件本体
├── localize.py            # 扫描插件引用并下载第三方脚本
└── rewrite.py             # 把插件里的第三方地址改写为本仓库 raw
```

## 自给自足说明

`Loon.conf` 引用的插件已全部复制到本仓库 `Plugin/`（含原外部插件 10 个），这些插件内生效的脚本与功能依赖调用已全部改写为本仓库 `Script/` 下的镜像文件，Egern 配置中的插件引用也已改指向本仓库。没有镜像的东西：被拦截 App 自身的 API 地址、插件图标、广告拦截用的远程图片/像素、不参与运行的普通网址（如官网、应用商店链接、注释里的原始出处与禁用规则）。

## 同步维护

插件镜像自 loonlab.103516.xyz，经 harmonizr/loon-plugins 备份（提交 `31ab593`）复制，上游索引更新于 2026-12-02。本地重新同步需要 Python 3，在仓库根目录依次执行：

```bash
python3 Loon/sync.py            # 拉取 loonlab 上游插件并比对 sha256，只写入有变化的（--force 全量 / --check 只检查）
python3 Loon/sync_external.py   # 同步 Loon.conf 引用的外部插件本体（--check 只检查）
python3 Loon/localize.py --update  # 扫描 Plugin/*.lpx 的引用，镜像/更新第三方脚本与功能依赖到 Script/
python3 Loon/rewrite.py         # 把插件链接改指本仓库（--dry 只看不改）
```

- 源站只认 Loon 客户端 UA，`sync.py` 与 `localize.py` 已内置
- 首次运行 `sync.py` 只登记上游校验基线、不覆盖本地文件，除非索引日期更新
- 外部插件清单在 `external-plugins.json`，与 loonlab 的 `manifest.json` 分开维护；上游删除或下载失败时保留本地旧文件，只报告不自动删除
- 自动同步 workflow 未启用，同步为手动执行，完成后自行提交推送
- 修改插件直接编辑 `Plugin/xxx.lpx`，开头 `#!name / #!desc / #!icon / #!tag / #!homepage` 是元信息


## 插件列表

全部 161 个插件的完整列表（按来源分组，含源插件地址）见 [Plugin/README.md](Plugin/README.md)。

## 说明

- 本仓库仅个人自用，禁止一切网络分发；所有插件版权归各自原作者；上游站声明「禁止在境内平台公开传播、禁止用于商业或非法用途」，请自行遵守。
- 外部插件内生效的脚本与功能依赖引用已全部改写为本仓库 `Script/` 下的镜像文件，上游删库不影响运行；注释里的禁用规则与出处链接、插件图标仍保留原始地址。

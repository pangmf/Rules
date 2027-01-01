# AGENTS.md — pangmf/Rules 维护手册

仅个人自用，禁止一切网络分发。本文件供接手维护的 AI agent 阅读。

## 仓库结构
- 默认分支 `rm` 只有 README；所有实际内容和导入地址都在 `master` 分支。
- 客户端目录：`Loon/`、`QuantumultX/`、`Egern/`、`Clash/`、`Shadowrocket/`、`Reka/`（主配置 + README）。
- `Plugins/`：`loon/`、`qx/`、`surge/`、`egern/module`、`egern/widget`、`scripts/{shared,loon,qx,egern}/<作者>/`、`registry/`、`sync/`、`Plugins/README.md`。
- `Reka/Modules.json`：Reka 模块清单，顶层数组，每条只有 `enabled/id/name/url` 四字段，`"key" : value` 带空格格式，不要改格式。

## 铁律
1. **同批更新**：同步上游、新增或换源插件时，插件文件、registry、sync manifest、主配置引用、README 行与计数、`@UpdateTime` 必须同一次提交改完，不许只改一半。
2. **校验**：推送前跑 `python3 Plugins/sync/validate_plugins.py`，必须 0 error（8 个 W1 warning 是存量，可忽略）。CI 也会跑。
3. **脚本镜像自给**：插件里引用的脚本必须镜像到 `Plugins/scripts/` 并改指本仓库 raw 地址，上游删库不能影响运行。shared 脚本只存一份。
4. **本地化标记不能覆盖**：`*.shared.js` 和校验器 E6 守卫的标记（汇总登记、accept-encoding 剥离、凭据字段名等）是本地修正，同步上游时必须保留；校验器报错就是你在覆盖它们，停下来移植而不是删标记。
5. **主配置 `@UpdateTime`**：改任何主配置必须同步改文件头 `@UpdateTime` 为当前北京时间，格式 `YYYY/MM/DD HH:MMUTC/GMT +8`。
6. **删旧文件统一一次性删**，不要逐个删；删插件前先清 sync manifest，否则同步会把删掉的插件复活。删脚本前查运行时 fetch 引用（有脚本会被其他脚本运行时拉取，无插件引用不等于孤儿）。
7. **Final 默认直连**是已拍板决定，不要改成代理。已关闭的决定（APNs 显式规则、hostname 补齐、讯飞星火直连、Cryptocurrency/Developer 规则集）不要重提。
8. 同功能多版本可以共存（微博 Hey/ddgksf、拼多多 Hey/loonlab），但主配置只引用一版，README 注明勿同时启用。旧 QX 中国移动文件明确保留，不要删。
9. 插件文件格式必须与客户端匹配：Loon/Egern 用 `.lpx`，QX 用 `.conf`，Reka 优先用上游 Surge `.sgmodule` 原版（Loon 的 `mock_file` 语法 Reka 不支持，设置页会白屏）。Egern 主要引用 Loon `.lpx`。
10. QX 导入链接用 `https://quantumult.app/x/open-app/add-resource?...` 通用链接；QX rewrite 文件不能有 `[rewrite_local]` 等段头，rewrite 行必须带 `url` 关键字。
11. ddgksf2013.top、kelee.one 按客户端 UA 放行，探测源站死活要用 App 形态 UA，200 返回首页 HTML 不算插件本体。
12. manifest 里的 sha256/bytes 是上游基线哈希，不是本地文件哈希，不要用本地文件批量重算。

## 同步流程
- 查漂移：`python3 Plugins/sync/sync_all.py --check`
- 执行同步：`python3 Plugins/sync/sync_all.py --apply`（自动保护 `*.shared.js`，同步后校验失败自动回滚）
- 注意：registry 里有、但不在 sync manifest 覆盖范围内的源（如贴吧 Lite、知乎、优酷）`--apply` 同步不到，需要克隆上游手动同步并重新套用本地化（图标、脚本地址改指本仓库、tag 归一化）。
- GitHub Actions `sync.yml` 是手动触发，`validate.yml` 在推送时自动校验。

## README 维护
- `Plugins/README.md` 按各端模块分组（Loon/QX/Egern/Surge/Scripting 原生版，Loon 转写版单列小节并标明；模块站同样收转写版并标「转写版」），节内按 App 首字母（拼音）A-Z 排序。由 `python3 Plugins/sync/gen_readme_by_client.py` 生成，不要手改表格；增删插件后重跑并核对计数。
- 根 README 计数（Loon/QX/Surge 插件数、registry 条数、脚本数）每次增删都要同步改。
- 模块站：根目录 `index.html` + `site-data.json`（GitHub Pages，master 根目录发布）；增删/同步插件后重跑 `python3 Plugins/sync/gen_site.py` 更新数据，与 README 同批提交。

## 隐私
- 仓库是公开的。订阅链接、账号密码、token、cookie 一律不许写入仓库、提交信息或日志。配置文件里不放个人订阅，订阅在设备端自行添加。

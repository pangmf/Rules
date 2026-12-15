# 分流规则镜像

仅个人自用，禁止一切网络分发

镜像 Valiumlove/MultiClientProxyCore 分流规则 177 条（`rules/` 下按客户端分目录），五端主配置引用本目录地址，上游删库或归档不影响使用。

- 清单：`manifest.json`（源地址、本地路径、sha256）
- 同步：`python3 Rules/sync_rules.py`（与插件同步脚本分离；拉取失败保留旧镜像不覆盖）
- 每日自动同步：GitHub Actions sync.yml schedule 触发时一并运行

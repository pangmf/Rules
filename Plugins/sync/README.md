# 同步工具（纯手动）

仅个人自用，禁止一切网络分发。

所有同步均为手动触发，不启用自动同步 workflow。上游删库/失联时先探活区分「失联」与「删除」，删除则在注册表标 `upstream_gone` 日期并把配置引用切到本仓库镜像；失联只报告不改文件。

## 命令

```bash
# Loon 主上游（loonlab）
python3 Plugins/sync/sync.py --check
python3 Plugins/sync/sync.py
python3 Plugins/sync/localize.py --update
python3 Plugins/sync/rewrite.py

# Loon 外部插件
python3 Plugins/sync/sync_external.py --check
python3 Plugins/sync/sync_external.py
python3 Plugins/sync/localize.py --update
python3 Plugins/sync/rewrite.py

# Quantumult X 上游
python3 Plugins/sync/sync_qx.py --check
python3 Plugins/sync/sync_qx.py

# 插件列表排序（新增插件后运行：tag 分组内按 App 首字母 A-Z 混排、同 App 按上游时间新到老，规则见脚本头注释）
python3 Plugins/sync/sort_readme.py
```

## 路径约定

- Loon 插件：`Plugins/loon/`；QX 重写/gallery：`Plugins/qx/`；Egern：`Plugins/egern/`
- 脚本：三端通用放 `Plugins/scripts/shared/`，分端适配放 `loon/`、`qx/`（暂无 egern 分端目录）
- 新镜像脚本默认进 `shared/`；发现 Loon/QX 专有 API 再分端
- 注册表：`Plugins/registry/plugins.json`，同步后与清单对账（条目、路径、sha256）

## 注意

- QX 同步覆盖脚本后，检查 pingme.js 兼容垫片与 zeekr.js 的 $prefs 回退是否还在，丢了要补回
- paperclip gallery 的 merge 汇总注入由清单 `merge_summary` 标记自动保留
- 手工转写的 QX 版（注册表 kind=converted）同步时只做漂移检测：上游 Loon 版 sha256 变了需人工重转，不自动覆盖
- 同步与配置切换分开提交；推送后远程复核文件数与关键计数

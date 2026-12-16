# 同步工具

仅个人自用，禁止一切网络分发。

手动触发或 Actions workflow_dispatch。流程：探活（区分失联/删除）→ 拉取比对 sha → 生成/报漂移 → 注册表对账 → 清单报 Pan 确认 → 分开提交推送 → 远程复核。上游删除标 `upstream_gone` 日期并把配置引用切回本仓库镜像；失联只报告不改文件。

## 命令

```bash
# 统一入口（推荐）：查漂移 / 同步，shared 版保护+同步后校验自动回滚
python3 Plugins/sync/sync_all.py --check
python3 Plugins/sync/sync_all.py --apply

# Loon 主上游（loonlab，失联中，单独手动）
python3 Plugins/sync/sync.py --check
python3 Plugins/sync/sync.py

# 插件列表排序（新增插件后运行，细则见脚本头注释）
python3 Plugins/sync/sort_readme.py
```

内部模块（sync_all 调用，勿单独运行）：common.py 公共库、sync_external.py、localize.py、rewrite.py、sync_qx.py、check_scripts.py。

## 路径约定

- Loon 插件：`Plugins/loon/`；QX 重写/gallery：`Plugins/qx/`；Egern：`Plugins/egern/`
- 脚本：默认 `Plugins/scripts/shared/`，端专有 API/适配版放 `loon/`、`qx/`（暂无 egern 分端目录，判定见 registry/README）
- 注册表：`Plugins/registry/plugins.json`，同步后与清单对账（条目、路径、sha256）

## 注意

- QX 同步覆盖脚本后，检查 pingme.js 兼容垫片与 zeekr.js 的 $prefs 回退是否还在，丢了要补回
- paperclip gallery 的 merge 汇总注入由清单 `merge_summary` 标记自动保留
- paperclip-checkin.lpx 本地化：AgentRouter/网上国网账号密码填入项（agentrouter_username/password/accounts、sgcc_phone/password/sms 参数及 cron 传参），同步覆盖后须补回，校验器 E6 守卫
- 手工转写 QX 版（kind=converted）只做漂移检测，上游变化需人工重转、不自动覆盖
- ddgksf2013.top、kelee.one 按 UA 放行，探测须带 Quantumult X/Loon UA，普通 UA 返回首页不等于失效
- 已删除插件（Loopback、WeiBo_ddgksf2013）在 sync.py 墓碑名单内，同步不复活
- 同步与配置切换分开提交；推送后远程复核文件数与关键计数

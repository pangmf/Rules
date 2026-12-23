# Plugins 注册表

> 仅个人自用，禁止一切网络分发。

`plugins.json` 是插件四端对照（Loon/Egern/QX/Surge）的唯一事实源（`sync-queue.md` 为新上游入队清单）；计数总览见 [../README.md](../README.md)，同步命令与流程见 [../sync/README.md](../sync/README.md)。

## kind 判定

- `native` 上游有该端原版，直接同步原版，脚本引用改写为本仓库镜像
- `converted` 上游无该端版本，由另一端转换；上游变化报漂移，人工/脚本重转
- `reference` 该端直接引用另一端文件（Egern 引 Loon .lpx 为主）
- `exclusive` 该端独占，其他端无对应物
- `none` 暂无/无法转换，注原因

## 脚本存放

默认 `../scripts/shared/`（三端通用，只存一份）；用了端专有 API（Loon $persistentStore/$httpClient/$notification、QX $prefs/$task/$notify）或需兼容垫片且会污染其他端的，按端存 `../scripts/loon/`、`../scripts/qx/`。同源分叉在注册表记录共同上游分别同步。生效脚本引用一律指向本仓库；外链仅图标（144px 不透明 PNG）、主页、业务 API。

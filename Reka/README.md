# Reka 使用手册

`Reka.yaml` 含分流规则、策略组、DNS；38 个模块（34 个启用、2 个 Cookie 合集与 2 个签到合集关闭）单列在 `Modules.json`，适用于 Reka（iOS），分流参考 Egern 配置。

## 快速导入

在 Reka 中手动添加远程配置，地址为：

```
https://raw.githubusercontent.com/pangmf/Rules/master/Reka/Reka.yaml
```

模块列表见 `Modules.json`，地区组以 `include-all: true` 自动匹配外部节点。配置文件不含订阅地址，订阅需在本机自行添加。

## 目录结构

```
Reka/
├── Reka.yaml    # Reka 当前设备配置（分流规则、策略组、DNS）
├── Modules.json  # 模块列表（38 个）
└── README.md    # 本手册
```

仅个人自用，禁止一切网络分发

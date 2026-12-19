# Reka 使用手册

`Reka.yaml` 含分流规则、策略组与 DNS 配置，适用于 Reka（iOS），分流参考 Egern 配置。

## 快速导入

在 Reka 中手动添加远程配置，地址为：

```
https://raw.githubusercontent.com/pangmf/Rules/master/Reka/Reka.yaml
```

导入后在「外部节点」中勾选订阅，地区组以 `include-all: true` 自动匹配节点。含个人订阅地址的配置不要公开分享。

## 目录结构

```
Reka/
├── Reka.yaml    # Reka 参考配置文件（分流规则、策略组与 DNS 配置）
└── README.md    # 本手册
```

仅个人自用，禁止一切网络分发

# 📡 reka-panel · Reka 面板

在桌面看机场流量还剩多少、今天用了多少、哪天会用完，看节点的延迟、解锁和出口，还能直接在小组件和控制中心切换模式和节点。以 MaYIHEI 的 loon-panel 为蓝本，数据接口换成 Reka MCP，系统液态玻璃风格（小组件 `regularMaterial`，App 内卡片 iOS 26+ `glassEffect`）。

> 需要 Reka 开启 HTTP API + MCP。默认连本机 `http://127.0.0.1:9090/mcp`，也可在设置页填 Tailscale https 地址；MCP 密钥只存钥匙串。

- **机场流量**：用量由 Reka MCP 直读订阅（不用再填订阅链接），自动同步进机场列表；今天合计、近 1 小时速度、每小时和近 30 天用量、预计用完日期、用量提醒。手动添加的机场照常可用
- **节点**：策略组与当前节点、延迟体检、流媒体与 AI 解锁（Netflix/YouTube/Disney+/ChatGPT/Claude/Gemini）、出口 IP；smart/url-test 组选节点用 pin 固定
- **控制**：小组件上切模式、切最快、体检；控制中心按钮
- **37 种样式**：小号 13、中号 13、大号 5、锁屏 6；素净（系统液态玻璃）或自定义外观

---

## 📲 一键安装

iPhone 上点击下方链接，Scripting 会自动导入：

```
https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fwww.imarkr.com%2Fapi%2Fgithub%2Fdownload%2Fpangmf%2FRules%2FPlugins%2Fscripting%2Freka-panel.zip%3Fbranch%3Dmaster%22%5D
```

## 🚀 使用步骤

1. 装好 [Scripting](https://apps.apple.com/app/scripting/id6479691128)，点上面的链接导入 `reka-panel`
2. Reka 设置里开启 HTTP API 与 MCP，记下 MCP 密钥
3. 在 Scripting 里运行「Reka 面板」→ 设置 → Reka MCP 连接，填密钥（地址默认本机不用改），点「测试连接」
4. 「小组件」页挑样式，点「用这个样式」设为该尺寸默认样式

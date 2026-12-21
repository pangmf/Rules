// Biliverse PreferencePanes 探测响应：返回配置 JSON 并带版本头，设置页靠 X-PreferencePanes-Version 判断模块已安装
const url = "https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/scripts/shared/Biliverse/Biliverse.Enhanced.PreferencePanes.json";
const done = (body) => $done({ response: { status: 200, headers: { "Content-Type": "application/json", "X-PreferencePanes-Version": "0.6.4", "Cache-Control": "no-store" }, body } });
if (typeof $httpClient !== "undefined") {
  $httpClient.get({ url, timeout: 10000 }, (e, r, b) => done(e ? "{}" : b));
} else if (typeof $task !== "undefined") {
  $task.fetch({ url }).then((r) => done(r.body), () => done("{}"));
} else done("{}");

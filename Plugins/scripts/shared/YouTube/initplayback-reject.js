// 拦截 YouTube App initplayback POST 初始化请求，返回空白响应（替代 Loon reject_video 表达式，Reka 不支持）
(function () {
  var ua = ($request.headers && ($request.headers["User-Agent"] || $request.headers["user-agent"])) || "";
  if ($request.method === "POST" && /(?:^|\s)com\.google\.ios\.youtube\//i.test(ua)) {
    $done({ status: 200, headers: { "Content-Type": "video/mp4" }, body: "" });
  } else { $done({}); }
})();

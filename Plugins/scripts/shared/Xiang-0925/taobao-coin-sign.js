// 淘宝淘金币签到：首次手动签存请求，每天 8:40 重放
var KEY="taobao_coin_sign_req";
if (typeof $request!=="undefined" && $request && $request.url) {
  var h={}; var src=$request.headers||{};
  Object.keys(src).forEach(function(k){ var lk=k.toLowerCase(); if(k[0]!==":" && lk!=="accept-encoding" && lk!=="content-length") h[k]=src[k]; }); // 本地修正：重放剥离 accept-encoding（Reka 不自动解压），同步保留
  $persistentStore.write(JSON.stringify({url:$request.url,headers:h}),KEY);
  $notification.post("淘宝签到","请求已保存","每天 8:40 自动签到");
  $done({});
} else {
  var raw=$persistentStore.read(KEY);
  if(!raw){ $notification.post("淘宝签到","还没存请求","先手动签一次"); $done(); }
  else { var r=JSON.parse(raw);
    $httpClient.get({url:r.url,headers:r.headers,timeout:15000,node:"DIRECT"},function(e,resp,data){
      $notification.post("淘宝签到", e?"失败":("完成 "+(resp?resp.status:"")), e?String(e):String(data||"").slice(0,120));
      $done();
    });
  }
}

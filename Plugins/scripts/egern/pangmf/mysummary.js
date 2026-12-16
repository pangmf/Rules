export default async function (ctx) {
  const SCRIPTS = [["极氪", "zeekr_status"], ["PingMe", "pingme_status"], ["WeTalk", "wetalk_status"]];
  const esc = (t) => String(t || "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const rows = SCRIPTS.map(([name, key]) => {
    let r = null;
    try { r = JSON.parse(ctx.storage.get(key) || "null"); } catch (e) {}
    return [name, r];
  });
  if (ctx.request && /\/checkin\/my-all/.test(ctx.request.url)) {
    return ctx.respond({ status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ v: 1, t: Date.now(), status: Object.fromEntries(rows) }) });
  }
  if (ctx.request) {
    const items = rows.map(([name, r]) => `<details><summary>${esc(name)}</summary><div>${esc(r ? r.msg : "暂无记录")}</div></details>`).join("");
    const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>自用签到战报</title><style>body{font-family:-apple-system,sans-serif;padding:16px}details{background:#fff;border-radius:10px;padding:12px;margin:8px 0}</style><h2>自用签到战报</h2>${items}`;
    return ctx.respond({ status: 200, headers: { "Content-Type": "text/html; charset=utf-8" }, body: html });
  }
  const lines = rows.map(([name, r]) => `${name} ${r ? r.msg : "暂无记录"}`);
  ctx.notify({ title: "自用签到汇总", body: lines.join("\n") });
}

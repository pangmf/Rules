// 三网话费流量 · Reka 原生面板 (reka/1)
// 由 Scripting 三网组件 (Plugins/scripting/sanwang) 转换: 移动/联通/电信余额流量查询核心移植为纯 JS,
// 凭证走模块 typed arguments (见 Sanwang.rkmod), reka.fetch 取数, reka.store 缓存结果与续期凭证.
// 下面 crypto 段为原 crypto.ts 原样内嵌 (MD5 / AES-CBC / RSA 登录信封), 仅去掉 export.
function a0(s){if(s instanceof Uint8Array)return s;const o=[];for(let i=0;i<s.length;i++){let c=s.charCodeAt(i);if(c>=0xd800&&c<0xdc00&&i+1<s.length){const d=s.charCodeAt(i+1);if(d>=0xdc00&&d<0xe000){c=0x10000+((c-0xd800)<<10)+(d-0xdc00);i++;}}if(c<0x80)o.push(c);else if(c<0x800)o.push(0xc0|(c>>6),0x80|(c&63));else if(c<0x10000)o.push(0xe0|(c>>12),0x80|((c>>6)&63),0x80|(c&63));else o.push(0xf0|(c>>18),0x80|((c>>12)&63),0x80|((c>>6)&63),0x80|(c&63));}return new Uint8Array(o);}
function a1(b){let s='';for(let i=0;i<b.length;){const c=b[i++];let cp;if(c<0x80)cp=c;else if(c<0xe0)cp=((c&31)<<6)|(b[i++]&63);else if(c<0xf0)cp=((c&15)<<12)|((b[i++]&63)<<6)|(b[i++]&63);else cp=((c&7)<<18)|((b[i++]&63)<<12)|((b[i++]&63)<<6)|(b[i++]&63);if(cp>0xffff){cp-=0x10000;s+=String.fromCharCode(0xd800+(cp>>10),0xdc00+(cp&1023));}else s+=String.fromCharCode(cp);}return s;}
function a2(b){let s='';for(let i=0;i<b.length;i++)s+=b[i].toString(16).padStart(2,'0');return s;}
const Q='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function a3(b){let s='',i=0;for(;i+2<b.length;i+=3){const n=(b[i]<<16)|(b[i+1]<<8)|b[i+2];s+=Q[(n>>18)&63]+Q[(n>>12)&63]+Q[(n>>6)&63]+Q[n&63];}if(i<b.length){const n=(b[i]<<16)|((i+1<b.length?b[i+1]:0)<<8);s+=Q[(n>>18)&63]+Q[(n>>12)&63]+(i+1<b.length?Q[(n>>6)&63]:'=')+'=';}return s;}
function a4(s){s=String(s).replace(/[^A-Za-z0-9+/]/g,'');const out=[];let buf=0,bits=0;for(const ch of s){buf=(buf<<6)|Q.indexOf(ch);bits+=6;if(bits>=8){bits-=8;out.push((buf>>bits)&0xff);}}return new Uint8Array(out);}
// 运行时还原被遮蔽的常量字符串
function _s(bl){const r=a4(bl);let o='';for(let i=0;i<r.length;i++)o+=String.fromCharCode(r[i]^0xA5^((i*31+17)&0xff));return o;}
function m(input){const msg=a0(input);const S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];const K=[];for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)>>>0;let a0_=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;const ml=msg.length,withOne=ml+1,total=withOne+((56-withOne%64+64)%64)+8,mm=new Uint8Array(total);mm.set(msg);mm[ml]=0x80;const bitLen=ml*8,dv=new DataView(mm.buffer);dv.setUint32(total-8,bitLen>>>0,true);dv.setUint32(total-4,Math.floor(bitLen/4294967296)>>>0,true);for(let off=0;off<total;off+=64){const M=[];for(let i=0;i<16;i++)M[i]=dv.getUint32(off+i*4,true);let A=a0_,B=b0,C=c0,D=d0;for(let i=0;i<64;i++){let F,g;if(i<16){F=(B&C)|(~B&D);g=i;}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16;}else if(i<48){F=B^C^D;g=(3*i+5)%16;}else{F=C^(B|~D);g=(7*i)%16;}F=(F+A+K[i]+M[g])>>>0;A=D;D=C;C=B;const rot=(F<<S[i])|(F>>>(32-S[i]));B=(B+rot)>>>0;}a0_=(a0_+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0;}const out=new Uint8Array(16),o=new DataView(out.buffer);o.setUint32(0,a0_,true);o.setUint32(4,b0,true);o.setUint32(8,c0,true);o.setUint32(12,d0,true);return out;}
const _h=x=>a2(m(x));
const S0=(()=>{const s=new Uint8Array(256);let p=1,q=1;do{p=p^(p<<1)^((p&0x80)?0x11b:0);p&=0xff;q^=q<<1;q^=q<<2;q^=q<<4;q&=0xff;if(q&0x80)q^=0x09;const x=q^((q<<1)|(q>>>7))^((q<<2)|(q>>>6))^((q<<3)|(q>>>5))^((q<<4)|(q>>>4));s[p]=(x^0x63)&0xff;}while(p!==1);s[0]=0x63;return s;})();
const S1=(()=>{const inv=new Uint8Array(256);for(let i=0;i<256;i++)inv[S0[i]]=i;return inv;})();
function xt(a){return ((a<<1)^((a&0x80)?0x11b:0))&0xff;}
function mul(a,b){let r=0;for(let i=0;i<8;i++){if(b&1)r^=a;const hi=a&0x80;a=(a<<1)&0xff;if(hi)a^=0x1b;b>>=1;}return r&0xff;}
function kx(key){const Nk=key.length/4,Nr=Nk+6,w=new Uint8Array(16*(Nr+1));w.set(key);const rcon=[0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36];let i=Nk;const t=new Uint8Array(4);while(i<4*(Nr+1)){for(let k=0;k<4;k++)t[k]=w[(i-1)*4+k];if(i%Nk===0){const tmp=t[0];t[0]=S0[t[1]]^rcon[i/Nk-1];t[1]=S0[t[2]];t[2]=S0[t[3]];t[3]=S0[tmp];}else if(Nk===8&&i%Nk===4)for(let k=0;k<4;k++)t[k]=S0[t[k]];for(let k=0;k<4;k++)w[i*4+k]=w[(i-Nk)*4+k]^t[k];i++;}return {w,Nr};}
function eb(st,w,Nr){const s=st.slice();for(let k=0;k<16;k++)s[k]^=w[k];for(let r=1;r<Nr;r++){for(let k=0;k<16;k++)s[k]=S0[s[k]];sr(s);mc(s);for(let k=0;k<16;k++)s[k]^=w[r*16+k];}for(let k=0;k<16;k++)s[k]=S0[s[k]];sr(s);for(let k=0;k<16;k++)s[k]^=w[Nr*16+k];return s;}
function db(st,w,Nr){const s=st.slice();for(let k=0;k<16;k++)s[k]^=w[Nr*16+k];for(let r=Nr-1;r>=1;r--){isr(s);for(let k=0;k<16;k++)s[k]=S1[s[k]];for(let k=0;k<16;k++)s[k]^=w[r*16+k];imc(s);}isr(s);for(let k=0;k<16;k++)s[k]=S1[s[k]];for(let k=0;k<16;k++)s[k]^=w[k];return s;}
function sr(s){const t=[s[0],s[5],s[10],s[15],s[4],s[9],s[14],s[3],s[8],s[13],s[2],s[7],s[12],s[1],s[6],s[11]];for(let i=0;i<16;i++)s[i]=t[i];}
function isr(s){const t=[s[0],s[13],s[10],s[7],s[4],s[1],s[14],s[11],s[8],s[5],s[2],s[15],s[12],s[9],s[6],s[3]];for(let i=0;i<16;i++)s[i]=t[i];}
function mc(s){for(let c=0;c<4;c++){const o=c*4,a0_=s[o],a1_=s[o+1],a2_=s[o+2],a3_=s[o+3];s[o]=xt(a0_)^(xt(a1_)^a1_)^a2_^a3_;s[o+1]=a0_^xt(a1_)^(xt(a2_)^a2_)^a3_;s[o+2]=a0_^a1_^xt(a2_)^(xt(a3_)^a3_);s[o+3]=(xt(a0_)^a0_)^a1_^a2_^xt(a3_);}}
function imc(s){for(let c=0;c<4;c++){const o=c*4,a0_=s[o],a1_=s[o+1],a2_=s[o+2],a3_=s[o+3];s[o]=mul(a0_,14)^mul(a1_,11)^mul(a2_,13)^mul(a3_,9);s[o+1]=mul(a0_,9)^mul(a1_,14)^mul(a2_,11)^mul(a3_,13);s[o+2]=mul(a0_,13)^mul(a1_,9)^mul(a2_,14)^mul(a3_,11);s[o+3]=mul(a0_,11)^mul(a1_,13)^mul(a2_,9)^mul(a3_,14);}}
function ce(plainBytes,keyText,ivText){const {w,Nr}=kx(a0(keyText)),iv=a0(ivText),pad=16-(plainBytes.length%16),buf=new Uint8Array(plainBytes.length+pad);buf.set(plainBytes);for(let i=plainBytes.length;i<buf.length;i++)buf[i]=pad;const out=new Uint8Array(buf.length);let prev=iv;for(let i=0;i<buf.length;i+=16){const blk=buf.subarray(i,i+16).slice();for(let k=0;k<16;k++)blk[k]^=prev[k];const ct=eb(blk,w,Nr);out.set(ct,i);prev=ct;}return out;}
function cd(cipherBytes,keyText,ivText){const {w,Nr}=kx(a0(keyText)),iv=a0(ivText),out=new Uint8Array(cipherBytes.length);let prev=iv;for(let i=0;i<cipherBytes.length;i+=16){const blk=cipherBytes.subarray(i,i+16),pt=db(blk.slice(),w,Nr);for(let k=0;k<16;k++)pt[k]^=prev[k];out.set(pt,i);prev=blk;}const pad=out[out.length-1];return out.slice(0,out.length-(pad>0&&pad<=16?pad:0));}
const _e=(plainStr,keyText,ivText)=>a3(ce(a0(plainStr),keyText,ivText));
const _d=(b64str,keyText,ivText)=>a1(cd(a4(b64str),keyText,ivText));
const _b=(plainStr,keyB64)=>{const key=a4(keyB64);if(![16,24,32].includes(key.length))throw new Error('AES key '+key.length);const {w,Nr}=kx(key),p=a0(plainStr),pad=16-(p.length%16),buf=new Uint8Array(p.length+pad).fill(pad);buf.set(p);const out=new Uint8Array(buf.length);for(let i=0;i<buf.length;i+=16)out.set(eb(buf.subarray(i,i+16),w,Nr),i);return a3(out);};
function _n(){let s='';for(let i=0;i<8;i++)s+=Math.floor(Math.random()*10);return s;}

const _N=BigInt('0x'+_s('jaPSrhFoDSmV6Nf6QjUDdcG0+JnqDSxJatj3wOkBIkRjjbKK/BxoWHSV54CkQjMEfZKL/czgCCsfboClx7JQJUQ0zO/bqxlpXH+b4db5Rz4FfDiNrZ3pCHhNYYOmk+4EJUwuzbiK/xg4C3HH5Nn0QmJWQmKM+Mi8DyUXYYOnxeNSI1pynejW/hU9UyLEtoPxEjAqQmmI/c/lDCIVYYP1wLBQP1spn+iMqUgxAiWSs9H3RlkuQWGL/MjrUypGZNL1xrRMP1Esl7uK+xthVnPAsdOjvAh8TD2P+srrBChDY4Cmxv0ebVwol+7Z9kJhVXXEtIab7VwtRjqE/MvlCXMTNQ=='));
function mp(b,e,mo){let r=1n;b%=mo;while(e>0n){if(e&1n)r=(r*b)%mo;e>>=1n;b=(b*b)%mo;}return r;}
function _c(tel){const d=new Date(),p=x=>String(x).padStart(2,'0');const msg=a0(_s('2PCLr01mAA==')+tel+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds()));const eb_=[0,2];while(eb_.length<128-msg.length-1)eb_.push(1+Math.floor(Math.random()*255));eb_.push(0,...msg);const h=mp(BigInt('0x'+a2(eb_)),65537n,_N).toString(16).padStart(256,'0');const o=new Uint8Array(128);for(let i=0;i<128;i++)o[i]=parseInt(h.substr(i*2,2),16);return a3(o);}


// ────────────────────────────────────────────────────────────
// 错误分类 (types.ts)
// ────────────────────────────────────────────────────────────
class CmccError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; this.name = 'CmccError'; }
}
const num = v => { const n = parseFloat(String(v ?? '')); return Number.isFinite(n) ? n : undefined; };

// ────────────────────────────────────────────────────────────
// reka.fetch / reka.store 适配
// fetch 返回形态按 Almanac/Oil 样板: { status, headers, text(), json() }
// Set-Cookie 暴露方式未知, headerGet 兼容 Headers.get / getAll / 普通对象 / 数组
// ────────────────────────────────────────────────────────────
async function http(url, opts = {}) {
  let res;
  try {
    res = await reka.fetch(url, { timeout: 15, ...opts });
  } catch (e) {
    throw new CmccError('network', `fetch failed: ${(e && e.message) || e}`);
  }
  const status = res.status ?? 200;
  return {
    status,
    ok: res.ok !== undefined ? res.ok : status >= 200 && status < 300,
    headers: res.headers,
    text: async () => (typeof res.text === 'function' ? await res.text() : String(res.text ?? res.body ?? '')),
  };
}
function headerGet(res, name) {
  const h = res && res.headers;
  if (!h) return '';
  try { if (typeof h.get === 'function') { const v = h.get(name) || h.get(name.toLowerCase()); if (v) return Array.isArray(v) ? v.join(', ') : String(v); } } catch (_) {}
  try { if (typeof h.getAll === 'function') { const v = h.getAll(name); if (v) return Array.isArray(v) ? v.join(', ') : String(v); } } catch (_) {}
  if (Array.isArray(h)) {
    const hit = h.filter(x => String(x && (x.name || x[0])).toLowerCase() === name.toLowerCase())
      .map(x => x.value || x[1]).filter(Boolean);
    if (hit.length) return hit.join(', ');
  }
  if (typeof h === 'object') {
    for (const k of Object.keys(h)) if (k.toLowerCase() === name.toLowerCase()) {
      const v = h[k]; return Array.isArray(v) ? v.join(', ') : String(v ?? '');
    }
  }
  return '';
}
const store = {
  async get(key) {
    try {
      if (reka.store.getJSON) return await reka.store.getJSON(key);
      if (reka.store.get) { const v = await reka.store.get(key); return typeof v === 'string' ? JSON.parse(v) : v; }
    } catch (_) {}
    return null;
  },
  async set(key, value) {
    try {
      if (reka.store.setJSON) return await reka.store.setJSON(key, value);
      if (reka.store.set) return await reka.store.set(key, JSON.stringify(value));
    } catch (_) {}
  },
};
const CACHE_TTL_DEFAULT_MS = 5 * 60 * 1000;
const STALE_OK_MS = 6 * 60 * 60 * 1000;
const cacheKey = tel => `sanwang.v1.cache.${tel}`;

// ────────────────────────────────────────────────────────────
// 中国移动 (api.ts)
// ────────────────────────────────────────────────────────────
const CMCC_HOST_LOGIN = 'client.app.coc.10086.cn';
const CMCC_HOST_BIZ = 'clientaccess.10086.cn';
const CMCC_P_LOGIN = '/biz-orange/LN/uamrandcodelogin/autoLogin';
const CMCC_P_FEE = '/biz-orange/BN/payFeesQuery/getPayFeesQueryInfo';
const CMCC_P_REMAIN = '/biz-orange/BH/newPlanRemainQry/getNewPlanRemainQry';
const CMCC_P_POINTS = '/biz-orange/BN/scoreQueryService/getScoreQuery';
const CMCC_P_USER = '/biz-orange/BN/userInformationService/getUserInformation';
const CMCC_P_ACCOUNT = '/biz-orange/BH/accoutQry/getAccoutInfo';
// 运行时还原的常量串: [UA, SG, L1, L2, L3, B1, B2, B3] (与 api.ts 相同)
const [CMCC_UA, CMCC_SG, CMCC_L1, CMCC_L2, CMCC_L3, CMCC_B1, CMCC_B2, CMCC_B3] =
  _s('9/2DpUlEAS3F4YfsETNIcoqwutOxaXYQMtip07l+RVdmg6Ta8wldDC3B58zzDzZXba/2/pm9W3AScuH2k6REfgAs5fmPqEBmFizW6o+vLHMyLj7ayq6MZiwnOeWhp6Q9Riwcm+CqmB5gO3CWy7iQbQ4zEB3ryM+FSEsZAsjDortlHwgK4e6YuG14I3fU46K1HWEQPAuOyJqwVlgfZfjCxqFCW2Fxnrfe/B81UHSQsdb1HQsi').split('\n');

function cmccSignedHeaders(host, path, J, sid, qen) {
  const t = String(Date.now()), n = _n();
  const xk = JSON.parse(J).xk || '';
  const xtoken = _e(xk + '_' + path + '_' + t + '_' + n, CMCC_B1, CMCC_B3);
  return {
    'Content-Type': 'application/Json',
    'User-Agent': CMCC_UA,
    'x-qen': qen,
    'x-time': t,
    'x-nonce': n,
    'xs': _h('https://' + host + path + '_' + J + '_' + CMCC_SG),
    'x-token': xtoken,
    'x-sign': _h(xtoken + '_' + t + '_' + n + '_' + sid),
  };
}
function cmccParseRsp(text, key, iv) {
  try { return JSON.parse(_d(text, key, iv)); }
  catch (_) { throw new CmccError('schema', 'response not decodable'); }
}
// 静默换取会话 cookie (JSESSIONID / UID / ticketID), 存 store 下次复用
async function cmccRenewSession(entry) {
  const lo = JSON.parse(entry.login);
  lo.reqBody = { ...lo.reqBody, cellNum: _c(lo.tel), sysTime: String(Math.floor(Date.now() / 1000)) };
  const J = JSON.stringify(lo);
  const sid = [8, 4, 4, 4, 12].map(n => Array.from({ length: n }, () => ((Math.random() * 16) | 0).toString(16)).join('')).join('-');
  const path = entry.loginPath || CMCC_P_LOGIN;
  const headers = { ...cmccSignedHeaders(CMCC_HOST_LOGIN, path, J, sid, '14'), 'Cookie': 'JSESSIONID=' + sid };
  const res = await http('https://' + CMCC_HOST_LOGIN + path, { method: 'POST', headers, body: _e(J, CMCC_L1, CMCC_L3) });
  if (!res.ok) throw new CmccError('network', `HTTP ${res.status}`);
  const out = cmccParseRsp(await res.text(), CMCC_L2, CMCC_L3);
  if (out.retCode === '214100') throw new CmccError('risk', `${out.retDesc ?? ''} [214100]`);
  if (out.retCode !== '000000') throw new CmccError('auth', `${out.retDesc ?? ''} [${out.retCode}]`);
  const raw = headerGet(res, 'set-cookie');
  const cookie = ['JSESSIONID', 'UID', 'ticketID']
    .map(name => { const v = raw.match(new RegExp(name + '=([^;,\\s]+)'))?.[1]; return v ? `${name}=${v}` : ''; })
    .filter(Boolean).join('; ');
  if (!cookie.includes('JSESSIONID')) throw new CmccError('schema', 'login returned no session (reka.fetch 未暴露 Set-Cookie?)');
  await store.set(`sanwang.v1.cmcc.session.${entry.tel}`, { argHash: _h(entry.login), cookie });
  return cookie;
}
async function cmccBizCall(path, J, cookie) {
  const sid = cookie.match(/JSESSIONID=([^;]+)/)?.[1] ?? '';
  const headers = { ...cmccSignedHeaders(CMCC_HOST_BIZ, path, J, sid, '2'), 'Cookie': cookie };
  const res = await http('https://' + CMCC_HOST_BIZ + path, { method: 'POST', headers, body: _e(J, CMCC_B1, CMCC_B3) });
  if (!res.ok) throw new CmccError('network', `HTTP ${res.status}`);
  const out = cmccParseRsp(await res.text(), CMCC_B2, CMCC_B3);
  if (out.retCode === '410000') throw new CmccError('auth', '会话失效');
  if (out.retCode !== '000000' || !out.rspBody) throw new CmccError('schema', `${out.retDesc ?? ''} [${out.retCode}]`);
  return out.rspBody;
}
function cmccLedgerQuery(query) {
  const q = JSON.parse(query);
  const d = new Date();
  const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  return JSON.stringify({ ...q, reqBody: { ...q.reqBody, beginMonth: month, endMonth: month } });
}
const CMCC_BRANDS = { '01': '全球通', '02': '神州行', '03': '动感地带', '09': '动感地带' };
function cmccToMB(v, unit) { const n = parseFloat(v ?? '0') || 0; return unit === '04' ? n * 1024 : n; }
function parseNetYears(v) {
  const m = String(v ?? '').match(/^(?:(\d+)年)?(?:(\d+)个月)?$/);
  if (!m || (!m[1] && !m[2])) return undefined;
  return Number(m[1] ?? 0) + Number(m[2] ?? 0) / 12;
}
function cmccParseLedger(book) {
  const items = [];
  for (const acc of book?.accoutQryInfo ?? []) {
    for (const v of Object.values(acc ?? {})) {
      if (!Array.isArray(v) || v[0]?.expendNum === undefined) continue;
      for (const x of v) {
        const amount = num(x.expendNum);
        const m = String(x.expendTime ?? '').match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})/);
        if (amount === undefined || !m) continue;
        items.push({ name: String(x.expendName ?? ''), amount, time: new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() });
      }
    }
  }
  return items.length ? items.sort((a, b) => b.time - a.time) : undefined;
}
async function loadCmcc(entry) {
  const lo = JSON.parse(entry.login);
  const query = JSON.stringify({ ...lo, reqBody: { cellNum: lo.tel } });
  const queryAll = async cookie => {
    const [fee, ledger, remain, points, user] = await Promise.all([
      cmccBizCall(CMCC_P_FEE, query, cookie),
      cmccBizCall(CMCC_P_ACCOUNT, cmccLedgerQuery(query), cookie).catch(() => null),
      cmccBizCall(CMCC_P_REMAIN, query, cookie),
      cmccBizCall(CMCC_P_POINTS, query, cookie).catch(() => null),
      cmccBizCall(CMCC_P_USER, query, cookie).catch(() => null),
    ]);
    const book = ledger?.accoutQryInfoHis?.[0];
    const balance = num(book?.allThisMonthBill) ?? num(fee?.balance);
    if (balance === undefined) throw new CmccError('schema', 'missing balance');
    const flows = remain?.newPlanRemainQryRes?.planRemianFlowListRes?.planRemianFlowRes ?? [];
    const part = type => {
      const f = flows.find(x => x.flowtype === type);
      if (!f) return undefined;
      return { totalMB: cmccToMB(f.flowSumNum, f.unit), usedMB: cmccToMB(f.flowUsdNum, f.unit), remainMB: cmccToMB(f.flowRemainNum, f.unit) };
    };
    const v = remain?.newPlanRemainQryRes?.planRemianVoiceListRes?.planRemianVoiceInfoRes?.[0];
    const u = user?.userInfo;
    return {
      balance,
      monthFee: num(book?.allThisMonthOutBill) ?? num(fee?.payAmount),
      general: part('0'), targeted: part('1'),
      voice: v ? { total: num(v.voiceSumNum) ?? 0, used: num(v.voiceUsdNum) ?? 0, remain: num(v.voiceRemainNum) ?? 0 } : undefined,
      points: num(points?.pointValue),
      user: u ? { brand: CMCC_BRANDS[u.userBrand], starLevel: num(u.starLevel), starScore: num(u.starScore), channel: u.userChannel || undefined, netYears: parseNetYears(u.userAge) } : undefined,
      ledger: cmccParseLedger(book),
      phoneTail: entry.tel.slice(-4), stale: false, fetchedAt: Date.now(),
    };
  };
  const saved = await store.get(`sanwang.v1.cmcc.session.${entry.tel}`);
  const cookie = saved && saved.argHash === _h(entry.login) ? saved.cookie : null;
  try {
    return await queryAll(cookie ?? await cmccRenewSession(entry));
  } catch (e) {
    if (!cookie) throw e;
    return queryAll(await cmccRenewSession(entry));
  }
}

// ────────────────────────────────────────────────────────────
// 中国联通 (unicom.ts)
// ────────────────────────────────────────────────────────────
const UNI_ORIGIN = 'https://m.client.10010.com';
const UNI_MXX = 'https://mxx.client.10010.com';
const UNI_VERSION = 'iphone_c@13.0200';
const UNI_UA = `ChinaUnicom4.x/13.2 (com.chinaunicom.mobilebusiness; iOS 18.0) Alamofire/4.7.3 unicom{version:${UNI_VERSION}}`;
const UNI_PROVINCE = {
  '011': '北京', '013': '天津', '018': '河北', '019': '山西', '010': '内蒙古', '091': '辽宁', '090': '吉林', '097': '黑龙江',
  '031': '上海', '034': '江苏', '036': '浙江', '030': '安徽', '038': '福建', '075': '江西', '017': '山东', '076': '河南',
  '071': '湖北', '074': '湖南', '051': '广东', '059': '广西', '050': '海南', '083': '重庆', '081': '四川', '085': '贵州',
  '086': '云南', '079': '西藏', '084': '陕西', '087': '甘肃', '070': '青海', '088': '宁夏', '089': '新疆',
};
async function uniCall(url, cookie, body, type = 'application/x-www-form-urlencoded') {
  const headers = { 'User-Agent': UNI_UA, Accept: 'application/json', Cookie: cookie };
  if (body !== undefined) headers['Content-Type'] = type;
  const res = await http(url, body === undefined ? { method: 'GET', headers } : { method: 'POST', headers, body });
  if (!res.ok) throw new CmccError('network', `HTTP ${res.status}`);
  const text = await res.text();
  if (/^\s*99999[89]\s*$/.test(text)) throw new CmccError('auth', `登录失效 [${text.trim()}]`);
  try { return JSON.parse(text); } catch (_) { throw new CmccError('schema', 'response not JSON'); }
}
function uniMergeCookies(old, setCookie) {
  const jar = new Map();
  for (const part of String(old).split(';')) {
    const i = part.indexOf('=');
    if (i > 0) jar.set(part.slice(0, i).trim(), part.slice(i + 1).trim());
  }
  for (const line of String(setCookie).split(/,\s*(?=[^;,\s=]+=)/)) {
    const pair = line.split(';')[0];
    const i = pair.indexOf('=');
    if (i > 0) jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
  }
  return [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
}
// token_online 换新 Cookie; 新 token 必须存回 store, 下次用新的
async function uniRelogin(entry, cred) {
  if (!cred.appId || !cred.token) throw new CmccError('auth', '没有自动续期凭证');
  const res = await http(UNI_ORIGIN + '/mobileService/onLine.htm', {
    method: 'POST',
    headers: { 'User-Agent': UNI_UA, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `appId=${encodeURIComponent(cred.appId)}&token_online=${encodeURIComponent(cred.token)}&version=${UNI_VERSION}`,
  });
  if (!res.ok) throw new CmccError('network', `HTTP ${res.status}`);
  let out;
  try { out = JSON.parse(await res.text()); } catch (_) { throw new CmccError('auth', '续登失败'); }
  if (String(out.code) !== '0') throw new CmccError('auth', `续登失败 [${out.code}]`);
  const cookie = uniMergeCookies(cred.cookie, headerGet(res, 'set-cookie'));
  if (!/(^|; )ecs_token=/.test(cookie)) throw new CmccError('schema', 'login returned no ecs_token (reka.fetch 未暴露 Set-Cookie?)');
  const next = { appId: cred.appId, token: out.token_online || cred.token, cookie };
  await store.set(`sanwang.v1.unicom.cred.${entry.tel}`, { argHash: entry.argHash, cred: next });
  return cookie;
}
function uniParseFees(tree) {
  const d = new Date();
  const time = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const items = [];
  const walk = x => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== 'object') return;
    const amount = num(x.bill?.realfee);
    if (x.bill?.integrateitem && amount) items.push({ name: String(x.bill.integrateitem), amount, time });
    Object.values(x).forEach(walk);
  };
  walk(tree);
  return items.length ? items.sort((a, b) => b.amount - a.amount) : undefined;
}
async function loadUnicom(entry) {
  // 参数没变时优先用 store 里续期过的凭证; 参数改了 (重新粘贴) 以参数为准
  const saved = await store.get(`sanwang.v1.unicom.cred.${entry.tel}`);
  const cred = saved && saved.argHash === entry.argHash && saved.cred ? saved.cred : entry.cred;
  const queryAll = async cookie => {
    const optional = p => p.catch(e => { if (e instanceof CmccError && e.kind === 'auth') throw e; return null; });
    const form = 'language=chinese&channel=client';
    const tel = entry.tel;
    const [summary, detail, bal, pkg, mine, info] = await Promise.all([
      uniCall(UNI_ORIGIN + `/mobileserviceimportant/home/queryUserInfoSeven?version=${UNI_VERSION}&desmobiel=${tel}&showType=0`, cookie),
      optional(uniCall(UNI_ORIGIN + '/servicequerybusiness/operationservice/queryOcsPackageFlowLeftContentRevisedInJune', cookie, '')),
      optional(uniCall(UNI_MXX + '/servicequerybusiness/balancenew/accountBalancenew.htm', cookie, form)),
      optional(uniCall(UNI_MXX + '/servicequerybusiness/queryPackage/myPackage', cookie, form)),
      optional(uniCall(UNI_ORIGIN + '/clientMyPage/v1/api/getMyUnicomDate', cookie, JSON.stringify({ version: UNI_VERSION }), 'application/json')),
      optional(uniCall(UNI_MXX + '/servicequerybusiness/query/myInformationForMine', cookie, form)),
    ]);
    if (summary.code !== 'Y') throw new CmccError('auth', `余额查询返回 ${summary.code}`);
    const items = summary?.data?.dataList ?? [];
    const item = type => items.find(x => x.type === type);
    const balance = num(item('fee')?.number);
    if (balance === undefined) throw new CmccError('schema', 'missing balance');
    const part = type => {
      const f = (detail?.flowSumList ?? []).find(x => String(x.flowtype) === type);
      const used = num(f?.xusedvalue), remain = num(f?.xcanusevalue);
      if (used === undefined || remain === undefined) return undefined;
      return { totalMB: used + remain, usedMB: used, remainMB: remain };
    };
    const v = (detail?.resources ?? []).find(x => String(x.type).toLowerCase() === 'voice');
    const vRemain = num(v?.remainResource), vUsed = num(v?.userResource);
    const member = String(mine?.data?.levelTitle ?? '') || undefined;
    const code = cookie.match(/(?:^|;\s*)city=(\d{2,3})\|/)?.[1]?.padStart(3, '0');
    const channel = code && UNI_PROVINCE[code] ? `${UNI_PROVINCE[code]}联通` : undefined;
    const open = String(info?.data?.numberInfo?.opendate ?? '').match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
    const netYears = open ? Math.floor((Date.now() - new Date(+open[1], +open[2] - 1, +open[3]).getTime()) / 3.15576e9) / 10 : undefined;
    const name = String(pkg?.data?.productName ?? '').replace(/套餐$/, '');
    return {
      balance,
      monthFee: num(bal?.realfeecust),
      general: part('1'), targeted: part('2'),
      voice: vRemain !== undefined && vUsed !== undefined ? { total: vRemain + vUsed, used: vUsed, remain: vRemain } : undefined,
      points: num(item('point')?.number),
      user: name || member || channel || netYears !== undefined ? { brand: name || undefined, member, channel, netYears } : undefined,
      ledger: uniParseFees(bal?.realTimeFeeSpecialFlagThree),
      phoneTail: tel.slice(-4), stale: false, fetchedAt: Date.now(),
    };
  };
  try {
    return await queryAll(cred.cookie);
  } catch (e) {
    if (!(e instanceof CmccError) || e.kind !== 'auth') throw e;
    return queryAll(await uniRelogin(entry, cred));
  }
}

// ────────────────────────────────────────────────────────────
// 中国电信 (telecom.ts)
// ────────────────────────────────────────────────────────────
const TEL_URL_LOGIN = 'https://appgologin.189.cn:9031/login/client/userLoginNormal';
const TEL_URL_QUERY = 'https://appfuwu.189.cn:9021/query/';
const TEL_CLIENT_TYPE = '#12.2.0#channel50#iPhone 14 Pro#';
const TEL_HEAD = { shopId: '20002', source: '110003', sourcePassword: 'Sid98s' };
const TEL_RSA_N = BigInt('0xc190b4f5e53855833ebf34e97ab3c18d3e87dd5b359b0a45a791a026eced8b8e43351fb74cbf3922a9dc54d368da9864472d7fd934c0971e73dc5bfb0386214204dd7ca85bf2f20e9561bf50b6ba08d3d7b5efab3e642b62bfb85b8a7d9c0938fdf625299c4968666d7d9701f2a3af6ee543223cca6ad3f5ca04ef2562137f83');
const telShift = s => [...String(s)].map(c => String.fromCharCode(c.charCodeAt(0) + 2)).join('');
function telStamp() {
  const d = new Date(Date.now() + 8 * 3600e3);
  const p = n => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}`;
}
function telBase64(bytes) {
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (i + 1 < bytes.length ? B64[(n >> 6) & 63] : '=') + (i + 2 < bytes.length ? B64[n & 63] : '=');
  }
  return out;
}
function telRsa(text) {
  const msg = [...text].map(c => c.charCodeAt(0));
  if (msg.some(c => c > 0x7e)) throw new CmccError('schema', '服务密码只能是数字或英文字符');
  const k = 128;
  if (msg.length > k - 11) throw new CmccError('schema', '服务密码太长');
  const block = [0, 2];
  while (block.length < k - msg.length - 1) block.push(1 + Math.floor(Math.random() * 255));
  block.push(0, ...msg);
  let m = BigInt('0x' + block.map(b => b.toString(16).padStart(2, '0')).join(''));
  let r = 1n, e = 65537n;
  while (e > 0n) { if (e & 1n) r = (r * m) % TEL_RSA_N; m = (m * m) % TEL_RSA_N; e >>= 1n; }
  return telBase64(r.toString(16).padStart(k * 2, '0').match(/../g).map(h => parseInt(h, 16)));
}
async function telPost(url, body) {
  const res = await http(url, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) throw new CmccError('network', `HTTP ${res.status}`);
  try { return JSON.parse(text); } catch (_) { throw new CmccError('schema', '电信接口返回的不是 JSON'); }
}
async function telQuery(entry, cred, code = 'qryImportantData', fields) {
  const fieldData = fields ?? { provinceCode: cred.provinceCode ?? '', cityCode: cred.cityCode ?? '', shopId: TEL_HEAD.shopId, isChinatelecom: '0' };
  const res = await telPost(TEL_URL_QUERY + code, {
    content: { fieldData: { ...fieldData, account: telShift(entry.tel) }, attach: 'test' },
    headerInfos: { code, clientType: TEL_CLIENT_TYPE, timestamp: telStamp(), ...TEL_HEAD, userLoginName: telShift(entry.tel), token: cred.token },
  });
  const r = res?.responseData;
  return r?.resultCode === '0000' && r?.data ? r.data : null;
}
// 用服务密码登录, 新 token 存 store (密码本身只在模块参数里, 不进 store)
async function telLogin(entry) {
  const ts = telStamp().slice(0, 12) + '00';
  const { tel, password, device } = entry;
  if (!device) throw new CmccError('auth', '电信登录失败: 没填已授权的设备 ID');
  const res = await telPost(TEL_URL_LOGIN, {
    content: {
      fieldData: {
        accountType: '',
        authentication: telShift(password),
        deviceUid: `3${tel}`,
        androidId: telShift(device),
        isChinatelecom: '0',
        loginAuthCipherAsymmertric: telRsa(`iPhone 14 15.4.0${device.slice(0, 12)}${tel}${ts}${password}0$$$0.`),
        loginType: '4',
        phoneNum: telShift(tel),
        systemVersion: '15.4.0',
      },
      attach: 'iPhone',
    },
    headerInfos: { code: 'userLoginNormal', clientType: TEL_CLIENT_TYPE, timestamp: ts, ...TEL_HEAD, userLoginName: telShift(tel) },
  });
  const r = res?.responseData;
  const ok = r?.data?.loginSuccessResult;
  if (r?.resultCode !== '0000' || !ok?.token) {
    const why = [r?.resultCode, r?.resultDesc].filter(Boolean).join(' ') || '无返回码';
    if (r?.resultCode === '3006') throw new CmccError('auth', `电信登录失败: ${why} (设备 ID 没授权或已失效, 需在 Scripting 三网组件里重新短信授权)`);
    throw new CmccError('auth', `电信登录失败: ${why}`);
  }
  const cred = { token: String(ok.token), provinceCode: String(ok.provinceCode ?? ''), cityCode: String(ok.cityCode ?? '') };
  await store.set(`sanwang.v1.telecom.cred.${tel}`, { argHash: _h(tel + '|' + device), ...cred });
  return cred;
}
function telParseFees(bars) {
  const d = new Date();
  const time = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const items = (Array.isArray(bars) ? bars : [])
    .map(b => ({ name: String(b?.title ?? ''), amount: num(b?.barRightSubTitle) ?? 0, time }))
    .filter(x => x.name && x.amount);
  return items.length ? items.sort((a, b) => b.amount - a.amount) : undefined;
}
async function loadTelecom(entry) {
  const saved = await store.get(`sanwang.v1.telecom.cred.${entry.tel}`);
  let cred = saved && saved.argHash === _h(entry.tel + '|' + entry.device) && saved.token ? saved : null;
  let data = cred ? await telQuery(entry, cred) : null;
  if (!data) {
    cred = await telLogin(entry);
    data = await telQuery(entry, cred);
    if (!data) throw new CmccError('auth', '登录后查询仍失败');
  }
  const pkg = await telQuery(entry, cred, 'userFluxPackage', { queryFlag: '0', accessAuth: '1' }).catch(() => null);
  const idx = data?.balanceInfo?.indexBalanceDataInfo;
  const balance = num(idx?.balance);
  if (balance === undefined) throw new CmccError('schema', 'missing balance');
  const arrear = num(idx?.arrear) ?? 0;
  const part = f => {
    const used = num(f?.used), remain = num(f?.balance);
    if (used === undefined || remain === undefined || used + remain <= 0) return undefined;
    return { totalMB: (used + remain) / 1024, usedMB: used / 1024, remainMB: remain / 1024 };
  };
  const brand = String(pkg?.mainProductOFFInfo?.productOFFName ?? '').replace(/[（(].*$/, '').trim();
  const v = data?.voiceInfo?.voiceDataInfo;
  const vUsed = num(v?.used), vRemain = num(v?.balance);
  const vTotal = num(v?.total) || (vUsed ?? 0) + (vRemain ?? 0);
  return {
    balance: balance >= 0 && arrear > 0 ? balance - arrear : balance,
    monthFee: num(data?.balanceInfo?.phoneBillRegion?.subTitleHh),
    general: part(data?.flowInfo?.commonFlow),
    targeted: part(data?.flowInfo?.specialAmount),
    voice: vTotal > 0 && vUsed !== undefined && vRemain !== undefined ? { total: vTotal, used: vUsed, remain: vRemain } : undefined,
    points: num(data?.integralInfo?.integral),
    user: brand ? { brand } : undefined,
    ledger: telParseFees(data?.balanceInfo?.phoneBillBars),
    phoneTail: entry.tel.slice(-4), stale: false, fetchedAt: Date.now(),
  };
}

// ────────────────────────────────────────────────────────────
// 凭证解析 (模块参数 → 账号列表)
// ────────────────────────────────────────────────────────────
const CARRIER_NAME = { cmcc: '中国移动', unicom: '中国联通', telecom: '中国电信' };
function parseJsonArg(raw, label) {
  const s = String(raw ?? '').trim();
  if (!s) return null;
  try { return JSON.parse(s); }
  catch (_) { throw new CmccError('schema', `${label} 不是合法 JSON, 检查粘贴是否完整`); }
}
function parseEntries(args) {
  const entries = [];
  const seen = new Set();
  const push = e => { if (e.tel && !seen.has(e.tel)) { seen.add(e.tel); entries.push(e); } };

  // 移动: 单个信封对象, 或信封数组 (元素为对象或 JSON 字符串), 与 BoxJS cmcc_login 同格式
  const cmccRaw = parseJsonArg(args['cmcc-login'], '移动登录信封');
  if (cmccRaw) {
    let paths = {};
    const pathRaw = String(args['cmcc-login-path'] ?? '').trim();
    if (pathRaw.startsWith('{')) paths = parseJsonArg(pathRaw, '移动续登路径') || {};
    for (const item of Array.isArray(cmccRaw) ? cmccRaw : [cmccRaw]) {
      const login = typeof item === 'string' ? item : JSON.stringify(item);
      let obj;
      try { obj = JSON.parse(login); } catch (_) { throw new CmccError('schema', '移动登录信封格式不对'); }
      if (!obj.xk || !obj.tel) throw new CmccError('schema', '移动登录信封缺 xk/tel, 检查粘贴是否完整');
      const tel = String(obj.tel);
      push({ carrier: 'cmcc', tel, login, loginPath: paths[tel] || (pathRaw && !pathRaw.startsWith('{') ? pathRaw : '') });
    }
  }
  // 联通: { appId, token, cookie } 或其数组, 与 BoxJS unicom_login 同格式; 手机号取 Cookie 的 c_mobile
  const uniRaw = parseJsonArg(args['unicom-cred'], '联通凭证');
  if (uniRaw) {
    for (const item of Array.isArray(uniRaw) ? uniRaw : [uniRaw]) {
      const c = typeof item === 'string' ? JSON.parse(item) : item;
      const tel = String(c.tel || c.phone || c.cookie?.match(/(?:^|;\s*)c_mobile=(1\d{10})/)?.[1] || '');
      if (!tel || !c.cookie) throw new CmccError('schema', '联通凭证缺 cookie 或 Cookie 里没有 c_mobile');
      const cred = { appId: c.appId ?? '', token: c.token ?? '', cookie: c.cookie };
      push({ carrier: 'unicom', tel, cred, argHash: _h(JSON.stringify(cred)) });
    }
  }
  // 电信: 手机号 + 服务密码 + 已短信授权的设备 ID
  const telPhone = String(args['telecom-phone'] ?? '').trim();
  if (telPhone) {
    if (!/^1\d{10}$/.test(telPhone)) throw new CmccError('schema', '电信手机号格式不对');
    const password = String(args['telecom-password'] ?? '');
    const device = String(args['telecom-device'] ?? '').trim();
    if (!password) throw new CmccError('schema', '电信服务密码为空');
    if (!device) throw new CmccError('schema', '电信设备 ID 为空 (需先在 Scripting 三网组件里短信授权)');
    push({ carrier: 'telecom', tel: telPhone, password, device });
  }
  return entries;
}

// ────────────────────────────────────────────────────────────
// 面板
// ────────────────────────────────────────────────────────────
const formatFlow = mb => mb >= 1024 ? `${(mb / 1024).toFixed(2)}G` : `${Number(mb.toFixed(1))}M`;
const formatMoney = n => `${n < 0 ? '-¥' : '¥'}${Math.abs(n).toFixed(2)}`;
const pad2 = n => String(n).padStart(2, '0');
const timeText = ms => { const d = new Date(ms); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const ratioTone = r => r < 0.1 ? 'bad' : r < 0.3 ? 'warn' : 'good';

function accountChildren(entry, account, showDetail) {
  const u = account.user || {};
  const sub = [u.brand, u.member, u.channel,
    u.starLevel !== undefined ? `${u.starLevel}星` : '',
    u.netYears !== undefined ? `网龄${Number(u.netYears.toFixed(1))}年` : '',
  ].filter(Boolean).join(' · ');
  const rows = [
    { type: 'hstack', spacing: 8, align: 'center', children: [
      { type: 'text', style: 'body', weight: 'bold', text: `${CARRIER_NAME[entry.carrier]} ••••${account.phoneTail}` },
      ...(account.stale ? [{ type: 'badge', text: `缓存 ${timeText(account.fetchedAt)}`, tone: 'warn' }] : []),
      { type: 'spacer' },
      ...(sub ? [{ type: 'text', style: 'caption', color: 'secondary', text: sub }] : []),
    ]},
    { type: 'hstack', spacing: 8, align: 'center', children: [
      { type: 'text', style: 'caption', color: 'secondary', text: '余额' },
      { type: 'text', style: 'headline', weight: 'bold', monospacedDigits: true,
        color: account.balance < 0 ? 'bad' : account.balance < 10 ? 'warn' : 'good', text: formatMoney(account.balance) },
      { type: 'spacer' },
      ...(account.monthFee !== undefined
        ? [{ type: 'text', style: 'caption', color: 'secondary', text: `本月消费 ${formatMoney(account.monthFee)}` }] : []),
      ...(showDetail && account.points !== undefined
        ? [{ type: 'text', style: 'caption', color: 'secondary', text: `积分 ${account.points}` }] : []),
    ]},
  ];
  const usageRow = (label, remainText, totalText, ratio) => {
    rows.push({ type: 'hstack', spacing: 8, align: 'center', children: [
      { type: 'text', style: 'caption', weight: 'bold', color: 'secondary', text: label },
      { type: 'text', style: 'body', monospacedDigits: true, text: `剩 ${remainText}` },
      { type: 'spacer' },
      { type: 'text', style: 'caption', color: 'secondary', monospacedDigits: true, text: `共 ${totalText}` },
    ]});
    if (ratio !== undefined && Number.isFinite(ratio)) {
      rows.push({ type: 'progress', value: Math.max(0, Math.min(1, ratio)), height: 5, tone: ratioTone(ratio) });
    }
  };
  if (account.general) usageRow('通用流量', formatFlow(account.general.remainMB), formatFlow(account.general.totalMB),
    account.general.totalMB > 0 ? account.general.remainMB / account.general.totalMB : undefined);
  if (account.targeted && account.targeted.totalMB > 0) usageRow('定向流量', formatFlow(account.targeted.remainMB), formatFlow(account.targeted.totalMB),
    account.targeted.remainMB / account.targeted.totalMB);
  if (account.voice && account.voice.total > 0) usageRow('语音', `${Math.round(account.voice.remain)}分钟`, `${Math.round(account.voice.total)}分钟`,
    account.voice.remain / account.voice.total);
  if (showDetail && account.ledger && account.ledger.length) {
    const top = account.ledger.slice(0, 3).map(x => `${x.name} ${formatMoney(x.amount)}`).join(' · ');
    rows.push({ type: 'text', style: 'caption', color: 'secondary', text: `本月扣费 ${top}`, lines: 2 });
  }
  return rows;
}
function accountContentLine(entry, account) {
  const parts = [`${CARRIER_NAME[entry.carrier]} ••••${account.phoneTail} 余额${formatMoney(account.balance)}`];
  if (account.general) parts.push(`通用剩${formatFlow(account.general.remainMB)}`);
  if (account.targeted && account.targeted.totalMB > 0) parts.push(`定向剩${formatFlow(account.targeted.remainMB)}`);
  if (account.voice && account.voice.total > 0) parts.push(`语音剩${Math.round(account.voice.remain)}分钟`);
  if (account.stale) parts.push(`(缓存 ${timeText(account.fetchedAt)})`);
  return parts.join(' · ');
}
const ERROR_LABEL = { no_cred: '未配置', auth: '凭证失效', risk: '风控验证', network: '网络失败', schema: '数据异常' };

export default async function (ctx) {
  const args = (ctx && ctx.args) || {};
  const title = String(args.title ?? '').trim() || '三网话费流量';
  const showDetail = args['show-detail'] !== false;
  const cacheMinutes = num(args['cache-minutes']);
  const cacheTtlMs = cacheMinutes !== undefined ? Math.max(0, cacheMinutes) * 60000 : CACHE_TTL_DEFAULT_MS;
  const shell = (tone, content, children) => ({
    title, icon: 'simcard.fill', tone, chrome: 'minimal', content,
    view: { type: 'vstack', spacing: 8, padding: 12, background: 'well', cornerRadius: 20, border: true, children },
  });
  const header = badgeText => ({ type: 'hstack', spacing: 8, align: 'center', children: [
    { type: 'icon', symbol: 'simcard.fill', size: 16, color: 'accent' },
    { type: 'text', style: 'headline', weight: 'bold', text: title },
    { type: 'spacer' },
    ...(badgeText ? [{ type: 'badge', text: badgeText, tone: 'neutral' }] : []),
  ]});

  let entries;
  try {
    entries = parseEntries(args);
  } catch (e) {
    const msg = (e && e.message) || String(e);
    return shell('error', `凭证参数有误：${msg}`, [
      header(''),
      { type: 'text', style: 'body', color: 'bad', text: `凭证参数有误：${msg}`, lines: 3 },
    ]);
  }
  if (!entries.length) {
    const guide = [
      '在模块参数里至少填一家凭证：',
      '移动：粘贴 BoxJS cmcc_login 的登录信封 JSON',
      '联通：粘贴 BoxJS unicom_login 的凭证 JSON',
      '电信：手机号 + 服务密码 + 已授权设备 ID',
    ];
    return shell('warn', guide.join('\n'), [
      header('未配置'),
      ...guide.map((t, i) => ({ type: 'text', style: i ? 'caption' : 'body', color: i ? 'secondary' : undefined, text: t, lines: 2 })),
    ]);
  }

  const results = await Promise.all(entries.map(async entry => {
    const cached = await store.get(cacheKey(entry.tel));
    if (cached && Date.now() - cached.fetchedAt < cacheTtlMs) return { entry, account: { ...cached, stale: false } };
    try {
      const account = entry.carrier === 'telecom' ? await loadTelecom(entry)
        : entry.carrier === 'unicom' ? await loadUnicom(entry) : await loadCmcc(entry);
      await store.set(cacheKey(entry.tel), account);
      return { entry, account };
    } catch (e) {
      if (cached && Date.now() - cached.fetchedAt < STALE_OK_MS) return { entry, account: { ...cached, stale: true }, error: e };
      return { entry, error: e };
    }
  }));

  const children = [header(`${entries.length}个号 · ${timeText(Date.now())}`)];
  const lines = [];
  let anyError = false, anyStale = false;
  for (const { entry, account, error } of results) {
    if (account) {
      children.push(...accountChildren(entry, account, showDetail));
      lines.push(accountContentLine(entry, account));
      if (account.stale) anyStale = true;
    }
    if (error) {
      anyError = true;
      const label = ERROR_LABEL[error.kind] || '查询失败';
      const msg = `${CARRIER_NAME[entry.carrier]} ••••${entry.tel.slice(-4)} ${label}：${error.message || error}`;
      children.push({ type: 'text', style: 'caption', color: account ? 'warn' : 'bad', text: msg, lines: 3 });
      if (!account) lines.push(msg);
    }
  }
  return shell(anyError && !results.some(r => r.account) ? 'error' : anyError || anyStale ? 'warn' : 'accent',
    lines.join('\n'), children);
}

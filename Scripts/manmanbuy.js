/*
慢慢买签到 + 大转盘（Quantumult X）

使用方法：
1. 订阅获取凭证重写（https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/rewrite/manmanbuy.snippet），打开慢慢买 App 进入签到页，
   触发签到/签到信息请求后自动保存凭证；再进一次大转盘页面保存大转盘账号。
2. 凭证保存成功后可关闭获取凭证重写，定时任务每天自动签到。
3. 凭证失效时重新启用获取凭证重写，进 App 签到页刷新一次即可。

接口说明：
- 签到：POST basic-ucenter.manmanbuy.com/user/sign（附带 sign/info 查积分、luckBox 幸运盒子）
- 签名：token = MD5(encodeURIComponent(SECRET + 参数排序拼接大写 + SECRET)).toUpperCase()
        算法源自京东比价脚本 wf021325/qx jd_price.js，已用抓包样本验证
- 大转盘：先 tokenlogin 建会话（两个 Set-Cookie 都要带），再 get_userinfo 查次数、lottery 抽奖
- 凭证只保存在本机 $prefs，不写死在脚本里

[task_local]
15 8 * * * https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/manmanbuy.js, tag=慢慢买签到, img-url=https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/img/manmanbuy.png, enabled=true

[rewrite_local]
^https:\/\/basic-ucenter\.manmanbuy\.com\/user\/sign url script-request-body https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/manmanbuy-cookie.js
^https:\/\/apph5\.manmanbuy\.com\/(taolijin\/login|h5\/zhuanpan\/index)\.aspx url script-request-body https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/manmanbuy-cookie.js

[mitm]
hostname = basic-ucenter.manmanbuy.com, apph5.manmanbuy.com
*/
const $ = new Env('慢慢买签到');

// ===== 抓包凭证 =====
const body0 = $.getdata('manmanbuy_sign_body') || '';
const cookie = $.getdata('manmanbuy_cookie') || '';
const zpUser = $.getdata('manmanbuy_zp_user') || '';
let zpDevice = $.getdata('manmanbuy_zp_device') || '';

// ===== 常量 =====
const SECRET_KEY = '3E41D1331F5DDAFCD0A38FE2D52FF66F';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 - mmbWebBrowse - ios';
const SIGN_API = 'https://basic-ucenter.manmanbuy.com';
const ZP_API = 'https://apph5.manmanbuy.com/h5/zhuanpan/index.aspx';
const ZP_LOGIN = 'https://apph5.manmanbuy.com/taolijin/login.aspx';
const SIGN_NAMES = { '/user/sign': '签到', '/user/sign/info': '签到信息', '/user/sign/luckBox': '幸运盒子' };
const ZP_NAMES = { tokenlogin: '登录', get_userinfo: '查询次数', lottery: '抽奖' };

// ===== 工具 =====
const encodeForm = obj =>
  Object.keys(obj).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(obj[k])).join('&');

function parseQuery(qs) {
  const o = {};
  (qs || '').split('&').forEach(pair => {
    const i = pair.indexOf('=');
    if (i <= 0) return;
    try { o[decodeURIComponent(pair.slice(0, i))] = decodeURIComponent(pair.slice(i + 1)); }
    catch (e) { o[pair.slice(0, i)] = pair.slice(i + 1); }
  });
  return o;
}

function signToken(params) {
  const s = Object.keys(params)
    .filter(k => params[k] !== '' && k.toLowerCase() !== 'token')
    .sort()
    .map(k => k.toUpperCase() + String(params[k]).toUpperCase())
    .join('');
  return md5(encodeURIComponent(SECRET_KEY + s + SECRET_KEY)).toUpperCase();
}

const parseJson = (body, fallback) => {
  try { return JSON.parse(body); } catch (e) { return fallback; }
};

// ===== 签到接口 =====
const baseParams = parseQuery(body0);
{
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  baseParams.signDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} 00:00:00`;
  if (!baseParams.isReSign) baseParams.isReSign = 'false';
  if (!baseParams.c_inWeb) baseParams.c_inWeb = 'true';
  if (!baseParams.jsoncallback) baseParams.jsoncallback = '?';
}

async function signPost(path) {
  const p = Object.assign({}, baseParams, { t: String(Date.now()) });
  p.token = signToken(p);
  const r = await $.http.post({
    url: SIGN_API + path,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Cookie': cookie, 'User-Agent': UA },
    body: encodeForm(p),
    timeout: 15000
  });
  $.log(`${SIGN_NAMES[path] || path} HTTP ${r.statusCode}`);
  return parseJson(r.body, { msg: r.body });
}

// ===== 大转盘接口 =====
let zpCookie = '';

async function zpPost(data, url) {
  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
    'Origin': 'https://apph5.manmanbuy.com',
    'Referer': ZP_API,
    'User-Agent': UA
  };
  if (zpCookie) {
    headers.Cookie = zpCookie
      .split(/,(?=\s*[A-Za-z0-9_.-]+=)/)
      .map(s => s.split(';')[0].trim())
      .join('; ');
  }
  const r = await $.http.post({ url: url || ZP_API, headers, body: encodeForm(data), timeout: 15000 });
  $.log(`大转盘${ZP_NAMES[data.action] || data.action} HTTP ${r.statusCode}`);
  if (data.action === 'tokenlogin') {
    zpCookie = (r.headers && (r.headers['Set-Cookie'] || r.headers['set-cookie'])) || '';
  }
  return parseJson(r.body, { code: -1, msg: r.body });
}

const zpInfo = () => zpPost({ action: 'get_userinfo', username: zpUser, deviceNum: zpDevice });

// ===== 主流程 =====
!(async () => {
  intCryptoJS();
  if (!body0 || !cookie) {
    $.msg('慢慢买签到', '未获取凭证', '请启用获取凭证重写，打开慢慢买 App 进入签到页触发一次请求');
    return;
  }
  if (!zpDevice) zpDevice = baseParams.c_devid || '';
  const lines = [];

  // 1. 签到
  const sign = await signPost('/user/sign');
  lines.push(sign.result && sign.result.title
    ? sign.result.title + (sign.result.point ? ` +${sign.result.point}积分` : '')
    : sign.msg || '');
  if (!sign.result && /token|登录|失效|过期/.test(sign.msg || '')) {
    lines.push('凭证可能已失效，进慢慢买签到页刷新一次即可自动更新');
  }

  // 2. 签到信息 + 幸运盒子
  const info = await signPost('/user/sign/info');
  if (info.result) {
    const r = info.result;
    lines[0] += ` 连续签到 ${r.lxDay} 天`;
    lines.push(`当前积分 ${r.points}` +
      (r.expireTip && r.expireTip.text ? `（${r.expireTip.text}）` : ''));
    if (r.isLuckDayAndNotReceiveLuckBox) {
      const luck = await signPost('/user/sign/luckBox');
      lines.push('幸运盒子: ' + (luck.msg || JSON.stringify(luck.result || '')));
    }
  }

  // 3. 大转盘（未抓到大转盘账号时跳过，不影响签到）
  if (!zpUser) {
    lines.push('大转盘未获取账号，跳过（进一次大转盘页面可自动保存）');
  } else {
  await zpPost({ action: 'tokenlogin', u_name: zpUser, u_token: baseParams.sign }, ZP_LOGIN);
  let zp = await zpInfo();
  if (zp.code == 1 && zp.data) {
    let free = zp.data.freeCount || 0;
    if (zp.data.isOnlyFirst) free = Math.max(free, 1);
    lines.push(`大转盘免费次数 ${free} · 转盘积分 ${zp.data.jifen}`);
    for (let i = 0; free > 0 && i < 10; i++) {
      const draw = await zpPost({ action: 'lottery', username: zpUser, deviceNum: zpDevice });
      if (draw.code == 1 && draw.data) {
        lines.push('🎡 抽中 ' + (draw.data.awardName || JSON.stringify(draw.data)));
      } else {
        lines.push('🎡 抽奖失败: ' + ((draw.data && draw.data.msg) || draw.msg || draw.code));
        break;
      }
      zp = await zpInfo();
      free = (zp.data && zp.data.freeCount) || 0;
    }
  } else {
    lines.push('大转盘查询失败: ' + (zp.msg || zp.code));
  }

  }
  const msg = lines.join('\n');
  $.log(msg);
  $.msg('慢慢买签到', '', msg);
})()
  .catch(e => { $.log('❌ ' + e); $.msg('慢慢买签到', '运行异常', String(e)); })
  .finally(() => $.done());

function intCryptoJS(){CryptoJS=function(t,r){var n;if("undefined"!=typeof window&&window.crypto&&(n=window.crypto),"undefined"!=typeof self&&self.crypto&&(n=self.crypto),"undefined"!=typeof globalThis&&globalThis.crypto&&(n=globalThis.crypto),!n&&"undefined"!=typeof window&&window.msCrypto&&(n=window.msCrypto),!n&&"undefined"!=typeof global&&global.crypto&&(n=global.crypto),!n&&"function"==typeof require)try{n=require("crypto")}catch(t){}var e=function(){if(n){if("function"==typeof n.getRandomValues)try{return n.getRandomValues(new Uint32Array(1))[0]}catch(t){}if("function"==typeof n.randomBytes)try{return n.randomBytes(4).readInt32LE()}catch(t){}}throw new Error("Native crypto module could not be used to get secure random number.")},i=Object.create||function(){function t(){}return function(r){var n;return t.prototype=r,n=new t,t.prototype=null,n}}(),o={},a=o.lib={},s=a.Base={extend:function(t){var r=i(this);return t&&r.mixIn(t),r.hasOwnProperty("init")&&this.init!==r.init||(r.init=function(){r.$super.init.apply(this,arguments)}),r.init.prototype=r,r.$super=this,r},create:function(){var t=this.extend();return t.init.apply(t,arguments),t},init:function(){},mixIn:function(t){for(var r in t)t.hasOwnProperty(r)&&(this[r]=t[r]);t.hasOwnProperty("toString")&&(this.toString=t.toString)},clone:function(){return this.init.prototype.extend(this)}},c=a.WordArray=s.extend({init:function(t,r){t=this.words=t||[],this.sigBytes=null!=r?r:4*t.length},toString:function(t){return(t||f).stringify(this)},concat:function(t){var r=this.words,n=t.words,e=this.sigBytes,i=t.sigBytes;if(this.clamp(),e%4)for(var o=0;o<i;o++){var a=n[o>>>2]>>>24-o%4*8&255;r[e+o>>>2]|=a<<24-(e+o)%4*8}else for(var s=0;s<i;s+=4)r[e+s>>>2]=n[s>>>2];return this.sigBytes+=i,this},clamp:function(){var r=this.words,n=this.sigBytes;r[n>>>2]&=4294967295<<32-n%4*8,r.length=t.ceil(n/4)},clone:function(){var t=s.clone.call(this);return t.words=this.words.slice(0),t},random:function(r){var n,i=[],o=function(r){r=r;var n=987654321,e=4294967295;return function(){var i=((n=36969*(65535&n)+(n>>16)&e)<<16)+(r=18e3*(65535&r)+(r>>16)&e)&e;return i/=4294967296,(i+=.5)*(t.random()>.5?1:-1)}},a=!1;try{e(),a=!0}catch(t){}for(var s,u=0;u<r;u+=4)a?i.push(e()):(s=987654071*(n=o(4294967296*(s||t.random())))(),i.push(4294967296*n()|0));return new c.init(i,r)}}),u=o.enc={},f=u.Hex={stringify:function(t){for(var r=t.words,n=t.sigBytes,e=[],i=0;i<n;i++){var o=r[i>>>2]>>>24-i%4*8&255;e.push((o>>>4).toString(16)),e.push((15&o).toString(16))}return e.join("")},parse:function(t){for(var r=t.length,n=[],e=0;e<r;e+=2)n[e>>>3]|=parseInt(t.substr(e,2),16)<<24-e%8*4;return new c.init(n,r/2)}},h=u.Latin1={stringify:function(t){for(var r=t.words,n=t.sigBytes,e=[],i=0;i<n;i++){var o=r[i>>>2]>>>24-i%4*8&255;e.push(String.fromCharCode(o))}return e.join("")},parse:function(t){for(var r=t.length,n=[],e=0;e<r;e++)n[e>>>2]|=(255&t.charCodeAt(e))<<24-e%4*8;return new c.init(n,r)}},p=u.Utf8={stringify:function(t){try{return decodeURIComponent(escape(h.stringify(t)))}catch(t){throw new Error("Malformed UTF-8 data")}},parse:function(t){return h.parse(unescape(encodeURIComponent(t)))}},d=a.BufferedBlockAlgorithm=s.extend({reset:function(){this._data=new c.init,this._nDataBytes=0},_append:function(t){"string"==typeof t&&(t=p.parse(t)),this._data.concat(t),this._nDataBytes+=t.sigBytes},_process:function(r){var n,e=this._data,i=e.words,o=e.sigBytes,a=this.blockSize,s=o/(4*a),u=(s=r?t.ceil(s):t.max((0|s)-this._minBufferSize,0))*a,f=t.min(4*u,o);if(u){for(var h=0;h<u;h+=a)this._doProcessBlock(i,h);n=i.splice(0,u),e.sigBytes-=f}return new c.init(n,f)},clone:function(){var t=s.clone.call(this);return t._data=this._data.clone(),t},_minBufferSize:0}),l=(a.Hasher=d.extend({cfg:s.extend(),init:function(t){this.cfg=this.cfg.extend(t),this.reset()},reset:function(){d.reset.call(this),this._doReset()},update:function(t){return this._append(t),this._process(),this},finalize:function(t){return t&&this._append(t),this._doFinalize()},blockSize:16,_createHelper:function(t){return function(r,n){return new t.init(n).finalize(r)}},_createHmacHelper:function(t){return function(r,n){return new l.HMAC.init(t,n).finalize(r)}}}),o.algo={});return o}(Math);!function(t){var r=CryptoJS,n=r.lib,e=n.WordArray,i=n.Hasher,o=r.algo,a=[];!function(){for(var r=0;r<64;r++)a[r]=4294967296*t.abs(t.sin(r+1))|0}();var s=o.MD5=i.extend({_doReset:function(){this._hash=new e.init([1732584193,4023233417,2562383102,271733878])},_doProcessBlock:function(t,r){for(var n=0;n<16;n++){var e=r+n,i=t[e];t[e]=16711935&(i<<8|i>>>24)|4278255360&(i<<24|i>>>8)}var o=this._hash.words,s=t[r+0],p=t[r+1],d=t[r+2],l=t[r+3],y=t[r+4],v=t[r+5],g=t[r+6],w=t[r+7],_=t[r+8],m=t[r+9],B=t[r+10],b=t[r+11],C=t[r+12],S=t[r+13],x=t[r+14],A=t[r+15],H=o[0],z=o[1],M=o[2],D=o[3];z=h(z=h(z=h(z=h(z=f(z=f(z=f(z=f(z=u(z=u(z=u(z=u(z=c(z=c(z=c(z=c(z,M=c(M,D=c(D,H=c(H,z,M,D,s,7,a[0]),z,M,p,12,a[1]),H,z,d,17,a[2]),D,H,l,22,a[3]),M=c(M,D=c(D,H=c(H,z,M,D,y,7,a[4]),z,M,v,12,a[5]),H,z,g,17,a[6]),D,H,w,22,a[7]),M=c(M,D=c(D,H=c(H,z,M,D,_,7,a[8]),z,M,m,12,a[9]),H,z,B,17,a[10]),D,H,b,22,a[11]),M=c(M,D=c(D,H=c(H,z,M,D,C,7,a[12]),z,M,S,12,a[13]),H,z,x,17,a[14]),D,H,A,22,a[15]),M=u(M,D=u(D,H=u(H,z,M,D,p,5,a[16]),z,M,g,9,a[17]),H,z,b,14,a[18]),D,H,s,20,a[19]),M=u(M,D=u(D,H=u(H,z,M,D,v,5,a[20]),z,M,B,9,a[21]),H,z,A,14,a[22]),D,H,y,20,a[23]),M=u(M,D=u(D,H=u(H,z,M,D,m,5,a[24]),z,M,x,9,a[25]),H,z,l,14,a[26]),D,H,_,20,a[27]),M=u(M,D=u(D,H=u(H,z,M,D,S,5,a[28]),z,M,d,9,a[29]),H,z,w,14,a[30]),D,H,C,20,a[31]),M=f(M,D=f(D,H=f(H,z,M,D,v,4,a[32]),z,M,_,11,a[33]),H,z,b,16,a[34]),D,H,x,23,a[35]),M=f(M,D=f(D,H=f(H,z,M,D,p,4,a[36]),z,M,y,11,a[37]),H,z,w,16,a[38]),D,H,B,23,a[39]),M=f(M,D=f(D,H=f(H,z,M,D,S,4,a[40]),z,M,s,11,a[41]),H,z,l,16,a[42]),D,H,g,23,a[43]),M=f(M,D=f(D,H=f(H,z,M,D,m,4,a[44]),z,M,C,11,a[45]),H,z,A,16,a[46]),D,H,d,23,a[47]),M=h(M,D=h(D,H=h(H,z,M,D,s,6,a[48]),z,M,w,10,a[49]),H,z,x,15,a[50]),D,H,v,21,a[51]),M=h(M,D=h(D,H=h(H,z,M,D,C,6,a[52]),z,M,l,10,a[53]),H,z,B,15,a[54]),D,H,p,21,a[55]),M=h(M,D=h(D,H=h(H,z,M,D,_,6,a[56]),z,M,A,10,a[57]),H,z,g,15,a[58]),D,H,S,21,a[59]),M=h(M,D=h(D,H=h(H,z,M,D,y,6,a[60]),z,M,b,10,a[61]),H,z,d,15,a[62]),D,H,m,21,a[63]),o[0]=o[0]+H|0,o[1]=o[1]+z|0,o[2]=o[2]+M|0,o[3]=o[3]+D|0},_doFinalize:function(){var r=this._data,n=r.words,e=8*this._nDataBytes,i=8*r.sigBytes;n[i>>>5]|=128<<24-i%32;var o=t.floor(e/4294967296),a=e;n[15+(i+64>>>9<<4)]=16711935&(o<<8|o>>>24)|4278255360&(o<<24|o>>>8),n[14+(i+64>>>9<<4)]=16711935&(a<<8|a>>>24)|4278255360&(a<<24|a>>>8),r.sigBytes=4*(n.length+1),this._process();for(var s=this._hash,c=s.words,u=0;u<4;u++){var f=c[u];c[u]=16711935&(f<<8|f>>>24)|4278255360&(f<<24|f>>>8)}return s},clone:function(){var t=i.clone.call(this);return t._hash=this._hash.clone(),t}});function c(t,r,n,e,i,o,a){var s=t+(r&n|~r&e)+i+a;return(s<<o|s>>>32-o)+r}function u(t,r,n,e,i,o,a){var s=t+(r&e|n&~e)+i+a;return(s<<o|s>>>32-o)+r}function f(t,r,n,e,i,o,a){var s=t+(r^n^e)+i+a;return(s<<o|s>>>32-o)+r}function h(t,r,n,e,i,o,a){var s=t+(n^(r|~e))+i+a;return(s<<o|s>>>32-o)+r}r.MD5=i._createHelper(s),r.HmacMD5=i._createHmacHelper(s)}(Math),function(){var t=CryptoJS,r=t.lib.WordArray;t.enc.Base64={stringify:function(t){var r=t.words,n=t.sigBytes,e=this._map;t.clamp();for(var i=[],o=0;o<n;o+=3)for(var a=(r[o>>>2]>>>24-o%4*8&255)<<16|(r[o+1>>>2]>>>24-(o+1)%4*8&255)<<8|r[o+2>>>2]>>>24-(o+2)%4*8&255,s=0;s<4&&o+.75*s<n;s++)i.push(e.charAt(a>>>6*(3-s)&63));var c=e.charAt(64);if(c)for(;i.length%4;)i.push(c);return i.join("")},parse:function(t){var n=t.length,e=this._map,i=this._reverseMap;if(!i){i=this._reverseMap=[];for(var o=0;o<e.length;o++)i[e.charCodeAt(o)]=o}var a=e.charAt(64);if(a){var s=t.indexOf(a);-1!==s&&(n=s)}return function(t,n,e){for(var i=[],o=0,a=0;a<n;a++)if(a%4){var s=e[t.charCodeAt(a-1)]<<a%4*2,c=e[t.charCodeAt(a)]>>>6-a%4*2;i[o>>>2]|=(s|c)<<24-o%4*8,o++}return r.create(i,o)}(t,n,i)},_map:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/="}}();};function md5(word){return CryptoJS.MD5(word).toString();}

function Env(t,e){class s{constructor(t){this.env=t}send(t,e="GET"){t="string"==typeof t?{url:t}:t;let s=this.get;"POST"===e&&(s=this.post);const r=new Promise((e,r)=>{s.call(this,t,(t,s,i)=>{t?r(t):e(s)})});return t.timeout?((t,e=1e3)=>Promise.race([t,new Promise((t,s)=>{setTimeout(()=>{s(new Error("请求超时"))},e)})]))(r,t.timeout):r}get(t){return this.send.call(this.env,t)}post(t){return this.send.call(this.env,t,"POST")}}return new class{constructor(t,e){this.logLevels={debug:0,info:1,warn:2,error:3},this.logLevelPrefixs={debug:"[DEBUG] ",info:"[INFO] ",warn:"[WARN] ",error:"[ERROR] "},this.logLevel="info",this.name=t,this.http=new s(this),this.data=null,this.dataFile="box.dat",this.logs=[],this.isMute=!1,this.isNeedRewrite=!1,this.logSeparator="\n",this.encoding="utf-8",this.startTime=(new Date).getTime(),Object.assign(this,e),this.log("",`🔔${this.name}, 开始!`)}getEnv(){return"undefined"!=typeof Egern?"Egern":"undefined"!=typeof $environment&&$environment["surge-version"]?"Surge":"undefined"!=typeof $environment&&$environment["stash-version"]?"Stash":"undefined"!=typeof module&&module.exports?"Node.js":"undefined"!=typeof $task?"Quantumult X":"undefined"!=typeof $loon?"Loon":"undefined"!=typeof $rocket?"Shadowrocket":void 0}isNode(){return"Node.js"===this.getEnv()}isQuanX(){return"Quantumult X"===this.getEnv()}isSurge(){return"Surge"===this.getEnv()}isLoon(){return"Loon"===this.getEnv()}isShadowrocket(){return"Shadowrocket"===this.getEnv()}isStash(){return"Stash"===this.getEnv()}isEgern(){return"Egern"===this.getEnv()}toObj(t,e=null){try{return JSON.parse(t)}catch{return e}}toStr(t,e=null,...s){try{return JSON.stringify(t,...s)}catch{return e}}getjson(t,e){let s=e;if(this.getdata(t))try{s=JSON.parse(this.getdata(t))}catch{}return s}setjson(t,e){try{return this.setdata(JSON.stringify(t),e)}catch{return!1}}getScript(t){return new Promise(e=>{this.get({url:t},(t,s,r)=>e(r))})}runScript(t,e){return new Promise(s=>{let r=this.getdata("@chavy_boxjs_userCfgs.httpapi");r=r?r.replace(/\n/g,"").trim():r;let i=this.getdata("@chavy_boxjs_userCfgs.httpapi_timeout");i=i?1*i:20,i=e&&e.timeout?e.timeout:i;const[o,a]=r.split("@"),n={url:`http://${a}/v1/scripting/evaluate`,body:{script_text:t,mock_type:"cron",timeout:i},headers:{"X-Key":o,Accept:"*/*"},policy:"DIRECT",timeout:i};this.post(n,(t,e,r)=>s(r))}).catch(t=>this.logErr(t))}loaddata(){if(!this.isNode())return{};{this.fs=this.fs?this.fs:require("fs"),this.path=this.path?this.path:require("path");const t=this.path.resolve(this.dataFile),e=this.path.resolve(process.cwd(),this.dataFile),s=this.fs.existsSync(t),r=!s&&this.fs.existsSync(e);if(!s&&!r)return{};{const r=s?t:e;try{return JSON.parse(this.fs.readFileSync(r))}catch(t){return{}}}}}writedata(){if(this.isNode()){this.fs=this.fs?this.fs:require("fs"),this.path=this.path?this.path:require("path");const t=this.path.resolve(this.dataFile),e=this.path.resolve(process.cwd(),this.dataFile),s=this.fs.existsSync(t),r=!s&&this.fs.existsSync(e),i=JSON.stringify(this.data);s?this.fs.writeFileSync(t,i):r?this.fs.writeFileSync(e,i):this.fs.writeFileSync(t,i)}}lodash_get(t,e,s=void 0){const r=e.replace(/\[(\d+)\]/g,".$1").split(".");let i=t;for(const t of r)if(i=Object(i)[t],void 0===i)return s;return i}lodash_set(t,e,s){return Object(t)!==t||(Array.isArray(e)||(e=e.toString().match(/[^.[\]]+/g)||[]),e.slice(0,-1).reduce((t,s,r)=>Object(t[s])===t[s]?t[s]:t[s]=(Math.abs(e[r+1])|0)===+e[r+1]?[]:{},t)[e[e.length-1]]=s),t}getdata(t){let e=this.getval(t);if(/^@/.test(t)){const[,s,r]=/^@(.*?)\.(.*?)$/.exec(t),i=s?this.getval(s):"";if(i)try{const t=JSON.parse(i);e=t?this.lodash_get(t,r,""):e}catch(t){e=""}}return e}setdata(t,e){let s=!1;if(/^@/.test(e)){const[,r,i]=/^@(.*?)\.(.*?)$/.exec(e),o=this.getval(r),a=r?"null"===o?null:o||"{}":"{}";try{const e=JSON.parse(a);this.lodash_set(e,i,t),s=this.setval(JSON.stringify(e),r)}catch(e){const o={};this.lodash_set(o,i,t),s=this.setval(JSON.stringify(o),r)}}else s=this.setval(t,e);return s}getval(t){switch(this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":case"Egern":return $persistentStore.read(t);case"Quantumult X":return $prefs.valueForKey(t);case"Node.js":return this.data=this.loaddata(),this.data[t];default:return this.data&&this.data[t]||null}}setval(t,e){switch(this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":case"Egern":return $persistentStore.write(t,e);case"Quantumult X":return $prefs.setValueForKey(t,e);case"Node.js":return this.data=this.loaddata(),this.data[e]=t,this.writedata(),!0;default:return this.data&&this.data[e]||null}}initGotEnv(t){if(this.got=this.got?this.got:require("got"),this.cktough=this.cktough?this.cktough:require("tough-cookie"),this.ckjar=this.ckjar?this.ckjar:new this.cktough.CookieJar,t&&(t.headers=t.headers?t.headers:{},t&&(t.headers=t.headers?t.headers:{},void 0===t.headers.cookie&&void 0===t.headers.Cookie&&void 0===t.cookieJar&&(t.cookieJar=this.ckjar)),void 0===t.agent)){const e=this.getProxyAgent(t.url);e&&(t.agent=e)}}getProxyAgent(t){const e=process.env;if(void 0===this.proxyAgent){this.proxyAgent=null;const t=e.http_proxy||e.HTTP_PROXY,s=e.https_proxy||e.HTTPS_PROXY;if(t||s)try{const{HttpProxyAgent:e,HttpsProxyAgent:r}=require("hpagent");this.proxyAgent={},t&&(this.proxyAgent.http=new e({proxy:t})),s&&(this.proxyAgent.https=new r({proxy:s}))}catch(t){this.proxyAgent=null,this.log("",`❗️${this.name}, 代理未生效!`,"MODULE_NOT_FOUND"===t.code?"请先安装依赖: npm i hpagent":t.message)}}if(!this.proxyAgent)return;const s=e.no_proxy||e.NO_PROXY;if(s){let e,r;try{const s=new URL(String(t));e=s.hostname,r=s.port||("https:"===s.protocol?"443":"80")}catch{return this.proxyAgent}if(s.split(/[\s,]+/).filter(Boolean).some(t=>{if("*"===t)return!0;const[s,i]=t.split(":");if(i&&i!==r)return!1;const o=s.replace(/^\*?\./,"");return e===o||e.endsWith(`.${o}`)}))return}return this.proxyAgent}get(t,e=()=>{}){switch(t.headers&&(delete t.headers["Content-Type"],delete t.headers["Content-Length"],delete t.headers["content-type"],delete t.headers["content-length"]),t.params&&(t.url+="?"+this.queryStr(t.params)),void 0===t.followRedirect||t.followRedirect||((this.isSurge()||this.isLoon())&&(t["auto-redirect"]=!1),this.isQuanX()&&(t.opts?t.opts.redirection=!1:t.opts={redirection:!1})),this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":case"Egern":default:this.isSurge()&&this.isNeedRewrite&&(t.headers=t.headers||{},Object.assign(t.headers,{"X-Surge-Skip-Scripting":!1})),$httpClient.get(t,(t,s,r)=>{!t&&s&&(s.body=r,s.statusCode=s.status?s.status:s.statusCode,s.status=s.statusCode),e(t,s,r)});break;case"Quantumult X":this.isNeedRewrite&&(t.opts=t.opts||{},Object.assign(t.opts,{hints:!1})),$task.fetch(t).then(t=>{const{statusCode:s,statusCode:r,headers:i,body:o,bodyBytes:a}=t;e(null,{status:s,statusCode:r,headers:i,body:o,bodyBytes:a},o,a)},t=>e(t&&t.error||"UndefinedError"));break;case"Node.js":let s=require("iconv-lite");this.initGotEnv(t),this.got(t).on("redirect",(t,e)=>{try{const s=t.url||t.request?.requestUrl||t.request?.options?.url||e.url,r=t.headers?.["set-cookie"],i=Array.isArray(r)?r:[r];for(const t of i)try{t&&s&&this.ckjar.setCookieSync(t,String(s))}catch(t){this.logErr(t)}e.cookieJar=this.ckjar}catch(t){this.logErr(t)}}).then(t=>{const{statusCode:r,statusCode:i,headers:o,rawBody:a}=t,n=s.decode(a,this.encoding);e(null,{status:r,statusCode:i,headers:o,rawBody:a,body:n},n)},t=>{const{message:r,response:i}=t;e(r,i,i&&s.decode(i.rawBody,this.encoding))})}}post(t,e=()=>{}){const s=t.method?t.method.toLocaleLowerCase():"post";switch(t.body&&t.headers&&!t.headers["Content-Type"]&&!t.headers["content-type"]&&(t.headers["content-type"]="application/x-www-form-urlencoded"),t.headers&&(delete t.headers["Content-Length"],delete t.headers["content-length"]),void 0===t.followRedirect||t.followRedirect||((this.isSurge()||this.isLoon())&&(t["auto-redirect"]=!1),this.isQuanX()&&(t.opts?t.opts.redirection=!1:t.opts={redirection:!1})),this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":case"Egern":default:this.isSurge()&&this.isNeedRewrite&&(t.headers=t.headers||{},Object.assign(t.headers,{"X-Surge-Skip-Scripting":!1})),$httpClient[s](t,(t,s,r)=>{!t&&s&&(s.body=r,s.statusCode=s.status?s.status:s.statusCode,s.status=s.statusCode),e(t,s,r)});break;case"Quantumult X":t.method=s,this.isNeedRewrite&&(t.opts=t.opts||{},Object.assign(t.opts,{hints:!1})),$task.fetch(t).then(t=>{const{statusCode:s,statusCode:r,headers:i,body:o,bodyBytes:a}=t;e(null,{status:s,statusCode:r,headers:i,body:o,bodyBytes:a},o,a)},t=>e(t&&t.error||"UndefinedError"));break;case"Node.js":let r=require("iconv-lite");this.initGotEnv(t);const{url:i,...o}=t;this.got[s](i,o).then(t=>{const{statusCode:s,statusCode:i,headers:o,rawBody:a}=t,n=r.decode(a,this.encoding);e(null,{status:s,statusCode:i,headers:o,rawBody:a,body:n},n)},t=>{const{message:s,response:i}=t;e(s,i,i&&r.decode(i.rawBody,this.encoding))})}}time(t,e=null){const s=e?new Date(e):new Date;let r={"M+":s.getMonth()+1,"d+":s.getDate(),"H+":s.getHours(),"m+":s.getMinutes(),"s+":s.getSeconds(),"q+":Math.floor((s.getMonth()+3)/3),S:s.getMilliseconds()};/(y+)/.test(t)&&(t=t.replace(RegExp.$1,(s.getFullYear()+"").substr(4-RegExp.$1.length)));for(let e in r)new RegExp("("+e+")").test(t)&&(t=t.replace(RegExp.$1,1==RegExp.$1.length?r[e]:("00"+r[e]).substr((""+r[e]).length)));return t}queryStr(t){let e="";for(const s in t){let r=t[s];null!=r&&""!==r&&("object"==typeof r&&(r=JSON.stringify(r)),e+=`${s}=${r}&`)}return e=e.substring(0,e.length-1),e}msg(e=t,s="",r="",i={}){const o=t=>{const{$open:e,$copy:s,$media:r,$mediaMime:i}=t;switch(typeof t){case void 0:return t;case"string":switch(this.getEnv()){case"Surge":case"Stash":case"Egern":default:return{url:t};case"Loon":case"Shadowrocket":return t;case"Quantumult X":return{"open-url":t};case"Node.js":return}case"object":switch(this.getEnv()){case"Surge":case"Stash":case"Shadowrocket":case"Egern":default:{const o={};let a=t.openUrl||t.url||t["open-url"]||e;a&&Object.assign(o,{action:"open-url",url:a});let n=t["update-pasteboard"]||t.updatePasteboard||s;n&&Object.assign(o,{action:"clipboard",text:n});let h=t.mediaUrl||t["media-url"]||r;if(h){let t,e;if(h.startsWith("http"));else if(h.startsWith("data:")){const[s]=h.split(";"),[,r]=h.split(",");t=r,e=s.replace("data:","")}else{t=h,e=(t=>{const e={JVBERi0:"application/pdf",R0lGODdh:"image/gif",R0lGODlh:"image/gif",iVBORw0KGgo:"image/png","/9j/":"image/jpg"};for(var s in e)if(0===t.indexOf(s))return e[s];return null})(h)}Object.assign(o,{"media-url":h,"media-base64":t,"media-base64-mime":i??e})}return Object.assign(o,{"auto-dismiss":t["auto-dismiss"],sound:t.sound}),o}case"Loon":{const s={};let i=t.openUrl||t.url||t["open-url"]||e;i&&Object.assign(s,{openUrl:i});let o=t.mediaUrl||t["media-url"]||r;return o&&Object.assign(s,{mediaUrl:o}),console.log(JSON.stringify(s)),s}case"Quantumult X":{const i={};let o=t["open-url"]||t.url||t.openUrl||e;o&&Object.assign(i,{"open-url":o});let a=t.mediaUrl||t["media-url"]||r;a&&Object.assign(i,{"media-url":a});let n=t["update-pasteboard"]||t.updatePasteboard||s;return n&&Object.assign(i,{"update-pasteboard":n}),console.log(JSON.stringify(i)),i}case"Node.js":return}default:return}};if(!this.isMute)switch(this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":case"Egern":default:$notification.post(e,s,r,o(i));break;case"Quantumult X":$notify(e,s,r,o(i));case"Node.js":}if(!this.isMuteLog){let t=["","==============📣系统通知📣=============="];t.push(e),s&&t.push(s),r&&t.push(r),console.log(t.join("\n")),this.logs=this.logs.concat(t)}}debug(...t){this.logLevels[this.logLevel]<=this.logLevels.debug&&(t.length>0&&(this.logs=[...this.logs,...t]),console.log(`${this.logLevelPrefixs.debug}${t.map(t=>t??String(t)).join(this.logSeparator)}`))}info(...t){this.logLevels[this.logLevel]<=this.logLevels.info&&(t.length>0&&(this.logs=[...this.logs,...t]),console.log(`${this.logLevelPrefixs.info}${t.map(t=>t??String(t)).join(this.logSeparator)}`))}warn(...t){this.logLevels[this.logLevel]<=this.logLevels.warn&&(t.length>0&&(this.logs=[...this.logs,...t]),console.log(`${this.logLevelPrefixs.warn}${t.map(t=>t??String(t)).join(this.logSeparator)}`))}error(...t){this.logLevels[this.logLevel]<=this.logLevels.error&&(t.length>0&&(this.logs=[...this.logs,...t]),console.log(`${this.logLevelPrefixs.error}${t.map(t=>t??String(t)).join(this.logSeparator)}`))}log(...t){t.length>0&&(this.logs=[...this.logs,...t]),console.log(t.map(t=>t??String(t)).join(this.logSeparator))}logErr(t,e){switch(this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":case"Egern":case"Quantumult X":default:this.log("",`❗️${this.name}, 错误!`,e,t);break;case"Node.js":this.log("",`❗️${this.name}, 错误!`,e,void 0!==t.message?t.message:t,t.stack)}}wait(t){return new Promise(e=>setTimeout(e,t))}done(t={}){const e=((new Date).getTime()-this.startTime)/1e3;switch(this.log("",`🔔${this.name}, 结束! 🕛 ${e} 秒`),this.log(),this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":case"Egern":case"Quantumult X":default:$done(t);break;case"Node.js":process.exit(this.logs.some(function(t){return t instanceof Error})?1:0)}}}(t,e)}


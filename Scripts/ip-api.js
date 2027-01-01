// 节点信息查询（IP，服务商，国家，时区，经纬度，货币）
// geo_location_checker = https://ipwho.is/?lang=zh-CN, https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/ip-api.js

function flagEmoji(code) {
  if (!code || code.length !== 2) return "";
  if (code === "TW") return "🇨🇳";
  return String.fromCodePoint(...[...code.toUpperCase()].map(c => 0x1F1E6 + c.charCodeAt(0) - 65));
}

const CURRENCY = {
  USD: "美元", EUR: "欧元", CNY: "人民币元", HKD: "港元", MOP: "澳门元", TWD: "新台币元",
  JPY: "日元", KRW: "韩元", GBP: "英镑", AUD: "澳元", CAD: "加元", CHF: "瑞士法郎",
  SGD: "新加坡元", NZD: "新西兰元", THB: "泰铢", MYR: "马来西亚林吉特", IDR: "印尼卢比",
  PHP: "菲律宾比索", VND: "越南盾", INR: "印度卢比", RUB: "俄罗斯卢布", TRY: "土耳其里拉",
  AED: "阿联酋迪拉姆", SAR: "沙特里亚尔", QAR: "卡塔尔里亚尔", KWD: "科威特第纳尔",
  ZAR: "南非兰特", BRL: "巴西雷亚尔", MXN: "墨西哥比索", PLN: "波兰兹罗提",
  SEK: "瑞典克朗", NOK: "挪威克朗", DKK: "丹麦克朗", CZK: "捷克克朗", HUF: "匈牙利福林",
  ILS: "新谢克尔", EGP: "埃及镑", NGN: "尼日利亚奈拉", KES: "肯尼亚先令",
  PKR: "巴基斯坦卢比", BDT: "孟加拉塔卡", LKR: "斯里兰卡卢比", MMK: "缅甸元",
  KHR: "柬埔寨瑞尔", LAK: "老挝基普", BND: "文莱元", MNT: "蒙古图格里克",
  KZT: "哈萨克斯坦腾格", UZS: "乌兹别克斯坦索姆", UAH: "乌克兰格里夫尼亚",
  BYN: "白俄罗斯卢布", RON: "罗马尼亚列伊", BGN: "保加利亚列弗", HRK: "克罗地亚库纳",
  RSD: "塞尔维亚第纳尔", ISK: "冰岛克朗", GEL: "格鲁吉亚拉里", AMD: "亚美尼亚德拉姆",
  AZN: "阿塞拜疆马纳特", IRR: "伊朗里亚尔", IQD: "伊拉克第纳尔", JOD: "约旦第纳尔",
  LBP: "黎巴嫩镑", OMR: "阿曼里亚尔", BHD: "巴林第纳尔", NPR: "尼泊尔卢比",
  AFN: "阿富汗尼", MVR: "马尔代夫拉菲亚", FJD: "斐济元", PGK: "巴布亚新几内亚基那",
  CLP: "智利比索", COP: "哥伦比亚比索", PEN: "秘鲁索尔", ARS: "阿根廷比索",
  UYU: "乌拉圭比索", GTQ: "危地马拉格查尔", DOP: "多米尼加比索", JMD: "牙买加元",
  TTD: "特立尼达和多巴哥元", BBD: "巴巴多斯元", BSD: "巴哈马元", PAB: "巴拿马巴波亚",
  CRC: "哥斯达黎加科朗", NIO: "尼加拉瓜科多巴", HNL: "洪都拉斯伦皮拉",
  PYG: "巴拉圭瓜拉尼", BOB: "玻利维亚诺", VES: "委内瑞拉玻利瓦尔",
  MAD: "摩洛哥迪拉姆", TND: "突尼斯第纳尔", DZD: "阿尔及利亚第纳尔", LYD: "利比亚第纳尔",
  SDG: "苏丹镑", ETB: "埃塞俄比亚比尔", GHS: "加纳塞地", XOF: "西非非洲金融共同体法郎",
  XAF: "中非非洲金融共同体法郎", XPF: "太平洋法郎", XCD: "东加勒比元",
  AOA: "安哥拉宽扎", MZN: "莫桑比克梅蒂卡尔", ZMW: "赞比亚克瓦查", UGX: "乌干达先令",
  TZS: "坦桑尼亚先令", RWF: "卢旺达法郎", MUR: "毛里求斯卢比", SCR: "塞舌尔卢比",
  MGA: "马达加斯加阿里亚里", MWK: "马拉维克瓦查", BWP: "博茨瓦纳普拉",
  NAD: "纳米比亚元", SZL: "斯威士兰里兰基尼", LSL: "莱索托洛蒂", MKD: "北马其顿第纳尔",
  ALL: "阿尔巴尼亚列克", MDL: "摩尔多瓦列伊", BAM: "波黑可兑换马克",
  KGS: "吉尔吉斯斯坦索姆", TJS: "塔吉克斯坦索莫尼", TMT: "土库曼斯坦马纳特",
  KPW: "朝鲜圆", SYP: "叙利亚镑", YER: "也门里亚尔", BTN: "不丹努扎姆",
  GMD: "冈比亚达拉西", GNF: "几内亚法郎", LRD: "利比里亚元", SLL: "塞拉利昂利昂",
  CDF: "刚果法郎", BIF: "布隆迪法郎", DJF: "吉布提法郎", ERN: "厄立特里亚纳克法",
  SOS: "索马里先令", KMF: "科摩罗法郎", CVE: "佛得角埃斯库多", STN: "圣多美多布拉",
  MRU: "毛里塔尼亚乌吉亚", ZWL: "津巴布韦元", SHP: "圣赫勒拿镑", FKP: "福克兰群岛镑",
  GIP: "直布罗陀镑", KYD: "开曼群岛元", BMD: "百慕大元", AWG: "阿鲁巴弗洛林",
  ANG: "荷属安的列斯盾", SRD: "苏里南元", GYD: "圭亚那元", BZD: "伯利兹元",
  CUP: "古巴比索", HTG: "海地古德", SVC: "萨尔瓦多科朗", WST: "萨摩亚塔拉",
  TOP: "汤加潘加", VUV: "瓦努阿图瓦图", SBD: "所罗门群岛元", SSP: "南苏丹镑"
};

try {
  if ($response.statusCode !== 200) throw new Error("HTTP " + $response.statusCode);
  const obj = JSON.parse($response.body);
  if (obj.success === false) throw new Error(obj.message || "查询失败");

  const flag = flagEmoji(obj.country_code);
  const country = obj.country === "中华民国" ? "台湾" : (obj.country || obj.country_code || "");
  const region = obj.region || "高谭市";
  const city = obj.city || "";
  const isp = (obj.connection && (obj.connection.isp || obj.connection.org)) || "Cross-GFW.org";

  const title = [flag, country, region, city].filter(Boolean).join("  ");
  const subtitle = (obj.connection && obj.connection.asn ? "AS" + obj.connection.asn + " " + (obj.connection.org || isp) : isp);
  const ip = (obj.ip || "") + flag;

  const lines = [
    "------------------------------",
    "",
    "🖥️服务商:" + isp,
    "",
    "🌍地区:" + region,
    "",
    "🗺️IP地址:" + (obj.ip || "") + flag
  ];
  if (obj.timezone && obj.timezone.id) lines.push("", "🕗时区:" + obj.timezone.id);
  if (obj.longitude !== undefined && obj.latitude !== undefined) lines.push("", "📍经纬度：" + obj.longitude + "," + obj.latitude);
  if (obj.currency) lines.push("", "🪙货币:" + obj.currency + (CURRENCY[obj.currency] || ""));

  $done({ title, subtitle, ip, description: lines.join("\n") });
} catch (e) {
  $done({ title: "节点信息查询失败", subtitle: String(e && e.message || e), ip: "", description: "" });
}

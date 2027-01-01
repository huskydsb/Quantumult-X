// 节点信息查询（IP，服务商，国家，地区，城市，时区，经纬度）
// geo_location_checker = https://get.geojs.io/v1/ip/geo.json, https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/ip-api.js

function flagEmoji(code) {
  if (!code || code.length !== 2) return "";
  if (code === "TW") return "🇨🇳";
  return String.fromCodePoint(...[...code.toUpperCase()].map(c => 0x1F1E6 + c.charCodeAt(0) - 65));
}

try {
  const obj = JSON.parse($response.body);
  if (obj.success === false) throw new Error(obj.message || "查询失败");
  if (obj.status && obj.status !== "success") throw new Error(obj.message || "查询失败");

  const conn = obj.connection || {};
  const flag = (obj.flag && obj.flag.emoji) || flagEmoji(obj.country_code || obj.countryCode);
  const country = (obj.country_code || obj.countryCode || "").toUpperCase();
  const region = obj.regionName || obj.region || "高谭市";
  const city = obj.city || "";
  const isp = conn.isp || conn.org || obj.organization_name || obj.isp || obj.org || "Cross-GFW.org";
  const asn = (conn.asn || obj.asn) ? "AS" + (conn.asn || obj.asn) : (obj.as || "");
  const ipAddr = obj.ip || obj.query || "";
  const tz = (obj.timezone && obj.timezone.id) || obj.timezone || "";
  const lon = obj.longitude !== undefined ? obj.longitude : obj.lon;
  const lat = obj.latitude !== undefined ? obj.latitude : obj.lat;

  const title = [flag, country, region, city].filter(Boolean).join("  ");
  const subtitle = [asn, conn.org || isp].filter(Boolean).join(" ");
  const ip = ipAddr + flag;

  const lines = [
    "------------------------------",
    "",
    "🖥️服务商:" + isp,
    "",
    "🌍地区:" + region,
    "",
    "🗺️IP地址:" + ipAddr + flag
  ];
  if (tz) lines.push("", "🕗时区:" + tz);
  if (lon !== undefined && lat !== undefined) lines.push("", "📍经纬度：" + lon + "," + lat);

  $done({ title, subtitle, ip, description: lines.join("\n") });
} catch (e) {
  $done({ title: "节点信息查询失败", subtitle: String(e && e.message || e), ip: "", description: "" });
}

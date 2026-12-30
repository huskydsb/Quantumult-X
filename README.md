# Quantumult-X

自用 Quantumult X 脚本与资源合集。

## 任务合集（Gallery）

在 Quantumult X「任务」中添加 Gallery 订阅：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/gallery.json
```

包含：IP 欺诈分查询、Dns Clear Cache、慢慢买签到、嘉立创签到。

## 脚本

| 脚本 | 用途 |
| --- | --- |
| `Scripts/manmanbuy.js` | 慢慢买签到 + 大转盘（每天 8:15） |
| `Scripts/manmanbuy-cookie.js` | 慢慢买获取凭证 |
| `Scripts/jlc.js` | 嘉立创签到（每天 8:09） |
| `Scripts/jlctoken.js` | 嘉立创获取 Token |
| `Scripts/hdl.js` | 海底捞获取 Cookie |
| `Scripts/dns.js` | 清除 DNS 缓存 |
| `Scripts/scamalytics.js` | IP 欺诈分查询（交互任务） |
| `Scripts/ip-api.js` | 节点信息查询（geo_location_checker） |

节点信息查询配置（`[general]`）：

```
geo_location_checker = http://ip-api.com/json/?fields=8450015&lang=zh-CN, https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/ip-api.js
```

## 重写（获取凭证）

在 Quantumult X「重写」中添加远程重写订阅：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/rewrite/manmanbuy.snippet
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/rewrite/jlc.snippet
```

开启后打开对应 App 的签到页面即可抓取凭证，凭证无变化时不重复通知。

## 图标

国旗图标合集订阅地址（Quantumult X 图标库添加）：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/img/flags-qx.json
```

任务图标（144×144）：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/img/dns.png
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/img/manmanbuy.png
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/img/jlc.png
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/img/chenguang.png
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/img/scamalytics.png
```

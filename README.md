# Quantumult-X

自用 Quantumult X 脚本与资源合集，包含任务合集、获取凭证合集和国旗图标合集，订阅后可直接使用。

## 任务合集（Gallery）

把常用签到与工具任务打包成一个合集，订阅一次即可批量导入，不用逐条添加任务。合集包含：

- **慢慢买签到**：每日签到领积分，含大转盘免费次数查询
- **嘉立创签到**：每日签到领积分
- **Dns Clear Cache**：定时清除 DNS 缓存
- **IP 欺诈分查询**：交互任务，查询当前出口 IP 的欺诈风险分

在 Quantumult X「任务」中添加 Gallery 订阅：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/gallery.json
```

## 获取凭证合集

签到类任务需配合获取凭证合集使用，一条订阅包含慢慢买、嘉立创、海底捞的凭证抓取，开启后打开对应 App 签到页面即可抓取，凭证无变化不重复通知。在 Quantumult X「重写」中添加远程重写订阅：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/rewrite/cookie.snippet
```

## 签到脚本一览

| 脚本 | 用途 |
| --- | --- |
| [Scripts/manmanbuy.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/manmanbuy.js) | 慢慢买签到 + 大转盘（每天 8:15） |
| [Scripts/manmanbuy-cookie.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/manmanbuy-cookie.js) | 慢慢买获取凭证 |
| [Scripts/jlc.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/jlc.js) | 嘉立创签到（每天 8:09） |
| [Scripts/jlctoken.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/jlctoken.js) | 嘉立创获取 Token |
| [Scripts/hdl.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/hdl.js) | 海底捞获取 Cookie |
| [Scripts/dns.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/dns.js) | 清除 DNS 缓存 |
| [Scripts/scamalytics.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/scamalytics.js) | IP 欺诈分查询（交互任务） |
| [Scripts/ip-api.js](https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/ip-api.js) | 节点信息查询（geo_location_checker） |

节点信息查询（ip-api.js）添加方法：在 Quantumult X 配置 `[general]` 段加入：

```
geo_location_checker = http://ip-api.com/json/?fields=8450015&lang=zh-CN, https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/Scripts/ip-api.js
```

之后在策略组里点节点即可查看 IP、服务商、地区、时区、经纬度与货币信息。

## 图标合集

`img/` 目录存放图标资源：国旗图标合集可作为 Quantumult X 图标库订阅，策略组和节点换国旗图标时直接选用；其余为各任务的图标，统一 144×144。国旗图标合集订阅地址：

```
https://raw.githubusercontent.com/huskydsb/Quantumult-X/main/img/flags-qx.json
```
